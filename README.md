# CSV AI Dashboard

Dashboard IA génératif : uploadez un fichier CSV, Claude l'analyse automatiquement et génère des insights + visualisations interactives.

![Stack](https://img.shields.io/badge/Claude-opus--4--8-6366f1?style=flat-square)
![Backend](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square)
![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript-3178c6?style=flat-square)

---

## Fonctionnement

```
CSV uploadé → pandas extrait les stats → Claude analyse → insights + graphiques
```

1. **Upload** d'un fichier `.csv` (drag & drop ou sélection)
2. **Analyse automatique** : pandas calcule statistiques, types, valeurs fréquentes
3. **Claude** (`claude-opus-4-8` avec adaptive thinking) retourne un JSON structuré :
   - Résumé du dataset
   - 4–5 insights clés avec niveau d'importance
   - 3–4 visualisations suggérées adaptées aux types de colonnes
   - 2–3 recommandations actionnables
4. **Graphiques rendus** avec les vraies données (Recharts)

---

## Stack

| Couche | Technologie |
|--------|-------------|
| LLM | `claude-opus-4-8` · adaptive thinking · JSON Schema output |
| Backend | Python · FastAPI · pandas · anthropic SDK |
| Frontend | React 18 · TypeScript · Vite · Recharts · lucide-react |

---

## Installation

### Prérequis

- Python 3.10+
- Node.js 18+
- Une clé API Anthropic ([console.anthropic.com](https://console.anthropic.com))

### Backend

```bash
cd backend
cp .env.example .env
# Éditer .env et ajouter votre ANTHROPIC_API_KEY

pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Ouvrir [http://localhost:5173](http://localhost:5173)

### Démarrage rapide (tout en un)

```bash
cp backend/.env.example backend/.env
# Ajouter votre ANTHROPIC_API_KEY dans backend/.env

chmod +x start.sh
./start.sh
```

---

## Structure du projet

```
csv-ai-dashboard/
├── backend/
│   ├── main.py              # API FastAPI — endpoint POST /analyze
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   └── src/
│       ├── App.tsx                     # UI principale + état global
│       ├── types.ts                    # Types TypeScript
│       └── components/
│           ├── CSVUploader.tsx         # Drag & drop
│           ├── InsightsPanel.tsx       # Cards insights + recommandations
│           └── ChartRenderer.tsx       # bar / line / area / scatter / pie
└── start.sh
```

---

## Types de graphiques générés

| Type | Quand Claude le suggère |
|------|------------------------|
| `bar` | Colonne catégorielle × colonne numérique |
| `line` | Série temporelle ou séquentielle |
| `area` | Tendance avec volume |
| `scatter` | Corrélation entre deux colonnes numériques |
| `pie` | Colonne catégorielle avec ≤ 10 valeurs uniques |

---

## Exemple de réponse Claude

```json
{
  "dataset_summary": "Données de ventes mensuelles par région et catégorie produit.",
  "insights": [
    {
      "title": "Électronique domine les revenus",
      "description": "La catégorie Electronics représente 67% du CA total avec un panier moyen de 875€.",
      "importance": "high"
    }
  ],
  "visualizations": [
    {
      "chart_type": "bar",
      "title": "Revenu par catégorie",
      "description": "Comparaison du chiffre d'affaires par catégorie produit",
      "x_column": "category",
      "y_column": "revenue"
    }
  ],
  "recommendations": [
    "Renforcer le stock Electronics en Q4 compte tenu de la saisonnalité observée."
  ]
}
```

---

## Variables d'environnement

| Variable | Description |
|----------|-------------|
| `ANTHROPIC_API_KEY` | Clé API Anthropic (obligatoire) |
