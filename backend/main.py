import io
import json

import anthropic
import pandas as pd
from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

app = FastAPI(title="CSV AI Dashboard")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

client = anthropic.Anthropic()

ANALYSIS_SCHEMA = {
    "type": "object",
    "properties": {
        "dataset_summary": {"type": "string"},
        "insights": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "title": {"type": "string"},
                    "description": {"type": "string"},
                    "importance": {
                        "type": "string",
                        "enum": ["high", "medium", "low"],
                    },
                },
                "required": ["title", "description", "importance"],
                "additionalProperties": False,
            },
        },
        "visualizations": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "chart_type": {
                        "type": "string",
                        "enum": ["bar", "line", "pie", "scatter", "area"],
                    },
                    "title": {"type": "string"},
                    "description": {"type": "string"},
                    "x_column": {"type": "string"},
                    "y_column": {"type": "string"},
                    "group_by": {"type": "string"},
                },
                "required": ["chart_type", "title", "description", "x_column", "y_column"],
                "additionalProperties": False,
            },
        },
        "recommendations": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["dataset_summary", "insights", "visualizations", "recommendations"],
    "additionalProperties": False,
}


def summarize_dataframe(df: pd.DataFrame) -> dict:
    summary: dict = {
        "shape": {"rows": len(df), "columns": len(df.columns)},
        "columns": [],
        "sample_data": df.head(5).fillna("").to_dict(orient="records"),
    }

    for col in df.columns:
        col_info: dict = {
            "name": col,
            "dtype": str(df[col].dtype),
            "null_count": int(df[col].isnull().sum()),
            "unique_count": int(df[col].nunique()),
        }

        if pd.api.types.is_numeric_dtype(df[col]):
            stats = df[col].describe()
            col_info["stats"] = {
                k: (float(stats[k]) if not pd.isna(stats[k]) else None)
                for k in ["min", "max", "mean", "std"]
            }
        else:
            top = df[col].value_counts().head(5)
            col_info["top_values"] = {str(k): int(v) for k, v in top.items()}

        summary["columns"].append(col_info)

    return summary


@app.post("/analyze")
async def analyze_csv(file: UploadFile = File(...)):
    if not (file.filename or "").lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")

    content = await file.read()

    try:
        df = pd.read_csv(io.BytesIO(content))
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Failed to parse CSV: {exc}") from exc

    if df.empty:
        raise HTTPException(status_code=400, detail="CSV file is empty")

    summary = summarize_dataframe(df)
    column_names = [c["name"] for c in summary["columns"]]

    prompt = f"""You are an expert data analyst. Analyze this dataset and produce insights plus visualization recommendations.

Dataset: {file.filename}
Size: {summary['shape']['rows']} rows × {summary['shape']['columns']} columns

Column details:
{json.dumps(summary['columns'], indent=2)}

Sample rows (first 5):
{json.dumps(summary['sample_data'], indent=2)}

Available column names (use exactly these strings): {column_names}

Instructions:
1. Write a concise dataset_summary (1-2 sentences describing what the data represents)
2. Provide 4-5 key insights with concrete observations from the statistics
3. Suggest 3-4 visualizations — only use columns that exist and chart types suited to the data types:
   - bar/area: categorical x + numeric y
   - line: sequential/time x + numeric y
   - scatter: numeric x + numeric y (shows correlation)
   - pie: categorical column with ≤10 unique values (x_column = the category column, y_column = same column)
4. Give 2-3 actionable recommendations
"""

    response = client.messages.create(
        model="claude-opus-4-8",
        max_tokens=4096,
        thinking={"type": "adaptive"},
        output_config={"format": {"type": "json_schema", "schema": ANALYSIS_SCHEMA}},
        messages=[{"role": "user", "content": prompt}],
    )

    text_block = next((b for b in response.content if b.type == "text"), None)
    if not text_block:
        raise HTTPException(status_code=500, detail="No text response from AI")

    analysis = json.loads(text_block.text)

    # Build per-chart data arrays from the actual dataframe
    chart_data: dict = {}
    for viz in analysis.get("visualizations", []):
        x_col = viz.get("x_column", "")
        y_col = viz.get("y_column", "")
        key = f"{x_col}__{y_col}"

        if viz["chart_type"] == "pie":
            if x_col in df.columns:
                counts = df[x_col].value_counts().head(10)
                chart_data[key] = [
                    {"name": str(k), "value": int(v)} for k, v in counts.items()
                ]
        elif x_col in df.columns and y_col in df.columns:
            cols = [x_col, y_col]
            group_by = viz.get("group_by")
            if group_by and group_by in df.columns:
                cols.append(group_by)
            rows = df[cols].dropna().head(60)
            chart_data[key] = rows.to_dict(orient="records")

    return {
        "filename": file.filename,
        "rows": len(df),
        "columns": column_names,
        "analysis": analysis,
        "chart_data": chart_data,
    }


@app.get("/health")
async def health():
    return {"status": "ok"}
