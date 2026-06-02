export interface Insight {
  title: string;
  description: string;
  importance: "high" | "medium" | "low";
}

export interface Visualization {
  chart_type: "bar" | "line" | "pie" | "scatter" | "area";
  title: string;
  description: string;
  x_column: string;
  y_column: string;
  group_by?: string;
}

export interface Analysis {
  dataset_summary: string;
  insights: Insight[];
  visualizations: Visualization[];
  recommendations: string[];
}

export interface AnalysisResult {
  filename: string;
  rows: number;
  columns: string[];
  analysis: Analysis;
  chart_data: Record<string, Record<string, unknown>[]>;
}
