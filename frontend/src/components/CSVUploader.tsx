import { UploadCloud, FileText } from "lucide-react";
import { useCallback, useState } from "react";

interface Props {
  onFile: (file: File) => void;
  loading: boolean;
}

export default function CSVUploader({ onFile, loading }: Props) {
  const [dragging, setDragging] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file?.name.endsWith(".csv")) onFile(file);
    },
    [onFile]
  );

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      style={{
        border: `2px dashed ${dragging ? "#6366f1" : "#334155"}`,
        borderRadius: 16,
        padding: "3rem 2rem",
        textAlign: "center",
        background: dragging ? "#1e1b4b22" : "#1e293b",
        transition: "all 0.2s",
        cursor: loading ? "not-allowed" : "pointer",
        opacity: loading ? 0.6 : 1,
      }}
    >
      <UploadCloud size={48} color={dragging ? "#6366f1" : "#64748b"} style={{ margin: "0 auto 1rem" }} />
      <p style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: 8 }}>
        Glissez votre fichier CSV ici
      </p>
      <p style={{ color: "#94a3b8", marginBottom: 20, fontSize: "0.9rem" }}>
        ou cliquez pour sélectionner
      </p>
      <label style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        background: "#6366f1",
        color: "white",
        padding: "0.6rem 1.5rem",
        borderRadius: 8,
        cursor: loading ? "not-allowed" : "pointer",
        fontWeight: 600,
        fontSize: "0.9rem",
      }}>
        <FileText size={16} />
        Choisir un fichier
        <input
          type="file"
          accept=".csv"
          hidden
          disabled={loading}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFile(file);
          }}
        />
      </label>
      <p style={{ marginTop: 12, color: "#64748b", fontSize: "0.8rem" }}>
        Formats supportés : .csv
      </p>
    </div>
  );
}
