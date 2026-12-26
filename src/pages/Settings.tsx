import { Link } from "react-router-dom";
import { RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { useFraud } from "@/lib/fraud-context";

export default function Settings() {
  const { items, settings, updateSettings, resetSettings } = useFraud();

  const wouldFlag = items.filter((tx) => tx.riskScore >= settings.riskThreshold);

  return (
    <div className="max-w-2xl space-y-7">
      <div className="border-b border-[#e2e6ec] pb-6">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#64748b]">
          Configuration
        </p>
        <h1 className="font-display mt-1.5 text-[2.25rem] leading-none text-[#0f172a] sm:text-[2.6rem]">
          Alert rules
        </h1>
        <p className="mt-2 text-[14px] text-[#475569]">
          Tune risk sensitivity and preview how many transactions cross the threshold.
        </p>
      </div>

      <div className="ledger-card divide-y divide-[#eef1f5] rounded-lg">
        {/* Risk Threshold */}
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-[14px] font-semibold text-[#0f172a]">Risk score threshold</h2>
              <p className="mt-1 text-[12.5px] text-[#64748b]">
                Transactions scoring at or above this value appear in the priority review queue.
              </p>
            </div>
            <span className="rounded bg-[#eff6ff] px-2.5 py-1 font-mono text-[14px] font-semibold text-[#1d4ed8] tabular-nums">
              {settings.riskThreshold}+
            </span>
          </div>

          <div className="mt-6">
            <Slider
              value={[settings.riskThreshold]}
              onValueChange={([val]) => updateSettings({ riskThreshold: val })}
              min={10}
              max={95}
              step={5}
            />
            <div className="mt-2 flex justify-between font-mono text-[10.5px] text-[#94a3b8]">
              <span>10 (Strict)</span>
              <span>50 (Balanced)</span>
              <span>95 (Quiet)</span>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#e5e9ef] bg-[#f8fafc] px-4 py-3 text-[12.5px]">
            <span className="text-[#475569]">
              Matches{" "}
              <strong className="font-mono text-[#0f172a]">{wouldFlag.length}</strong> of{" "}
              {items.length} sample transactions.
            </span>
            <Link to="/transactions" className="font-medium text-[#1d4ed8] hover:underline">
              Inspect queue →
            </Link>
          </div>
        </div>

        {/* Toggle Rows */}
        <div className="flex items-center justify-between gap-4 p-6">
          <div>
            <h3 className="text-[13.5px] font-semibold text-[#0f172a]">Show alert summary strip</h3>
            <p className="mt-0.5 text-[12px] text-[#64748b]">
              Displays a single calm notice bar on Overview when cases exceed the threshold.
            </p>
          </div>
          <Switch
            checked={settings.enableBannerAlerts}
            onCheckedChange={(checked) => updateSettings({ enableBannerAlerts: checked })}
          />
        </div>

        <div className="flex items-center justify-between gap-4 p-6">
          <div>
            <h3 className="text-[13.5px] font-semibold text-[#0f172a]">
              Auto-prioritize repeat cards
            </h3>
            <p className="mt-0.5 text-[12px] text-[#64748b]">
              Groups velocity alerts on the same card number at the top of the review list.
            </p>
          </div>
          <Switch
            checked={settings.enableAutoReview}
            onCheckedChange={(checked) => updateSettings({ enableAutoReview: checked })}
          />
        </div>

        <div className="p-6">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              resetSettings();
              toast.success("Alert rules reset to defaults.");
            }}
            className="h-9 gap-1.5 rounded-md border-[#cbd5e1] bg-white px-4 text-xs font-medium text-[#0f172a]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to defaults
          </Button>
        </div>
      </div>
    </div>
  );
}
