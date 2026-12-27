import type { Transaction, TransactionStatus } from "@/lib/mockData";

export const LEDGER_STORAGE_KEY = "fraudshield-ledger-v2";

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function formatTransactionsCsv(rows: Transaction[]): string {
  const header = [
    "ID",
    "Timestamp",
    "Merchant",
    "Category",
    "Location",
    "Card",
    "Amount",
    "RiskScore",
    "Status",
  ];
  const lines = rows.map((tx) =>
    [
      tx.id,
      tx.timestamp,
      tx.merchant,
      tx.category,
      tx.location,
      `****${tx.cardLast4}`,
      tx.amount.toFixed(2),
      tx.riskScore,
      tx.status,
    ]
      .map(escapeCsvCell)
      .join(","),
  );
  return [header.join(","), ...lines].join("\n");
}

export function parseStoredLedger(raw: string | null, fallback: Transaction[]): Transaction[] {
  if (!raw) return fallback;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return fallback;
    const valid = parsed.filter(
      (item): item is Transaction =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as Transaction).id === "string" &&
        typeof (item as Transaction).merchant === "string" &&
        typeof (item as Transaction).amount === "number" &&
        typeof (item as Transaction).riskScore === "number",
    );
    return valid.length > 0 ? valid : fallback;
  } catch {
    return fallback;
  }
}

export function applyBulkStatus(
  items: Transaction[],
  ids: Iterable<string>,
  status: TransactionStatus,
): Transaction[] {
  const target = new Set(ids);
  if (target.size === 0) return items;
  return items.map((tx) => (target.has(tx.id) ? { ...tx, status } : tx));
}
