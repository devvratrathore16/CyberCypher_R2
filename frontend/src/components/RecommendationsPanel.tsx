import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, ChevronDown, ChevronUp, Clock, DollarSign, Timer } from 'lucide-react';
import { useLogiStore, type Recommendation } from '@/store/useLogiStore';

const TIER_STYLES: Record<string, string> = {
  CRITICAL: 'bg-destructive/20 text-destructive border-destructive/30',
  HIGH: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  MEDIUM: 'bg-primary/20 text-primary border-primary/30',
  LOW: 'bg-muted text-muted-foreground border-border',
};

function getAgingPulse(createdAt: Date) {
  const mins = (Date.now() - createdAt.getTime()) / 60000;
  if (mins > 15) return 'animate-pulse border-destructive/60';
  if (mins > 10) return 'animate-[pulse_1.5s_ease-in-out_infinite] border-yellow-500/40';
  if (mins > 5) return 'animate-[pulse_3s_ease-in-out_infinite] border-primary/30';
  return 'border-border';
}

function RecCard({ rec }: { rec: Recommendation }) {
  const [expanded, setExpanded] = useState(false);
  const [age, setAge] = useState('');

  useEffect(() => {
    const update = () => {
      const mins = Math.floor((Date.now() - rec.createdAt.getTime()) / 60000);
      setAge(mins < 1 ? '<1m' : `${mins}m`);
    };
    update();
    const interval = setInterval(update, 10000);
    return () => clearInterval(interval);
  }, [rec.createdAt]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className={`glass-panel rounded-lg overflow-hidden border ${getAgingPulse(rec.createdAt)}`}
    >
      <div className="p-3 space-y-2.5">
        {/* Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`px-1.5 py-0.5 rounded text-[9px] font-display tracking-wider uppercase border ${TIER_STYLES[rec.tier]}`}>
            {rec.tier}
          </span>
          <span className="px-1.5 py-0.5 rounded text-[9px] font-display tracking-wider uppercase bg-secondary text-foreground border border-border">
            {rec.action}
          </span>
          <span className="ml-auto flex items-center gap-1 text-[10px] text-muted-foreground">
            <Clock className="w-3 h-3" />{age}
          </span>
        </div>

        {/* Shipment */}
        <p className="text-[11px] font-mono text-muted-foreground">{rec.shipmentId}</p>

        {/* Confidence bar */}
        <div>
          <div className="flex justify-between text-[10px] mb-1">
            <span className="text-muted-foreground">Confidence</span>
            <span className="text-foreground font-display">{Math.round(rec.confidence * 100)}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${rec.confidence * 100}%` }}
              transition={{ duration: 0.8 }}
              className={`h-full rounded-full ${rec.confidence > 0.85 ? 'bg-primary' : rec.confidence > 0.7 ? 'bg-yellow-500' : 'bg-destructive'}`}
            />
          </div>
        </div>

        {/* Cost vs Time */}
        <div className="flex gap-3">
          <div className="flex items-center gap-1.5 text-[10px]">
            <DollarSign className="w-3 h-3 text-primary" />
            <span className="text-muted-foreground">Cost:</span>
            <span className="text-foreground font-mono">{rec.costDelta}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px]">
            <Timer className="w-3 h-3 text-primary" />
            <span className="text-muted-foreground">Time:</span>
            <span className="text-foreground font-mono">{rec.timeDelta}</span>
          </div>
        </div>

        {/* Expand toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-[10px] text-primary hover:text-foreground transition-colors"
        >
          {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          Confidence Breakdown
        </button>

        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="space-y-1.5 pt-2 border-t border-border">
                {rec.reasoning.map((r, i) => (
                  <p key={i} className="text-[10px] text-muted-foreground font-mono">• {r}</p>
                ))}
                <div className="grid grid-cols-2 gap-2 pt-2">
                  {Object.entries(rec.baseScores).map(([key, val]) => (
                    <div key={key} className="flex justify-between text-[10px]">
                      <span className="text-muted-foreground capitalize">{key}</span>
                      <span className="text-foreground font-mono">{Math.round(val * 100)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export default function RecommendationsPanel() {
  const { recommendations } = useLogiStore();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-20 overflow-y-auto pt-16 pb-24 px-16"
    >
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Lightbulb className="w-5 h-5 text-primary" />
          <h2 className="font-display text-lg tracking-[0.2em] neon-text uppercase">AI Recommendations</h2>
          <span className="ml-auto px-2 py-0.5 rounded-full bg-primary/20 text-primary text-[10px] font-display">
            {recommendations.length} active
          </span>
        </div>
        <div className="space-y-3">
          {recommendations.map(rec => (
            <RecCard key={rec.id} rec={rec} />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
