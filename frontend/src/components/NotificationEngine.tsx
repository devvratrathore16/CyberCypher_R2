import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, Check, AlertTriangle, Truck, Brain, Thermometer, CloudRain, FileCheck, Package, Zap, Clock, Shield } from 'lucide-react';
import { useLogiStore, type LogiNotification } from '@/store/useLogiStore';

const NOTIF_ICONS: Record<string, typeof Bell> = {
  STUCK: Clock, DELAY: AlertTriangle, AI_INSIGHT: Brain, REROUTE: Zap,
  CARRIER_SWAP: Truck, SLA_BREACH: Shield, WEATHER: CloudRain,
  CUSTOMS: FileCheck, TEMPERATURE: Thermometer, DELIVERY: Package,
};

const SEVERITY_STYLES = {
  info: 'border-primary/30 bg-primary/5',
  warning: 'border-yellow-500/30 bg-yellow-500/5',
  critical: 'border-destructive/30 bg-destructive/5',
};

export function NotificationBell() {
  const { notifications } = useLogiStore();
  const unread = notifications.filter(n => !n.read).length;

  return (
    <div className="relative">
      <Bell className="w-4 h-4 text-muted-foreground" />
      {unread > 0 && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-destructive text-destructive-foreground text-[8px] font-bold flex items-center justify-center animate-pulse-glow"
        >
          {unread > 9 ? '9+' : unread}
        </motion.span>
      )}
    </div>
  );
}

export function NotificationDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { notifications, markRead, markAllRead } = useLogiStore();

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-96 glass-panel border-l border-border flex flex-col"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <span className="font-display text-[10px] tracking-widest text-primary uppercase">Notifications</span>
              <div className="flex items-center gap-2">
                <button onClick={markAllRead} className="text-[10px] text-primary hover:text-foreground transition-colors">
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
              {notifications.length === 0 && (
                <p className="text-center text-muted-foreground text-xs py-8">No notifications yet</p>
              )}
              {notifications.map((n) => {
                const Icon = NOTIF_ICONS[n.type] || Bell;
                return (
                  <motion.div
                    key={n.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    onClick={() => markRead(n.id)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all hover:bg-secondary/30 ${
                      SEVERITY_STYLES[n.severity]
                    } ${!n.read ? 'opacity-100' : 'opacity-50'}`}
                  >
                    <div className="flex items-start gap-2">
                      <Icon className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                        n.severity === 'critical' ? 'text-destructive' : n.severity === 'warning' ? 'text-yellow-400' : 'text-primary'
                      }`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-medium text-foreground">{n.title}</span>
                          {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />}
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{n.message}</p>
                        <span className="text-[9px] text-muted-foreground mt-1 block">
                          {n.timestamp.toLocaleTimeString('en-US', { hour12: false })}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function useNotificationSimulator() {
  // Empty so we don't break the import in Index.tsx
  // Real notifications should come from real-time events, which can be hooked into fetchRealTimeData.
}
