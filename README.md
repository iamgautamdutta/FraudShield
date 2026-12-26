# FraudShield — Credit Card Fraud Analytics Dashboard

**Live Demo:** https://iamgautamdutta.github.io/FraudShield/

FraudShield is an interactive credit card fraud monitoring dashboard featuring real-time anomaly scoring, hourly and category risk breakdowns, configurable alert thresholds, transaction detail inspection, and a built-in Fraud Analyst panel computed directly from dashboard metrics.

## Features

- **KPI Monitoring:** Total transactions, detected fraud, false-positive rate, model precision, estimated loss saved, and active card count.
- **Risk Analytics Charts:** Hourly legitimate vs. fraudulent volume and merchant category risk breakdowns powered by Recharts.
- **Transaction Explorer:** Searchable, filterable transaction ledger with risk-score badges and a detail inspection modal.
- **Alert Settings:** Configurable risk threshold and banner/notification toggles.
- **Local Fraud Analyst Panel:** Instant breakdowns of peak risk windows, category ratios, precision metrics, and class-imbalance notes running completely client-side.

## Tech Stack

- React 18, TypeScript, Vite
- Tailwind CSS, shadcn/ui (Radix UI), Lucide React
- Recharts, React Router, TanStack Query
- Hosted on GitHub Pages via GitHub Actions

## Local Development

```bash
npm install
npm run dev
```

Build for GitHub Pages:

```bash
npm run build
```

## Author

Built by **Gautam Dutta** — [Portfolio](https://iamgautamdutta.github.io/) · [GitHub](https://github.com/iamgautamdutta) · [LinkedIn](https://www.linkedin.com/in/iamgautamdutta/)
