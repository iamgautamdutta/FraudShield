export interface Transaction {
  id: string;
  timestamp: string;
  amount: number;
  merchant: string;
  category: string;
  location: string;
  cardLast4: string;
  riskScore: number;
  status: "legitimate" | "fraudulent" | "pending";
}

export const transactions: Transaction[] = [
  { id: "TXN-001", timestamp: "2026-03-12 14:32:01", amount: 4299.99, merchant: "ElectroMax Store", category: "Electronics", location: "Lagos, NG", cardLast4: "4821", riskScore: 92, status: "fraudulent" },
  { id: "TXN-002", timestamp: "2026-03-12 14:28:45", amount: 12.50, merchant: "Starbucks Coffee", category: "Food & Drink", location: "New York, US", cardLast4: "7734", riskScore: 5, status: "legitimate" },
  { id: "TXN-003", timestamp: "2026-03-12 14:25:12", amount: 899.00, merchant: "Unknown Vendor", category: "Online", location: "Unknown", cardLast4: "4821", riskScore: 87, status: "fraudulent" },
  { id: "TXN-004", timestamp: "2026-03-12 14:20:33", amount: 55.00, merchant: "Uber Ride", category: "Transport", location: "San Francisco, US", cardLast4: "3356", riskScore: 8, status: "legitimate" },
  { id: "TXN-005", timestamp: "2026-03-12 14:18:09", amount: 1250.00, merchant: "Crypto Exchange X", category: "Finance", location: "Tallinn, EE", cardLast4: "9102", riskScore: 78, status: "pending" },
  { id: "TXN-006", timestamp: "2026-03-12 14:15:44", amount: 34.99, merchant: "Netflix", category: "Entertainment", location: "Los Angeles, US", cardLast4: "7734", riskScore: 3, status: "legitimate" },
  { id: "TXN-007", timestamp: "2026-03-12 14:10:22", amount: 6500.00, merchant: "Wire Transfer", category: "Transfer", location: "Minsk, BY", cardLast4: "4821", riskScore: 95, status: "fraudulent" },
  { id: "TXN-008", timestamp: "2026-03-12 14:05:58", amount: 189.00, merchant: "Amazon", category: "Shopping", location: "Seattle, US", cardLast4: "3356", riskScore: 12, status: "legitimate" },
  { id: "TXN-009", timestamp: "2026-03-12 14:01:30", amount: 2100.00, merchant: "Jewelry Store", category: "Luxury", location: "Dubai, AE", cardLast4: "9102", riskScore: 68, status: "pending" },
  { id: "TXN-010", timestamp: "2026-03-12 13:55:15", amount: 8.99, merchant: "Spotify", category: "Entertainment", location: "Stockholm, SE", cardLast4: "7734", riskScore: 2, status: "legitimate" },
];

export const stats = {
  totalTransactions: 14832,
  fraudDetected: 342,
  falsePositives: 18,
  modelPrecision: 87,
  amountSaved: 2450000,
  activeCards: 8923,
};

export const hourlyData = [
  { hour: "00:00", fraud: 2, legit: 120 },
  { hour: "02:00", fraud: 1, legit: 80 },
  { hour: "04:00", fraud: 3, legit: 60 },
  { hour: "06:00", fraud: 5, legit: 200 },
  { hour: "08:00", fraud: 12, legit: 450 },
  { hour: "10:00", fraud: 18, legit: 520 },
  { hour: "12:00", fraud: 25, legit: 600 },
  { hour: "14:00", fraud: 30, legit: 580 },
  { hour: "16:00", fraud: 22, legit: 490 },
  { hour: "18:00", fraud: 15, legit: 420 },
  { hour: "20:00", fraud: 8, legit: 350 },
  { hour: "22:00", fraud: 4, legit: 200 },
];

export const categoryData = [
  { name: "Electronics", fraud: 45, legit: 320 },
  { name: "Online", fraud: 38, legit: 890 },
  { name: "Transfer", fraud: 32, legit: 150 },
  { name: "Finance", fraud: 28, legit: 420 },
  { name: "Shopping", fraud: 12, legit: 1200 },
  { name: "Food", fraud: 3, legit: 2100 },
];
