# Invoice Creator

A local invoice management web app. Create invoices with line items, organise them into groups, and export them as PDFs — all running on your own machine with no cloud dependency.

## Features

- **Invoice groups** — organise invoices into named groups (e.g. by client or project)
- **Line items** — each invoice supports multiple line items with quantity and unit price
- **Status tracking** — draft, sent, paid, void
- **PDF export** — download a formatted invoice PDF with your business info in the header
- **Dashboard** — totals for invoiced, paid, and outstanding amounts
- **Settings** — business name, address, email, default currency, invoice prefix

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- npm (comes with Node.js)

## Getting Started

```bash
# 1. Clone the repo
git clone https://github.com/your-username/invoice-creator.git
cd invoice-creator

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

The SQLite database is created automatically at `data/invoices.db` on first run. It is listed in `.gitignore` and stays on your machine.

## Usage

1. Go to **Settings** and fill in your business name, address, and email — these appear on exported PDFs.
2. Go to **Groups** and create a group (e.g. "Freelance 2026" or a client name).
3. Open the group and click **New Invoice**.
4. Add line items (description, quantity, unit price), set a status and dates, then save.
5. On the invoice detail page, click **Export PDF** to preview and download the invoice.

## Data storage

All data is stored in a local SQLite file at `data/invoices.db`. To back up your invoices, copy that file. To move to a new machine, copy it to the same path after cloning.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Database | SQLite via `better-sqlite3` |
| Styling | Tailwind CSS |
| PDF export | `@react-pdf/renderer` |

## Scripts

```bash
npm run dev      # Start dev server (localhost:3000)
npm run build    # Production build
npm run start    # Start production server
```
