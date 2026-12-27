# FraudShield — Credit Card Fraud Monitoring & Risk Review

**Live Demo:** https://iamgautamdutta.github.io/FraudShield/

![FraudShield Preview](public/og-cover.png)

FraudShield is a calm, transparent credit card fraud monitoring console designed to explain every flagged transaction in plain English — no cluttered alarm walls or black-box percentages.

## Features

- **Editorial Landing Page:** Interactive hero case switcher (`TXN-007`, `TXN-001`, `TXN-005`) showing real weighted risk points and plain-English metric explanations.
- **Light & Dark Mode:** Crisp Swiss-ledger light mode and restrained charcoal dark mode persisted in `localStorage` with instant chart, tooltip, and modal adaptation.
- **Overview Dashboard:** 4-metric KPI strip, **Hourly fraud volume** and **Fraud rate by category** charts, **Card risk concentration** links, and a compact priority review queue.
- **Transactions Ledger:** Filter tabs (`All`, `Flagged`, `Review`, `Approved`), live search, sort toggle (`Risk` / `Amount`), **bulk approve/review/flag selection**, keyboard navigation (`j`/`k` + `Enter` + `Esc`), **Export CSV**, sticky headers, and an explained case drawer with live **Approve / Hold for review / Confirm fraud** decisions.
- **Risk Score Simulator (`Test a charge`):** Test custom merchants, amounts, categories, cross-border flags, and velocity spikes against your active alert threshold and add simulated charges directly to the ledger.
- **Analyst & Guide:** Instant local dataset Q&A paired with a plain-English metrics glossary (precision, false positive rate, class imbalance, velocity spikes).
- **Alert Rules:** Interactive risk threshold slider with a live score distribution bar chart highlighting approved vs. flagged transactions.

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
