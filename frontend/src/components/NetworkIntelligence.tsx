import { useState } from 'react';
import { motion } from 'framer-motion';
import { Warehouse, Truck, Route, TrendingUp, TrendingDown } from 'lucide-react';
import { useLogiStore } from '@/store/useLogiStore';



function getThroughputColor(val: number) {
  if (val < 40) return 'bg-destructive';
  if (val < 70) return 'bg-yellow-500';
  return 'bg-primary';
}

function getRiskBadge(risk: 'green' | 'amber' | 'red') {
  const styles = {
    green: 'bg-green-500/20 text-green-400 border-green-500/30',
    amber: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    red: 'bg-destructive/20 text-destructive border-destructive/30',
  };
  return styles[risk];
}

function CircularGauge({ value, size = 64 }: { value: number; size?: number }) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  const color = value < 40 ? 'hsl(0 84% 60%)' : value < 70 ? 'hsl(45 93% 47%)' : 'hsl(187 92% 53%)';

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="hsl(215 40% 12%)" strokeWidth="3" />
      <motion.circle
        cx={size / 2} cy={size / 2} r={radius} fill="none"
        stroke={color} strokeWidth="3" strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
      />
    </svg>
  );
}

function MiniSparkline({ data }: { data: number[] }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 60, h = 20;
  const points = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`).join(' ');
  return (
    <svg width={w} height={h} className="opacity-60">
      <polyline points={points} fill="none" stroke="hsl(187 92% 53%)" strokeWidth="1.5" />
    </svg>
  );
}

export default function NetworkIntelligence() {
  const { addNotification, warehouses, carriers, routes } = useLogiStore();
  const WAREHOUSES = warehouses || [];
  const CARRIERS = carriers || [];
  const ROUTES = routes || [];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-20 overflow-y-auto pt-16 pb-24 px-16"
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <h2 className="font-display text-lg tracking-[0.2em] neon-text uppercase">Network Intelligence</h2>

        {/* Warehouse Grid */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Warehouse className="w-4 h-4 text-primary" />
            <span className="font-display text-[10px] tracking-widest text-muted-foreground uppercase">Warehouse Grid</span>
          </div>
          <div className="grid grid-cols-5 gap-3">
            {WAREHOUSES.map((wh, i) => (
              <motion.div
                key={wh.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ scale: 1.03, y: -2 }}
                className="glass-panel rounded-lg p-4 cursor-pointer"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-display text-[10px] tracking-widest text-primary">{wh.id}</span>
                  <span className="text-[10px] text-muted-foreground">{wh.items} items</span>
                </div>
                <p className="text-xs text-foreground mb-3">{wh.name}</p>

                <div className="space-y-2">
                  <div>
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-muted-foreground">Capacity</span>
                      <span className="text-foreground">{wh.capacity}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${wh.capacity}%` }}
                        transition={{ duration: 0.8, delay: i * 0.08 }}
                        className="h-full rounded-full bg-primary"
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-muted-foreground">Throughput</span>
                      <span className="text-foreground">{wh.throughput}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${wh.throughput}%` }}
                        transition={{ duration: 0.8, delay: i * 0.08 + 0.1 }}
                        className={`h-full rounded-full ${getThroughputColor(wh.throughput)}`}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Carrier Scorecards */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Truck className="w-4 h-4 text-primary" />
            <span className="font-display text-[10px] tracking-widest text-muted-foreground uppercase">Carrier Scorecards</span>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {CARRIERS.map((c, i) => (
              <motion.div
                key={c.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 + 0.3 }}
                whileHover={{ scale: 1.03 }}
                className="glass-panel rounded-lg p-4 cursor-pointer"
              >
                <p className="text-xs text-foreground mb-3 truncate">{c.name}</p>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <CircularGauge value={c.reliability} />
                    <span className="absolute inset-0 flex items-center justify-center font-display text-[11px] text-foreground">
                      {c.reliability}%
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="text-[10px] text-muted-foreground mb-1">On-Time: {c.onTime}%</div>
                    <MiniSparkline data={c.sparkline} />
                    <div className="flex items-center gap-1 mt-1">
                      {c.sparkline[c.sparkline.length - 1] >= c.sparkline[c.sparkline.length - 2] ? (
                        <TrendingUp className="w-3 h-3 text-green-400" />
                      ) : (
                        <TrendingDown className="w-3 h-3 text-destructive" />
                      )}
                      <span className="text-[10px] text-muted-foreground">trend</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Route Risk Table */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Route className="w-4 h-4 text-primary" />
            <span className="font-display text-[10px] tracking-widest text-muted-foreground uppercase">Route Risk Table</span>
          </div>
          <div className="glass-panel rounded-lg overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-3 font-display text-[10px] tracking-widest text-muted-foreground uppercase">Corridor</th>
                  <th className="text-left p-3 font-display text-[10px] tracking-widest text-muted-foreground uppercase">Route</th>
                  <th className="text-center p-3 font-display text-[10px] tracking-widest text-muted-foreground uppercase">Risk</th>
                  <th className="text-right p-3 font-display text-[10px] tracking-widest text-muted-foreground uppercase">Volume</th>
                  <th className="text-right p-3 font-display text-[10px] tracking-widest text-muted-foreground uppercase">Avg Delay</th>
                </tr>
              </thead>
              <tbody>
                {ROUTES.map((r, i) => (
                  <motion.tr
                    key={r.corridor}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.06 + 0.5 }}
                    className="border-b border-border/50 hover:bg-secondary/30 transition-colors cursor-pointer"
                  >
                    <td className="p-3 font-mono text-foreground">{r.corridor}</td>
                    <td className="p-3 text-muted-foreground">{r.from} → {r.to}</td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full border text-[10px] font-display tracking-wider uppercase ${getRiskBadge(r.risk)}`}>
                        {r.risk}
                      </span>
                    </td>
                    <td className="p-3 text-right font-mono text-foreground">{r.volume}</td>
                    <td className="p-3 text-right font-mono text-foreground">{r.delay}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
