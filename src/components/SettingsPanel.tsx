import { useState } from "react";
import { Settings, X, Bell, ShieldAlert, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetDescription } from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export interface AlertSettings {
  riskThreshold: number;
  enableToastAlerts: boolean;
  enableSoundAlerts: boolean;
  enableBannerAlerts: boolean;
  autoRefreshInterval: number; // seconds, 0 = off
}

const DEFAULT_SETTINGS: AlertSettings = {
  riskThreshold: 70,
  enableToastAlerts: true,
  enableSoundAlerts: false,
  enableBannerAlerts: true,
  autoRefreshInterval: 30,
};

const STORAGE_KEY = "fraudshield-settings";

function loadSettings(): AlertSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function saveSettings(s: AlertSettings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

export function useAlertSettings() {
  const [settings, setSettings] = useState<AlertSettings>(loadSettings);

  const update = (patch: Partial<AlertSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  };

  return { settings, update };
}

interface SettingsPanelProps {
  settings: AlertSettings;
  onUpdate: (patch: Partial<AlertSettings>) => void;
}

export function SettingsPanel({ settings, onUpdate }: SettingsPanelProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Settings size={16} />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-80 sm:w-96 overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2 text-base">
            <Settings size={16} className="text-primary" />
            Alert Settings
          </SheetTitle>
          <SheetDescription className="text-xs">
            Configure fraud detection thresholds and notification preferences.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Risk Threshold */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <ShieldAlert size={14} className="text-destructive" />
              <Label className="text-sm font-semibold">Risk Score Threshold</Label>
            </div>
            <p className="text-xs text-muted-foreground">
              Transactions above this score trigger alerts.
            </p>
            <div className="flex items-center gap-4">
              <Slider
                value={[settings.riskThreshold]}
                onValueChange={([v]) => onUpdate({ riskThreshold: v })}
                min={10}
                max={100}
                step={5}
                className="flex-1"
              />
              <span className="text-sm font-mono font-bold text-destructive w-10 text-right">
                {settings.riskThreshold}%
              </span>
            </div>
          </div>

          <Separator />

          {/* Notification Preferences */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Bell size={14} className="text-primary" />
              <Label className="text-sm font-semibold">Notifications</Label>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm">Toast Alerts</p>
                  <p className="text-xs text-muted-foreground">Pop-up notifications for high-risk transactions</p>
                </div>
                <Switch
                  checked={settings.enableToastAlerts}
                  onCheckedChange={(v) => onUpdate({ enableToastAlerts: v })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm">Banner Alert</p>
                  <p className="text-xs text-muted-foreground">Persistent warning banner at top of dashboard</p>
                </div>
                <Switch
                  checked={settings.enableBannerAlerts}
                  onCheckedChange={(v) => onUpdate({ enableBannerAlerts: v })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm flex items-center gap-1.5">
                    <Volume2 size={12} /> Sound Alerts
                  </p>
                  <p className="text-xs text-muted-foreground">Audible notification on detection</p>
                </div>
                <Switch
                  checked={settings.enableSoundAlerts}
                  onCheckedChange={(v) => onUpdate({ enableSoundAlerts: v })}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Auto-Refresh */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold">Auto-Refresh Interval</Label>
            <p className="text-xs text-muted-foreground">
              How often to check for new transactions (0 = manual only).
            </p>
            <div className="flex items-center gap-4">
              <Slider
                value={[settings.autoRefreshInterval]}
                onValueChange={([v]) => onUpdate({ autoRefreshInterval: v })}
                min={0}
                max={120}
                step={5}
              />
              <span className="text-sm font-mono font-bold w-10 text-right">
                {settings.autoRefreshInterval}s
              </span>
            </div>
          </div>

          <Separator />

          {/* Reset */}
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => onUpdate(DEFAULT_SETTINGS)}
          >
            Reset to Defaults
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
