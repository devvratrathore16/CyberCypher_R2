import { useState } from 'react';
import { motion } from 'framer-motion';
import { Ship, AlertTriangle, Zap, TrendingUp } from 'lucide-react';
import type { Shipment } from '@/data/mockShipments';

interface StatsRowProps {
  shipments: Shipment[];
}

export default function StatsRow({ shipments }: StatsRowProps) {
  const totalShipments = shipments.length;
  const highRisk = shipments.filter(s => s.risk_score > 0.7).length;
  const interventions = shipments.filter(s => s.ai_recommendation).length;
  const learningRate = 94.7;

  const stats = [
    { label: 'OBSERVE', value: totalShipments, sub: 'Total Shipments', icon: Ship, color: 'text-primary' },
    { label: 'RISK ALERTS', value: highRisk, sub: 'ML Flagged', icon: AlertTriangle, color: 'text-destructive' },
    { label: 'INTERVENTIONS', value: interventions, sub: 'Autonomous Acts', icon: Zap, color: 'text-primary' },
    { label: 'LEARN', value: `${learningRate}%`, sub: 'Success Rate', icon: TrendingUp, color: 'text-green-400' },
  ];

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <div className="grid grid-cols-4 gap-3 px-4">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          onMouseEnter={() => setHoveredIndex(i)}
          onMouseLeave={() => setHoveredIndex(null)}
          whileHover={{ scale: 1.05, y: -4 }}
          className="stat-card cursor-pointer select-none transition-all duration-200"
          style={{
            boxShadow: hoveredIndex === i
              ? i === 1
                ? '0 0 25px hsl(0 84% 60% / 0.3), 0 8px 32px hsl(0 0% 0% / 0.4)'
                : i === 3
                  ? '0 0 25px hsl(142 71% 45% / 0.3), 0 8px 32px hsl(0 0% 0% / 0.4)'
                  : '0 0 25px hsl(187 92% 53% / 0.3), 0 8px 32px hsl(0 0% 0% / 0.4)'
              : undefined,
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <span className="font-display text-[10px] tracking-widest text-muted-foreground uppercase">{stat.label}</span>
            <motion.div
              animate={hoveredIndex === i ? { rotate: 360 } : { rotate: 0 }}
              transition={{ duration: 0.5 }}
            >
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </motion.div>
          </div>
          <motion.div
            className={`font-display text-2xl font-bold ${stat.color}`}
            animate={hoveredIndex === i ? { scale: 1.1 } : { scale: 1 }}
          >
            {stat.value}
          </motion.div>
          <div className="text-[11px] text-muted-foreground mt-1">{stat.sub}</div>
        </motion.div>
      ))}
    </div>
  );
}
