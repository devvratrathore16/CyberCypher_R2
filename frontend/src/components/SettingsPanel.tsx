import { motion, AnimatePresence } from 'framer-motion';
import { Settings, X } from 'lucide-react';
import { useLogiStore } from '@/store/useLogiStore';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';

export default function SettingsPanel() {
  const { settingsOpen, setSettingsOpen, settings, updateSettings } = useLogiStore();

  return (
    <AnimatePresence>
      {settingsOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40"
            onClick={() => setSettingsOpen(false)}
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-80 glass-panel border-l border-border flex flex-col"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-primary" />
                <span className="font-display text-[10px] tracking-widest text-primary uppercase">Settings</span>
              </div>
              <button onClick={() => setSettingsOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              {/* Alert Threshold */}
              <div className="space-y-3">
                <h3 className="font-display text-[10px] tracking-widest text-muted-foreground uppercase">Alert Thresholds</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-foreground">Risk Alert Threshold</span>
                    <span className="text-primary font-mono">{settings.alertThreshold}%</span>
                  </div>
                  <Slider
                    value={[settings.alertThreshold]}
                    onValueChange={([v]) => updateSettings({ alertThreshold: v })}
                    min={30} max={95} step={5}
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-foreground">Min Confidence</span>
                    <span className="text-primary font-mono">{settings.confidenceMin}%</span>
                  </div>
                  <Slider
                    value={[settings.confidenceMin]}
                    onValueChange={([v]) => updateSettings({ confidenceMin: v })}
                    min={50} max={99} step={1}
                    className="w-full"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-foreground">Refresh Rate (s)</span>
                    <span className="text-primary font-mono">{settings.refreshRate}s</span>
                  </div>
                  <Slider
                    value={[settings.refreshRate]}
                    onValueChange={([v]) => updateSettings({ refreshRate: v })}
                    min={1} max={30} step={1}
                    className="w-full"
                  />
                </div>
              </div>

              {/* Agent Behavior */}
              <div className="space-y-3">
                <h3 className="font-display text-[10px] tracking-widest text-muted-foreground uppercase">Agent Behavior</h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-foreground">Auto Execution</p>
                    <p className="text-[10px] text-muted-foreground">Let AI execute without human approval</p>
                  </div>
                  <Switch
                    checked={settings.autoExecution}
                    onCheckedChange={(v) => updateSettings({ autoExecution: v })}
                  />
                </div>
              </div>

              {/* API Keys */}
              <div className="space-y-3">
                <h3 className="font-display text-[10px] tracking-widest text-muted-foreground uppercase">API Keys</h3>
                <div className="space-y-2">
                  {['Gemini API', 'Weather API', 'Carrier API'].map((key) => (
                    <div key={key} className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">{key}</label>
                      <input
                        type="password"
                        placeholder="••••••••••••"
                        className="w-full px-3 py-2 rounded-md bg-secondary/50 border border-border text-xs font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
