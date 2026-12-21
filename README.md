# TripSplit — Trip Expense & Settlement Dashboard

A bilingual (**English / 繁體中文**), multi-currency, mobile-friendly (iPhone & Desktop) trip expense tracker and post-trip settlement dashboard.

## Features
- **Multi-Currency Support**: Set a trip base currency, configure exchange rates, and override rates per transaction.
- **Flexible Splits**: Equal, Exact amounts, Percentages (`%`), or Shares/Weights with cent-accurate rounding.
- **Post-Trip Settlement**: Automatically calculates each partner's `Total Paid`, `Total Share`, `Net Balance` (`To Get` / `To Pay`), and the **minimum number of transfers** to settle up.
- **Bilingual (EN / 繁體中文)**: One-click language toggle across the dashboard and PDF printout.
- **User-Defined Titles & Categories**: Edit any dashboard/report title inline or via **Settings & Titles**.
- **PDF Printout & Exports**: Dedicated `@media print` A4 PDF report with native Traditional Chinese font support, plus Copy Text Summary, CSV export, and JSON backup/restore.
- **iPhone Ready**: Mobile bottom tab bar, touch-friendly cards, safe-area support, and PWA "Add to Home Screen" metadata.
- **Standalone HTML**: `TripExpense-Standalone.html` can be opened directly offline with zero dependencies.

## Local Development

```bash
npm install
npm run dev
```

## Build Standalone Single-File HTML

```bash
npm run build:standalone
```

## Run Tests

```bash
npm test
```
