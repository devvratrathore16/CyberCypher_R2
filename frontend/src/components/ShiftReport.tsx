import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, X, Download, Copy, CheckCircle, Loader2, Award, TrendingUp, Shield, Zap } from 'lucide-react';
import { useLogiStore } from '@/store/useLogiStore';
import { toast } from 'sonner';

export default function ShiftReport() {
  const { shiftReportOpen, setShiftReportOpen, shipments, notifications, decisions } = useLogiStore();
  const [compiling, setCompiling] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (shiftReportOpen) {
      setCompiling(true);
      setReady(false);
      const timer = setTimeout(() => {
        setCompiling(false);
        setReady(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [shiftReportOpen]);

  const slaSaves = shipments.filter(s => s.status === 'REROUTED').length + 3;
  const aiPerformance = 94.7;
  const totalDecisions = decisions.length + 12;
  const successRate = Math.round((decisions.filter(d => d.outcome === 'SUCCESS').length / Math.max(1, decisions.length)) * 100);
  const shiftScore = Math.round((slaSaves * 5 + aiPerformance + successRate) / 3);

  const handleCopy = () => {
    const text = `SHIFT REPORT — Smart Logi\nManager: Aditya\nSLA Saves: ${slaSaves}\nAI Decisions: ${totalDecisions}\nSuccess Rate: ${successRate}%\nShift Score: ${shiftScore}/100`;
    navigator.clipboard.writeText(text);
    toast.success('Report copied to clipboard');
  };

  const handleDownload = () => {
    toast.success('PDF download started', { description: 'Report generating...' });
  };

  return (
    <AnimatePresence>
      {shiftReportOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-background/70 backdrop-blur-md"
            onClick={() => setShiftReportOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', damping: 20, stiffness: 200 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-8"
          >
            <div className="glass-panel neon-border rounded-xl w-full max-w-lg overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  <span className="font-display text-[10px] tracking-widest text-primary uppercase">Shift Report</span>
                </div>
                <button onClick={() => setShiftReportOpen(false)} className="text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5">
                <AnimatePresence mode="wait">
                  {compiling ? (
                    <motion.div
                      key="compiling"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center justify-center py-16 space-y-4"
                    >
                      <Loader2 className="w-8 h-8 text-primary animate-spin" />
                      <span className="font-display text-xs tracking-widest text-primary uppercase">Compiling Report...</span>
                      <div className="w-48 h-1 rounded-full bg-secondary overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: '100%' }}
                          transition={{ duration: 2, ease: 'easeInOut' }}
                          className="h-full bg-primary rounded-full"
                        />
                      </div>
                    </motion.div>
                  ) : ready ? (
                    <motion.div
                      key="report"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-5"
                    >
                      {/* Manager */}
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground">Shift Manager</p>
                        <p className="font-display text-lg text-foreground">Aditya</p>
                        <p className="text-[10px] text-muted-foreground">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                      </div>

                      {/* Stats Grid */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="glass-panel rounded-lg p-3 text-center">
                          <Shield className="w-5 h-5 text-primary mx-auto mb-1" />
                          <p className="font-display text-xl text-foreground">{slaSaves}</p>
                          <p className="text-[10px] text-muted-foreground">SLA Saves</p>
                        </div>
                        <div className="glass-panel rounded-lg p-3 text-center">
                          <Zap className="w-5 h-5 text-primary mx-auto mb-1" />
                          <p className="font-display text-xl text-foreground">{totalDecisions}</p>
                          <p className="text-[10px] text-muted-foreground">AI Decisions</p>
                        </div>
                        <div className="glass-panel rounded-lg p-3 text-center">
                          <TrendingUp className="w-5 h-5 text-green-400 mx-auto mb-1" />
                          <p className="font-display text-xl text-foreground">{aiPerformance}%</p>
                          <p className="text-[10px] text-muted-foreground">AI Performance</p>
                        </div>
                        <div className="glass-panel rounded-lg p-3 text-center">
                          <CheckCircle className="w-5 h-5 text-green-400 mx-auto mb-1" />
                          <p className="font-display text-xl text-foreground">{successRate}%</p>
                          <p className="text-[10px] text-muted-foreground">Success Rate</p>
                        </div>
                      </div>

                      {/* Shift Score */}
                      <div className="text-center py-3">
                        <Award className="w-8 h-8 text-primary mx-auto mb-2" />
                        <p className="text-[10px] font-display tracking-widest text-muted-foreground uppercase mb-1">Shift Score</p>
                        <motion.p
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: 'spring', damping: 10 }}
                          className="font-display text-4xl neon-text"
                        >
                          {shiftScore}<span className="text-lg text-muted-foreground">/100</span>
                        </motion.p>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-3">
                        <button
                          onClick={handleDownload}
                          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md font-display text-[10px] tracking-widest uppercase bg-primary text-primary-foreground hover:shadow-[0_0_20px_hsl(187_92%_53%_/_0.3)] transition-all"
                        >
                          <Download className="w-3.5 h-3.5" /> Download PDF
                        </button>
                        <button
                          onClick={handleCopy}
                          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-md font-display text-[10px] tracking-widest uppercase border border-primary/40 text-primary hover:bg-primary/10 transition-all"
                        >
                          <Copy className="w-3.5 h-3.5" /> Copy
                        </button>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
