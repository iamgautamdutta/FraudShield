import { useState } from "react";
import { Send, Bot, User, Loader2, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { categoryData, hourlyData, stats, transactions } from "@/lib/mockData";

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "Analyze today's fraud patterns",
  "What are the riskiest transaction categories?",
  "Explain the model's precision metrics",
  "How does under-sampling help with class imbalance?",
];

function generateFraudInsight(question: string): string {
  const q = question.toLowerCase();
  const flagged = transactions.filter((t) => t.status === "fraudulent");
  const pending = transactions.filter((t) => t.status === "pending");
  const peakHour = [...hourlyData].sort((a, b) => b.fraud - a.fraud)[0];
  const topCategories = [...categoryData]
    .sort((a, b) => b.fraud / Math.max(1, b.legit) - a.fraud / Math.max(1, a.legit))
    .slice(0, 3);
  const flaggedVolume = flagged.reduce((sum, t) => sum + t.amount, 0);

  if (/categor|riskiest|merchant|type/.test(q)) {
    const lines = topCategories.map((c) => {
      const rate = ((c.fraud / (c.fraud + c.legit)) * 100).toFixed(1);
      return `• ${c.name}: ${c.fraud} flagged (${rate}% fraud rate vs ${c.legit} legitimate)`;
    });
    return `Highest-risk categories by fraud ratio:\n${lines.join("\n")}\n\nTransfer and Electronics carry the sharpest spike in chargeback exposure — tightening step-up verification above $1,000 reduces exposure without hurting Food or Shopping approval rates.`;
  }

  if (/precision|metric|model|accuracy|false positive|recall/.test(q)) {
    const fpr = ((stats.falsePositives / stats.totalTransactions) * 100).toFixed(2);
    return `Current model snapshot:\n• Precision: ${stats.modelPrecision}% (up 6% vs previous baseline)\n• False positives: ${stats.falsePositives} (${fpr}% of ${stats.totalTransactions.toLocaleString()} total transactions)\n• Estimated loss prevented: $${(stats.amountSaved / 1_000_000).toFixed(2)}M\n\nHigh precision keeps legitimate customers from being blocked while still catching high-risk anomalies like card #4821 (${flagged.length} confirmed alerts).`;
  }

  if (/imbalance|under-?sampl|smote|class|train/.test(q)) {
    const rate = ((stats.fraudDetected / stats.totalTransactions) * 100).toFixed(2);
    return `In this dataset, fraud is only ${rate}% of volume (${stats.fraudDetected} of ${stats.totalTransactions.toLocaleString()} transactions). Without balancing, a naive classifier could predict "legitimate" every time and still look ~97.7% accurate while missing every fraud case.\n\nUnder-sampling the majority class (or pairing SMOTE/class weights with stratified validation) forces the model to learn genuine fraud signals — velocity spikes, unusual geographies, and high-value transfers — maximizing recall and PR-AUC.`;
  }

  if (/pattern|today|alert|flagged|peak|hour|summary/.test(q)) {
    const card4821 = flagged.filter((t) => t.cardLast4 === "4821").length;
    return `Today's fraud activity summary:\n• ${stats.fraudDetected} total detections across ${stats.totalTransactions.toLocaleString()} monitored transactions\n• Peak window: ${peakHour.hour} (${peakHour.fraud} fraud events)\n• High-risk sample volume: $${flaggedVolume.toLocaleString("en-US", { minimumFractionDigits: 2 })} across ${flagged.length} confirmed fraudulent transactions (${pending.length} pending review)\n• Concentration: Card ending in 4821 triggered ${card4821} high-risk international/unknown-vendor alerts — recommending immediate card freeze and step-up verification.`;
  }

  return `Live dashboard snapshot:\n• ${stats.totalTransactions.toLocaleString()} transactions · ${stats.fraudDetected} flagged · ${stats.modelPrecision}% precision\n• Highest fraud volume occurs around ${peakHour.hour}, led by ${topCategories[0].name} and ${topCategories[1].name}.\n• Ask about today's patterns, riskiest categories, model precision, or class-imbalance handling for a deeper breakdown.`;
}

export function AiAnalysisPanel() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = (text: string) => {
    if (!text.trim() || isLoading) return;
    const userMsg: Msg = { role: "user", content: text.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    window.setTimeout(() => {
      const reply = generateFraudInsight(userMsg.content);
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
      setIsLoading(false);
    }, 220);
  };

  return (
    <div className="glass rounded-xl flex flex-col h-[500px]">
      <div className="p-4 border-b border-border flex items-center gap-2">
        <ShieldAlert size={18} className="text-primary" />
        <div>
          <h3 className="text-sm font-semibold">Fraud Analyst</h3>
          <p className="text-xs text-muted-foreground">Live local insights · Computed from dashboard metrics</p>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 py-8">
            <Bot size={36} className="text-primary/40" />
            <p className="text-sm text-muted-foreground text-center">
              Ask about flagged fraud patterns, category risk ratios, or model precision.
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="text-xs px-3 py-1.5 rounded-full bg-secondary text-secondary-foreground hover:bg-primary/10 hover:text-primary transition-colors border border-border"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-2.5 ${msg.role === "user" ? "justify-end" : ""}`}>
                {msg.role === "assistant" && (
                  <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Bot size={14} className="text-primary" />
                  </div>
                )}
                <div
                  className={`max-w-[80%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground"
                  }`}
                >
                  {msg.content}
                </div>
                {msg.role === "user" && (
                  <div className="w-7 h-7 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <User size={14} className="text-accent" />
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Bot size={14} className="text-primary" />
                </div>
                <div className="bg-secondary rounded-xl px-3.5 py-2.5">
                  <Loader2 size={14} className="animate-spin text-muted-foreground" />
                </div>
              </div>
            )}
          </div>
        )}
      </ScrollArea>

      <div className="p-3 border-t border-border">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about fraud patterns..."
            className="flex-1 bg-secondary rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
            disabled={isLoading}
          />
          <Button type="submit" size="sm" disabled={isLoading || !input.trim()} className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Send size={14} />
          </Button>
        </form>
      </div>
    </div>
  );
}
