import { describe, expect, it } from "vitest";

import { scoreSimulatedTx } from "@/lib/risk-scoring";

describe("scoreSimulatedTx", () => {
  it("flags high-risk cross-border velocity spikes above threshold", () => {
    const result = scoreSimulatedTx({
      amount: 5200,
      category: "Transfer",
      crossBorder: true,
      velocityHigh: true,
      newMerchant: true,
      threshold: 70,
    });

    expect(result.score).toBe(99);
    expect(result.status).toBe("fraudulent");
    expect(result.factors.length).toBe(5);
  });

  it("approves small domestic routine charges", () => {
    const result = scoreSimulatedTx({
      amount: 24,
      category: "Food & Drink",
      crossBorder: false,
      velocityHigh: false,
      newMerchant: false,
      threshold: 70,
    });

    expect(result.score).toBe(4);
    expect(result.status).toBe("legitimate");
  });

  it("places borderline charges into review when within 20 points below threshold", () => {
    const result = scoreSimulatedTx({
      amount: 1500,
      category: "Online",
      crossBorder: true,
      velocityHigh: false,
      newMerchant: false,
      threshold: 70,
    });

    expect(result.score).toBe(56);
    expect(result.status).toBe("pending");
  });
});
