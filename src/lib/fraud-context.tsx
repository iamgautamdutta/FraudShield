import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

import {
  transactions as initialTransactions,
  type Transaction,
  type TransactionStatus,
} from "@/lib/mockData";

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

function loadSettings(): AlertSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

interface FraudContextValue {
  items: Transaction[];
  settings: AlertSettings;
  updateSettings: (patch: Partial<AlertSettings>) => void;
  resetSettings: () => void;
  setTransactionStatus: (id: string, status: TransactionStatus) => void;
  addTransaction: (tx: Transaction) => void;
  resetTransactions: () => void;
  selectedTx: Transaction | null;
  openTransaction: (tx: Transaction | string) => void;
  closeTransaction: () => void;
}

const FraudContext = createContext<FraudContextValue | null>(null);

export function FraudProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Transaction[]>(initialTransactions);
  const [settings, setSettings] = useState<AlertSettings>(loadSettings);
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

  const setTransactionStatus = useCallback((id: string, status: TransactionStatus) => {
    setItems((prev) => prev.map((tx) => (tx.id === id ? { ...tx, status } : tx)));
  }, []);

  const addTransaction = useCallback((tx: Transaction) => {
    setItems((prev) => [tx, ...prev]);
  }, []);

  const resetTransactions = useCallback(() => {
    setItems(initialTransactions);
  }, []);

  const openTransaction = useCallback((tx: Transaction | string) => {
    setSelectedId(typeof tx === "string" ? tx : tx.id);
  }, []);

  const closeTransaction = useCallback(() => setSelectedId(null), []);

  const selectedTx = selectedId ? items.find((tx) => tx.id === selectedId) ?? null : null;

  return (
    <FraudContext.Provider
      value={{
        items,
        settings,
        updateSettings,
        resetSettings,
        setTransactionStatus,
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
