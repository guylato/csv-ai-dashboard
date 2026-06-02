import { useState, useCallback } from "react";
import { BarChart2, Database, Loader2, RefreshCw, AlertTriangle } from "lucide-react";
import CSVUploader from "./components/CSVUploader";
import InsightsPanel from "./components/InsightsPanel";
import ChartRenderer from "./components/ChartRenderer";
import type { AnalysisResult, Visualization } from "./types";

const CHART_ICONS: Record<string, string> = {
  bar: "📊", line: "📈", area: "🏔", scatter: "⚡", pie: "🥧",
};

export default function App() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(async (file: File) => {
    setLoading(true);
    setError(null);
    setResult(null);

    const form = new FormData();
    form.append("file", file);

    try {
      const res = await fetch("/analyze", { method: "POST", body: form });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: "Erreur serveur" }));
        throw new Error(err.detail ?? "Erreur inconnue");
      }
      setResult(await res.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }, []);

  const getChartData = (viz: Visualization) => {
    const key = `${viz.x_column}__${viz.y_column}`;
    return result?.chart_data[key] ?? [];
  };

  return (
    <div style={{ minHeight: "100vh", padding: "1.5rem" }}>
      {/* Header */}
      <header style={{
        display: "flex", alignItems: "center", gap: 12, marginBottom: 32,
        borderBottom: "1px solid #1e293b", paddingBottom: 20,
      }}>
        <div style={{ background: "#6366f1", borderRadius: 10, padding: 8 }}>
          <BarChart2 size={24} color="white" />
        </div>
        <div>
          <h1 style={{ fontSize: "1.4rem", fontWeight: 800, letterSpacing: -0.5 }}>
            CSV AI Dashboard
          </h1>
          <p style={{ color: "#64748b", fontSize: "0.85rem" }}>
            Analyse automatique par IA · Insights · Visualisations
          </p>
        </div>
        {result && (
          <button
            onClick={() => { setResult(null); setError(null); }}
            style={{
              marginLeft: "auto", display: "flex", alignItems: "center", gap: 6,
              background: "#1e293b", border: "1px solid #334155", color: "#94a3b8",
              padding: "0.5rem 1rem", borderRadius: 8, cursor: "pointer", fontSize: "0.875rem",
            }}
          >
            <RefreshCw size={14} /> Nouveau fichier
          </button>
        )}
      </header>

      {/* Upload zone */}
      {!result && !loading && (
        <div style={{ maxWidth: 600, margin: "4rem auto" }}>
          <CSVUploader onFile={handleFile} loading={loading} />
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: "6rem 0" }}>
          <Loader2 size={40} color="#6366f1" style={{ animation: "spin 1s linear infinite" }} />
          <p style={{ color: "#94a3b8" }}>Claude analyse votre dataset…</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{
          maxWidth: 600, margin: "2rem auto", background: "#450a0a", border: "1px solid #ef4444",
          borderRadius: 12, padding: "1rem 1.2rem", display: "flex", gap: 12, alignItems: "flex-start",
        }}>
          <AlertTriangle size={20} color="#ef4444" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <p style={{ fontWeight: 700, color: "#ef4444", marginBottom: 4 }}>Erreur d'analyse</p>
            <p style={{ color: "#fca5a5", fontSize: "0.875rem" }}>{error}</p>
            <button
              onClick={() => setError(null)}
              style={{ marginTop: 10, color: "#ef4444", background: "none", border: "none", cursor: "pointer", fontSize: "0.85rem", textDecoration: "underline" }}
            >
              Réessayer
            </button>
          </div>
        </div>
      )}

      {/* Results */}
      {result && (
        <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
          {/* Summary banner */}
          <div style={{
            background: "linear-gradient(135deg, #1e1b4b, #1e293b)",
            border: "1px solid #3730a3",
            borderRadius: 16, padding: "1.5rem",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <Database size={18} color="#6366f1" />
              <span style={{ fontWeight: 700, color: "#6366f1" }}>{result.filename}</span>
              <span style={{ color: "#475569", fontSize: "0.85rem" }}>·</span>
              <span style={{ color: "#64748b", fontSize: "0.85rem" }}>
                {result.rows.toLocaleString()} lignes · {result.columns.length} colonnes
              </span>
            </div>
            <p style={{ color: "#cbd5e1", lineHeight: 1.7, fontSize: "0.95rem" }}>
              {result.analysis.dataset_summary}
            </p>
          </div>

          {/* Two-column layout: insights + charts */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28, alignItems: "start" }}>
            <InsightsPanel
              insights={result.analysis.insights}
              recommendations={result.analysis.recommendations}
            />

            {/* Charts */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <h2 style={{ fontSize: "1.1rem", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 1 }}>
                Visualisations suggérées
              </h2>
              {result.analysis.visualizations.map((viz, i) => (
                <div key={i} style={{
                  background: "#1e293b", borderRadius: 16,
                  border: "1px solid #334155", overflow: "hidden",
                }}>
                  <div style={{ padding: "1rem 1.2rem 0.5rem", borderBottom: "1px solid #0f172a" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <span style={{ fontSize: "1.1rem" }}>{CHART_ICONS[viz.chart_type] ?? "📉"}</span>
                      <span style={{ fontWeight: 700, color: "#f1f5f9" }}>{viz.title}</span>
                      <span style={{
                        marginLeft: "auto", fontSize: "0.7rem", background: "#0f172a",
                        color: "#6366f1", padding: "2px 8px", borderRadius: 20,
                        textTransform: "uppercase", fontWeight: 700,
                      }}>
                        {viz.chart_type}
                      </span>
                    </div>
                    <p style={{ color: "#64748b", fontSize: "0.8rem" }}>{viz.description}</p>
                  </div>
                  <div style={{ padding: "0.5rem 0.5rem 0" }}>
                    <ChartRenderer viz={viz} data={getChartData(viz)} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
