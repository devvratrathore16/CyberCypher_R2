import { useState, useEffect } from 'react';
import { Cpu, Wifi, Shield, ChevronRight, ChevronLeft, Brain, FileText, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { NotificationBell } from '@/components/NotificationEngine';
import { useLogiStore } from '@/store/useLogiStore';

interface HUDHeaderProps {
  onNotifClick?: () => void;
}

export default function HUDHeader({ onNotifClick }: HUDHeaderProps) {
  const [time, setTime] = useState(new Date());
  const [detailsOpen, setDetailsOpen] = useState(true);
  const { setBrainOpen, setShiftReportOpen, setSettingsOpen } = useLogiStore();

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="flex items-center justify-between px-6 py-3 mx-4">
      {/* Left: Action icons */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => setBrainOpen(true)}
          className="glass-panel rounded-md p-1.5 text-purple-400 hover:text-foreground transition-colors"
          title="Agent Brain"
        >
          <Brain className="w-4 h-4" />
        </button>
        <button
          onClick={() => setShiftReportOpen(true)}
          className="glass-panel rounded-md p-1.5 text-primary hover:text-foreground transition-colors"
          title="Shift Report"
        >
          <FileText className="w-4 h-4" />
        </button>
        <button
          onClick={() => setSettingsOpen(true)}
          className="glass-panel rounded-md p-1.5 text-muted-foreground hover:text-foreground transition-colors"
          title="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      {/* Center: Project Name */}
      <div className="flex items-center gap-3">
        <Shield className="w-6 h-6 text-primary" />
        <h1 className="font-display text-xl tracking-[0.3em] neon-text uppercase">
          Smart Logi
        </h1>
      </div>

      {/* Right: Notifications + Collapsible system details */}
      <div className="flex items-center gap-2">
        <button onClick={onNotifClick} className="glass-panel rounded-md p-1.5 hover:text-foreground transition-colors">
          <NotificationBell />
        </button>
        <AnimatePresence>
          {detailsOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 'auto', opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="flex items-center gap-5 text-xs font-mono pr-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse-glow" />
                  <span className="text-muted-foreground whitespace-nowrap">System: <span className="text-foreground">Online</span></span>
                </div>
                <div className="flex items-center gap-2">
                  <Cpu className="w-3.5 h-3.5 text-primary" />
                  <span className="text-muted-foreground whitespace-nowrap">Agent: <span className="text-primary">Gemini 2.5 Flash</span></span>
                </div>
                <div className="flex items-center gap-2">
                  <Wifi className="w-3.5 h-3.5 text-primary" />
                  <span className="text-muted-foreground whitespace-nowrap">WS: <span className="text-foreground">Connected</span></span>
                </div>
                <div className="font-mono text-primary tabular-nums whitespace-nowrap">
                  {time.toLocaleTimeString('en-US', { hour12: false })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          onClick={() => setDetailsOpen(!detailsOpen)}
          className="glass-panel rounded-md p-1.5 text-primary hover:text-foreground transition-colors"
        >
          {detailsOpen ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}
