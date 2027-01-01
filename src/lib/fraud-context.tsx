import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

import {
  transactions as initialTransactions,
  type Transaction,
  type TransactionStatus,
} from "@/lib/mockData";
import { applyBulkStatus, LEDGER_STORAGE_KEY, parseStoredLedger } from "@/lib/ledger-utils";

export interface AlertSettings {
  riskThreshold: number;
  enableBannerAlerts: boolean;
  enableAutoReview: boolean;
}

const DEFAULT_SETTINGS: AlertSettings = {
  riskThreshold: 70,
  enableBannerAlerts: true,
  enableAutoReview: true,
};

const SETTINGS_KEY = "fraudshield-settings-v2";
const LEDGER_KEY = LEDGER_STORAGE_KEY;
const AUDIT_KEY = "fraudshield-audit-v1";

export interface AuditEntry {
  status: TransactionStatus;
  note?: string;
  at: string;
}

interface StoredAuditState {
  notes: Record<string, string>;
  history: Record<string, AuditEntry[]>;
}

function loadAuditState(): StoredAuditState {
  try {
    const raw = window.localStorage.getItem(AUDIT_KEY);
    if (!raw) return { notes: {}, history: {} };
    const parsed = JSON.parse(raw) as Partial<StoredAuditState>;
    return {
      notes: parsed.notes && typeof parsed.notes === "object" ? parsed.notes : {},
      history: parsed.history && typeof parsed.history === "object" ? parsed.history : {},
    };
  } catch {
    return { notes: {}, history: {} };
  }
}

function saveAuditState(state: StoredAuditState) {
  try {
    window.localStorage.setItem(AUDIT_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

function loadSettings(): AlertSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadTransactions(): Transaction[] {
  try {
    return parseStoredLedger(window.localStorage.getItem(LEDGER_KEY), initialTransactions);
  } catch {
    return initialTransactions;
  }
}

function saveTransactions(items: Transaction[]) {
  try {
    window.localStorage.setItem(LEDGER_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

interface FraudContextValue {
  items: Transaction[];
  settings: AlertSettings;
  simulatedCount: number;
  caseNotes: Record<string, string>;
  auditHistory: Record<string, AuditEntry[]>;
  updateSettings: (patch: Partial<AlertSettings>) => void;
  resetSettings: () => void;
  setTransactionStatus: (id: string, status: TransactionStatus, note?: string) => void;
  setBulkTransactionStatus: (ids: string[], status: TransactionStatus) => void;
  saveCaseNote: (id: string, note: string) => void;
  addTransaction: (tx: Transaction) => void;
  resetTransactions: () => void;
  selectedTx: Transaction | null;
  openTransaction: (tx: Transaction | string) => void;
  closeTransaction: () => void;
}

const FraudContext = createContext<FraudContextValue | null>(null);

export function FraudProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Transaction[]>(loadTransactions);
  const [settings, setSettings] = useState<AlertSettings>(loadSettings);
  const [audit, setAudit] = useState<StoredAuditState>(loadAuditState);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const updateSettings = useCallback((patch: Partial<AlertSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      try {
        window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
    } catch {
      // ignore storage errors
    }
  }, []);

  const setTransactionStatus = useCallback(
    (id: string, status: TransactionStatus, note?: string) => {
      setItems((prev) => {
        const next = prev.map((tx) => (tx.id === id ? { ...tx, status } : tx));
        saveTransactions(next);
        return next;
      });
      setAudit((prev) => {
        const entry: AuditEntry = {
          status,
          note: note?.trim() || undefined,
          at: new Date().toISOString(),
        };
        const next: StoredAuditState = {
          ...prev,
          history: {
            ...prev.history,
            [id]: [entry, ...(prev.history[id] ?? [])].slice(0, 12),
          },
        };
        saveAuditState(next);
        return next;
      });
    },
    [],
  );

  const setBulkTransactionStatus = useCallback((ids: string[], status: TransactionStatus) => {
    setItems((prev) => {
      const next = applyBulkStatus(prev, ids, status);
      saveTransactions(next);
      return next;
    });
    if (ids.length > 0) {
      setAudit((prev) => {
        const now = new Date().toISOString();
        const history = { ...prev.history };
        for (const id of ids) {
          history[id] = [{ status, note: "Bulk action", at: now }, ...(history[id] ?? [])].slice(0, 12);
        }
        const next: StoredAuditState = { ...prev, history };
        saveAuditState(next);
        return next;
      });
    }
  }, []);

  const saveCaseNote = useCallback((id: string, note: string) => {
    setAudit((prev) => {
      const next: StoredAuditState = {
        ...prev,
        notes: { ...prev.notes, [id]: note },
      };
      saveAuditState(next);
      return next;
    });
  }, []);

  const addTransaction = useCallback((tx: Transaction) => {
    setItems((prev) => {
      const next = [tx, ...prev];
      saveTransactions(next);
      return next;
    });
  }, []);

  const resetTransactions = useCallback(() => {
    setItems(initialTransactions);
    setAudit({ notes: {}, history: {} });
    try {
      window.localStorage.removeItem(LEDGER_KEY);
      window.localStorage.removeItem(AUDIT_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  const openTransaction = useCallback((tx: Transaction | string) => {
    setSelectedId(typeof tx === "string" ? tx : tx.id);
  }, []);

  const closeTransaction = useCallback(() => setSelectedId(null), []);

  const selectedTx = selectedId ? items.find((tx) => tx.id === selectedId) ?? null : null;
  const simulatedCount = Math.max(0, items.length - initialTransactions.length);

  return (
    <FraudContext.Provider
      value={{
        items,
        settings,
        simulatedCount,
        caseNotes: audit.notes,
        auditHistory: audit.history,
        updateSettings,
        resetSettings,
        setTransactionStatus,
        setBulkTransactionStatus,
        saveCaseNote,
        addTransaction,
        resetTransactions,
        selectedTx,
        openTransaction,
        closeTransaction,
      }}
    >
      {children}
    </FraudContext.Provider>
  );
}

export function useFraud() {
  const ctx = useContext(FraudContext);
  if (!ctx) throw new Error("useFraud must be used within FraudProvider");
  return ctx;
}
