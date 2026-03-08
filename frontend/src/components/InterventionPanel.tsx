import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertTriangle, CheckCircle, RotateCcw, Gauge } from 'lucide-react';
import type { Shipment } from '@/data/mockShipments';

interface InterventionPanelProps {
  shipment: Shipment | null;
  onClose: () => void;
  onApprove: (id: string) => void;
}

export default function InterventionPanel({ shipment, onClose, onApprove }: InterventionPanelProps) {
  return (
    <AnimatePresence>
      {shipment && (
        <motion.div
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="glass-panel rounded-lg w-80 flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border">
            <span className="font-display text-[10px] tracking-widest text-primary uppercase">Intervention Detail</span>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-4 overflow-y-auto flex-1">
            {/* Shipment Info */}
            <div>
              <h3 className="font-display text-sm text-foreground">{shipment.label}</h3>
              <p className="text-[11px] text-muted-foreground font-mono mt-1">{shipment.id}</p>
              <div className="flex gap-4 mt-2 text-[11px] font-mono">
                <span className="text-muted-foreground">From: <span className="text-foreground">{shipment.origin}</span></span>
                <span className="text-muted-foreground">To: <span className="text-foreground">{shipment.destination}</span></span>
              </div>
            </div>

            {/* Risk Gauge */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Gauge className="w-4 h-4 text-muted-foreground" />
                <span className="text-[10px] font-display tracking-widest text-muted-foreground uppercase">Risk Score</span>
              </div>
              <div className="relative h-3 rounded-full bg-secondary overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${shipment.risk_score * 100}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className={`h-full rounded-full ${shipment.risk_score > 0.7 ? 'bg-destructive' : 'bg-primary'}`}
                  style={{
                    boxShadow: shipment.risk_score > 0.7
                      ? '0 0 12px hsl(0 84% 60% / 0.6)'
                      : '0 0 12px hsl(187 92% 53% / 0.6)',
                  }}
                />
              </div>
              <div className={`text-right text-xs font-display mt-1 ${shipment.risk_score > 0.7 ? 'neon-red-text' : 'neon-text'}`}>
                {Math.round(shipment.risk_score * 100)}%
              </div>
            </div>

            {/* Status */}
            <div className="flex items-center gap-2">
              {shipment.risk_score > 0.7 ? (
                <AlertTriangle className="w-4 h-4 text-destructive" />
              ) : (
                <CheckCircle className="w-4 h-4 text-green-400" />
              )}
              <span className="text-xs font-mono text-foreground">{shipment.status.replace(/_/g, ' ')}</span>
            </div>

            {/* Cargo & ETA */}
            <div className="space-y-1.5 text-[11px] font-mono">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cargo</span>
                <span className="text-foreground">{shipment.cargo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">ETA</span>
                <span className="text-foreground">{new Date(shipment.eta).toLocaleString()}</span>
              </div>
            </div>

            {/* AI Recommendation */}
            {shipment.ai_recommendation && (
              <div className="rounded-md bg-secondary/50 border border-primary/20 p-3">
                <div className="flex items-center gap-2 mb-1.5">
                  <RotateCcw className="w-3.5 h-3.5 text-primary" />
                  <span className="text-[10px] font-display tracking-widest text-primary uppercase">AI Recommendation</span>
                </div>
                <p className="text-[11px] font-mono text-foreground/80">{shipment.ai_recommendation}</p>
              </div>
            )}

            {/* Human-in-the-loop */}
            {shipment.status === 'PENDING_HUMAN_APPROVAL' && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onApprove(shipment.id)}
                className="w-full py-2.5 rounded-md font-display text-xs tracking-widest uppercase bg-primary text-primary-foreground neon-border transition-all hover:shadow-[0_0_30px_hsl(187_92%_53%_/_0.3)]"
              >
                ⚡ Approve Reroute
              </motion.button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
