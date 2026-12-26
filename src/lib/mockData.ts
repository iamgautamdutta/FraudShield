export type TransactionStatus = "legitimate" | "fraudulent" | "pending";

export interface RiskFactor {
  label: string;
  impact: number; // points contributed to total risk score
  detail: string;
}

export interface Transaction {
  id: string;
  timestamp: string;
  amount: number;
  merchant: string;
  category: string;
  location: string;
  cardLast4: string;
  riskScore: number;
  status: TransactionStatus;
  summary: string;
  riskFactors: RiskFactor[];
}

export const transactions: Transaction[] = [
  {
    id: "TXN-007",
    timestamp: "2026-03-12 14:10:22",
    amount: 6500.0,
    merchant: "Wire Transfer",
    category: "Transfer",
    location: "Minsk, BY",
    cardLast4: "4821",
    riskScore: 95,
    status: "fraudulent",
    summary: "Large cross-border wire initiated on a card already linked to two high-risk alerts within 22 minutes.",
    riskFactors: [
      { label: "Cross-border mismatch", impact: 38, detail: "IP and settlement location (Minsk, BY) differ from cardholder's home region." },
      { label: "Amount anomaly", impact: 31, detail: "$6,500 is 19× higher than the card's 90-day average transaction." },
      { label: "Velocity spike", impact: 26, detail: "3 flagged attempts detected on card •••• 4821 within 22 minutes." },
    ],
  },
  {
    id: "TXN-001",
    timestamp: "2026-03-12 14:32:01",
    amount: 4299.99,
    merchant: "ElectroMax Store",
    category: "Electronics",
    location: "Lagos, NG",
    cardLast4: "4821",
    riskScore: 92,
    status: "fraudulent",
    summary: "High-resale-value electronics purchase placed shortly after prior card alert from a different country.",
    riskFactors: [
      { label: "Rapid country change", impact: 40, detail: "Card used in a second overseas region within 22 minutes of TXN-007." },
      { label: "High-risk merchant class", impact: 28, detail: "Electronics purchases above $1,500 carry elevated chargeback rates." },
      { label: "Amount deviation", impact: 24, detail: "Significantly above typical retail spend on this card profile." },
    ],
  },
  {
    id: "TXN-003",
    timestamp: "2026-03-12 14:25:12",
    amount: 899.0,
    merchant: "Unknown Vendor",
    category: "Online",
    location: "Unknown",
    cardLast4: "4821",
    riskScore: 87,
    status: "fraudulent",
    summary: "Unverified online merchant with masked location metadata on the same compromised card.",
    riskFactors: [
      { label: "Unverified merchant", impact: 34, detail: "Merchant descriptor lacks valid category registration and settlement history." },
      { label: "Missing geo-location", impact: 29, detail: "Masked proxy/VPN origin prevented region verification." },
      { label: "Linked card activity", impact: 24, detail: "Matches burst pattern observed on card •••• 4821." },
    ],
  },
  {
    id: "TXN-005",
    timestamp: "2026-03-12 14:18:09",
    amount: 1250.0,
    merchant: "Crypto Exchange X",
    category: "Finance",
    location: "Tallinn, EE",
    cardLast4: "9102",
    riskScore: 78,
    status: "pending",
    summary: "First-time digital asset funding abroad. Queued for step-up OTP confirmation before settlement.",
    riskFactors: [
      { label: "First-time merchant", impact: 30, detail: "Card •••• 9102 has no prior history with crypto exchanges." },
      { label: "Irreversible rails", impact: 28, detail: "Digital asset transfers carry higher dispute recovery difficulty." },
      { label: "Foreign location", impact: 20, detail: "Cross-border charge routed through Tallinn, EE." },
    ],
  },
  {
    id: "TXN-009",
    timestamp: "2026-03-12 14:01:30",
    amount: 2100.0,
    merchant: "Jewelry Store",
    category: "Luxury",
    location: "Dubai, AE",
    cardLast4: "9102",
    riskScore: 68,
    status: "pending",
    summary: "High-value luxury purchase overseas. No confirmed compromise yet; recommended for quick customer SMS check.",
    riskFactors: [
      { label: "Luxury category", impact: 26, detail: "Fine jewelry is frequently tested on newly exposed cards." },
      { label: "Travel context unclear", impact: 24, detail: "No advance travel notice registered for Dubai, AE." },
      { label: "Elevated ticket size", impact: 18, detail: "$2,100 sits in the top 5% of spend for card •••• 9102." },
    ],
  },
  {
    id: "TXN-008",
    timestamp: "2026-03-12 14:05:58",
    amount: 189.0,
    merchant: "Amazon",
    category: "Shopping",
    location: "Seattle, US",
    cardLast4: "3356",
    riskScore: 12,
    status: "legitimate",
    summary: "Recognized retail merchant matching cardholder's normal device, shipping region, and spend band.",
    riskFactors: [
      { label: "Routine merchant", impact: 6, detail: "Repeated verified transactions with Amazon over the past 12 months." },
      { label: "Consistent region", impact: 6, detail: "Location matches prior billing history." },
    ],
  },
  {
    id: "TXN-004",
    timestamp: "2026-03-12 14:20:33",
    amount: 55.0,
    merchant: "Uber Ride",
    category: "Transport",
    location: "San Francisco, US",
    cardLast4: "3356",
    riskScore: 8,
    status: "legitimate",
    summary: "Standard rideshare charge inside typical daily commute window and domestic region.",
    riskFactors: [
      { label: "Known device token", impact: 4, detail: "Tokenized mobile wallet matched prior authenticated rides." },
      { label: "Normal amount", impact: 4, detail: "Within expected range ($15–$75)." },
    ],
  },
  {
    id: "TXN-002",
    timestamp: "2026-03-12 14:28:45",
    amount: 12.5,
    merchant: "Starbucks Coffee",
    category: "Food & Drink",
    location: "New York, US",
    cardLast4: "7734",
    riskScore: 5,
    status: "legitimate",
    summary: "Low-value in-person tap matching regular coffee shop habit.",
    riskFactors: [
      { label: "In-person chip/tap", impact: 3, detail: "Card-present EMV check passed." },
      { label: "Small ticket", impact: 2, detail: "Well within everyday spend pattern." },
    ],
  },
  {
    id: "TXN-006",
    timestamp: "2026-03-12 14:15:44",
    amount: 34.99,
    merchant: "Netflix",
    category: "Entertainment",
    location: "Los Angeles, US",
    cardLast4: "7734",
    riskScore: 3,
    status: "legitimate",
    summary: "Recurring monthly subscription matching expected billing date and amount.",
    riskFactors: [
      { label: "Recurring billing", impact: 3, detail: "Consistent monthly charge for 14 consecutive cycles." },
    ],
  },
  {
    id: "TXN-010",
    timestamp: "2026-03-12 13:55:15",
    amount: 8.99,
    merchant: "Spotify",
    category: "Entertainment",
    location: "Stockholm, SE",
    cardLast4: "7734",
    riskScore: 2,
    status: "legitimate",
    summary: "Trusted recurring audio subscription billed on schedule.",
    riskFactors: [
      { label: "Trusted subscription", impact: 2, detail: "Established recurring agreement on file." },
    ],
  },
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
  { name: "Transfer", fraud: 32, legit: 150 },
  { name: "Electronics", fraud: 45, legit: 320 },
  { name: "Finance", fraud: 28, legit: 420 },
  { name: "Online", fraud: 38, legit: 890 },
  { name: "Shopping", fraud: 12, legit: 1200 },
  { name: "Food", fraud: 3, legit: 2100 },
];
