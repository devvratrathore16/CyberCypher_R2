import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, ChevronDown, ChevronUp } from 'lucide-react';
import { useLogiStore } from '@/store/useLogiStore';

interface LogEntry {
  type: string;
  message: string;
  timestamp: Date;
}

const typeColors: Record<string, string> = {
  PATTERN: 'text-yellow-400',
  HYPOTHESIS: 'text-blue-400',
  ACTION: 'text-primary',
  OBSERVE: 'text-purple-400',
  LEARN: 'text-green-400',
};

export default function ReasoningTerminal() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [collapsed, setCollapsed] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const dynamicLogs = useLogiStore(state => state.logs);

  useEffect(() => {
    let idx = 0;
    const interval = setInterval(() => {
      if (idx < dynamicLogs.length) {
        const entry = dynamicLogs[idx];
        setLogs(prev => [...prev.slice(-30), { ...entry, timestamp: new Date() }]);
        idx++;
      } else {
        clearInterval(interval);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [dynamicLogs]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="glass-panel rounded-lg flex flex-col overflow-hidden transition-all duration-300"
      style={{ height: collapsed ? '44px' : '100%' }}
    >
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center gap-2 px-4 py-2.5 border-b border-border w-full text-left hover:bg-secondary/30 transition-colors"
      >
        <Terminal className="w-4 h-4 text-primary" />
        <span className="font-display text-[10px] tracking-widest text-primary uppercase">Reasoning Matrix</span>
        <span className="ml-auto flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse-glow" />
          {collapsed ? <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" />}
        </span>
      </button>
      {!collapsed && (
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-1.5 hud-scanline">
          <AnimatePresence>
            {logs.map((log, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="font-mono text-[11px] leading-relaxed"
              >
                <span className="text-muted-foreground">
                  {log.timestamp.toLocaleTimeString('en-US', { hour12: false })}
                </span>
                {' '}
                <span className={typeColors[log.type] || 'text-foreground'}>
                  [{log.type}]
                </span>
                {' '}
                <span className="text-foreground/80">{log.message}</span>
              </motion.div>
            ))}
          </AnimatePresence>
          {logs.length > 0 && <div className="typing-cursor font-mono text-[11px]" />}
        </div>
      )}
    </div>
  );
}
