import { TrendingUp, AlertCircle, Info, Lightbulb } from "lucide-react";
import type { Insight } from "../types";

const importanceConfig = {
  high: { color: "#ef4444", bg: "#450a0a", icon: AlertCircle, label: "Critique" },
  medium: { color: "#f59e0b", bg: "#451a03", icon: TrendingUp, label: "Important" },
  low: { color: "#22c55e", bg: "#052e16", icon: Info, label: "Info" },
};

interface Props {
  insights: Insight[];
  recommendations: string[];
}

export default function InsightsPanel({ insights, recommendations }: Props) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <section>
        <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: 16, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 1 }}>
          Insights clés
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {insights.map((insight, i) => {
            const cfg = importanceConfig[insight.importance];
            const Icon = cfg.icon;
            return (
              <div key={i} style={{
                background: "#1e293b",
                border: `1px solid ${cfg.color}44`,
                borderLeft: `4px solid ${cfg.color}`,
                borderRadius: 12,
                padding: "1rem 1.2rem",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <Icon size={16} color={cfg.color} />
                  <span style={{ fontWeight: 700, color: "#f1f5f9" }}>{insight.title}</span>
                  <span style={{
                    marginLeft: "auto",
                    fontSize: "0.7rem",
                    background: cfg.bg,
                    color: cfg.color,
                    padding: "2px 8px",
                    borderRadius: 20,
                    fontWeight: 600,
                  }}>
                    {cfg.label}
                  </span>
                </div>
                <p style={{ color: "#94a3b8", fontSize: "0.875rem", lineHeight: 1.6 }}>{insight.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {recommendations.length > 0 && (
        <section>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: 16, color: "#94a3b8", textTransform: "uppercase", letterSpacing: 1 }}>
            Recommandations
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {recommendations.map((rec, i) => (
              <div key={i} style={{
                display: "flex",
                gap: 12,
                background: "#1e293b",
                borderRadius: 10,
                padding: "0.9rem 1.2rem",
                border: "1px solid #334155",
              }}>
                <Lightbulb size={18} color="#6366f1" style={{ flexShrink: 0, marginTop: 2 }} />
                <p style={{ color: "#cbd5e1", fontSize: "0.875rem", lineHeight: 1.6 }}>{rec}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
