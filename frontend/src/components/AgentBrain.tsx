import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, X, Search, Lightbulb, BarChart3 } from 'lucide-react';
import { useLogiStore } from '@/store/useLogiStore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

function LiveReasoningFeed() {
  const [logs, setLogs] = useState<{ type: string; message: string; ts: Date }[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const dynamicLogs = useLogiStore(state => state.logs);

  useEffect(() => {
    let idx = 0;
    const interval = setInterval(() => {
      const entry = dynamicLogs[idx % Math.max(1, dynamicLogs.length)];
      if (entry) {
        setLogs(prev => [...prev.slice(-30), { ...entry, ts: new Date() }]);
      }
      idx++;
    }, 2500);
    return () => clearInterval(interval);
  }, [dynamicLogs]);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [logs]);

  const typeColors: Record<string, string> = {
    PATTERN: 'text-yellow-400', HYPOTHESIS: 'text-blue-400',
    ACTION: 'text-primary', OBSERVE: 'text-purple-400', LEARN: 'text-green-400',
  };

  return (
    <div ref={scrollRef} className="h-[400px] overflow-y-auto p-3 space-y-1 hud-scanline font-mono text-[11px]">
      <AnimatePresence>
        {logs.map((log, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="leading-relaxed">
            <span className="text-muted-foreground">{log.ts.toLocaleTimeString('en-US', { hour12: false })}</span>
            {' '}<span className={typeColors[log.type] || 'text-foreground'}>[{log.type}]</span>
            {' '}<span className="text-foreground/80">{log.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
      <div className="typing-cursor" />
    </div>
  );
}

function DecisionHistory() {
  const { decisions } = useLogiStore();
  const [search, setSearch] = useState('');
  const filtered = decisions.filter(d =>
    d.action.toLowerCase().includes(search.toLowerCase()) || d.shipmentId.toLowerCase().includes(search.toLowerCase())
  );

  const outcomeStyle = { SUCCESS: 'text-green-400', PENDING: 'text-yellow-400', FAILED: 'text-destructive' };

  return (
    <div className="p-3 space-y-3">
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search decisions..."
          className="w-full pl-8 pr-3 py-2 rounded-md bg-secondary/50 border border-border text-xs font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>
      <div className="space-y-1">
        {filtered.map((d, i) => (
          <motion.div
            key={d.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-3 p-2 rounded hover:bg-secondary/30 text-[11px] font-mono"
          >
            <span className="text-muted-foreground w-16 shrink-0">{d.timestamp.toLocaleTimeString('en-US', { hour12: false })}</span>
            <span className="text-foreground flex-1 truncate">{d.action}</span>
            <span className={`shrink-0 ${outcomeStyle[d.outcome]}`}>{d.outcome}</span>
            <span className="text-muted-foreground shrink-0">{Math.round(d.confidence * 100)}%</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function LearnedInsights() {
  const { insights } = useLogiStore();

  return (
    <div className="p-3 grid grid-cols-2 gap-3">
      {insights.map((ins, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.1 }}
          whileHover={{ scale: 1.02 }}
          className="glass-panel rounded-lg p-3 cursor-pointer"
        >
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-1.5 py-0.5 rounded text-[9px] font-display tracking-wider uppercase ${
              ins.type === 'Corridor' ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
            }`}>{ins.type}</span>
            <span className="text-[10px] text-muted-foreground">{ins.confidence}% conf</span>
          </div>
          <h4 className="text-xs text-foreground font-medium mb-1">{ins.title}</h4>
          <p className="text-[10px] text-muted-foreground leading-relaxed">{ins.detail}</p>
        </motion.div>
      ))}
    </div>
  );
}

function BaselineConfidences() {
  const { confidences } = useLogiStore();
  const [animatedValues, setAnimatedValues] = useState(confidences);

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimatedValues(prev => {
        const updated = { ...prev };
        for (const key of Object.keys(updated)) {
          updated[key] = Math.max(50, Math.min(99, updated[key] + (Math.random() - 0.5) * 4));
        }
        return updated;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="p-3 space-y-3">
      {Object.entries(animatedValues).map(([key, val]) => (
        <div key={key} className="space-y-1">
          <div className="flex justify-between items-center">
            <span className="font-display text-[10px] tracking-widest text-muted-foreground uppercase">{key.replace(/_/g, ' ')}</span>
            <motion.span
              key={Math.round(val)}
              initial={{ scale: 1.3, color: 'hsl(187 92% 53%)' }}
              animate={{ scale: 1, color: 'hsl(190 100% 90%)' }}
              className="font-display text-sm text-foreground"
            >
              {Math.round(val)}%
            </motion.span>
          </div>
          <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
            <motion.div
              animate={{ width: `${val}%` }}
              transition={{ duration: 0.6 }}
              className="h-full rounded-full bg-primary"
              style={{ boxShadow: '0 0 8px hsl(187 92% 53% / 0.4)' }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AgentBrain() {
  const { brainOpen, setBrainOpen } = useLogiStore();

  return (
    <AnimatePresence>
      {brainOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-background/60 backdrop-blur-sm"
            onClick={() => setBrainOpen(false)}
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-[560px] glass-panel border-l border-border flex flex-col"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <div className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-purple-400" />
                <span className="font-display text-[10px] tracking-widest text-purple-400 uppercase">Agent Brain Debug</span>
              </div>
              <button onClick={() => setBrainOpen(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <Tabs defaultValue="reasoning" className="flex-1 flex flex-col overflow-hidden">
              <TabsList className="mx-4 mt-3 bg-secondary/50 border border-border">
                <TabsTrigger value="reasoning" className="text-[10px] font-display tracking-wider data-[state=active]:text-primary">Live Feed</TabsTrigger>
                <TabsTrigger value="decisions" className="text-[10px] font-display tracking-wider data-[state=active]:text-primary">Decisions</TabsTrigger>
                <TabsTrigger value="insights" className="text-[10px] font-display tracking-wider data-[state=active]:text-primary">Insights</TabsTrigger>
                <TabsTrigger value="confidence" className="text-[10px] font-display tracking-wider data-[state=active]:text-primary">Baseline</TabsTrigger>
              </TabsList>
              <TabsContent value="reasoning" className="flex-1 overflow-hidden"><LiveReasoningFeed /></TabsContent>
              <TabsContent value="decisions" className="flex-1 overflow-y-auto"><DecisionHistory /></TabsContent>
              <TabsContent value="insights" className="flex-1 overflow-y-auto"><LearnedInsights /></TabsContent>
              <TabsContent value="confidence" className="flex-1 overflow-y-auto"><BaselineConfidences /></TabsContent>
            </Tabs>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
