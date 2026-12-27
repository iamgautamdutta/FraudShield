import { describe, expect, it } from "vitest";

import { applyBulkStatus, formatTransactionsCsv, parseStoredLedger } from "@/lib/ledger-utils";
import type { Transaction } from "@/lib/mockData";

const SAMPLE: Transaction[] = [
  {
    id: "TXN-101",
    timestamp: "2026-12-27 10:00",
    merchant: 'Apex "Direct", Inc.',
    category: "Online",
    location: "Mumbai, IN",
    cardLast4: "4242",
    amount: 1299.5,
    riskScore: 82,
    status: "pending",
    riskFactors: [],
  },
  {
    id: "TXN-102",
    timestamp: "2026-12-27 10:05",
    merchant: "Fresh Market",
    category: "Grocery",
    location: "Pune, IN",
    cardLast4: "1881",
    amount: 42,
    riskScore: 8,
    status: "legitimate",
    riskFactors: [],
  },
];

describe("ledger-utils", () => {
  it("properly escapes quotes and commas in CSV output and masks cards", () => {
    const csv = formatTransactionsCsv(SAMPLE);
    const lines = csv.split("\n");
    expect(lines[0]).toBe("ID,Timestamp,Merchant,Category,Location,Card,Amount,RiskScore,Status");
    expect(lines[1]).toContain('"Apex ""Direct"", Inc."');
    expect(lines[1]).toContain('"Mumbai, IN"');
    expect(lines[1]).toContain("****4242");
    expect(lines[2]).toContain("42.00");
  });

  it("falls back safely on corrupt or empty stored ledger JSON", () => {
    expect(parseStoredLedger(null, SAMPLE)).toBe(SAMPLE);
    expect(parseStoredLedger("{not-json", SAMPLE)).toBe(SAMPLE);
    expect(parseStoredLedger("[]", SAMPLE)).toBe(SAMPLE);
    expect(parseStoredLedger(JSON.stringify([{ bad: true }]), SAMPLE)).toBe(SAMPLE);
  });

  it("parses valid persisted transactions", () => {
    const parsed = parseStoredLedger(JSON.stringify([SAMPLE[1]]), SAMPLE);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].id).toBe("TXN-102");
  });

  it("updates only targeted rows immutably during bulk triage", () => {
    const next = applyBulkStatus(SAMPLE, ["TXN-101"], "fraudulent");
    expect(next[0].status).toBe("fraudulent");
    expect(next[1].status).toBe("legitimate");
    expect(SAMPLE[0].status).toBe("pending");
  });
});
