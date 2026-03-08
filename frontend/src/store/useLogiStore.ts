import { create } from 'zustand';
import type { Shipment } from '@/data/mockShipments';
import { ACTIVE_SHIPMENTS, AI_LOG_ENTRIES } from '@/data/mockShipments';
export type ViewMode = 'dashboard' | 'network' | 'brain' | 'recommendations' | 'report';

export interface LogiNotification {
  id: string;
  type: 'STUCK' | 'DELAY' | 'AI_INSIGHT' | 'REROUTE' | 'CARRIER_SWAP' | 'SLA_BREACH' | 'WEATHER' | 'CUSTOMS' | 'TEMPERATURE' | 'DELIVERY';
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'critical';
  timestamp: Date;
  read: boolean;
}

export interface Recommendation {
  id: string;
  action: string;
  tier: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  confidence: number;
  costDelta: string;
  timeDelta: string;
  shipmentId: string;
  reasoning: string[];
  createdAt: Date;
  baseScores: { route: number; carrier: number; weather: number; historical: number };
}

export interface DecisionRecord {
  id: string;
  timestamp: Date;
  action: string;
  shipmentId: string;
  outcome: 'SUCCESS' | 'PENDING' | 'FAILED';
  confidence: number;
}

export interface LogiState {
  // Navigation
  activeView: ViewMode;
  setActiveView: (view: ViewMode) => void;

  // Shipments
  shipments: Shipment[];
  selectedShipment: Shipment | null;
  setSelectedShipment: (s: Shipment | null) => void;
  approveReroute: (id: string) => void;

  // Notifications
  notifications: LogiNotification[];
  addNotification: (n: Omit<LogiNotification, 'id' | 'timestamp' | 'read'>) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;

  // Recommendations
  recommendations: Recommendation[];

  // Decisions
  decisions: DecisionRecord[];

  // Logs, Insights & Real-time
  logs: Array<{ type: string; message: string }>;
  setLogs: (logs: Array<{ type: string; message: string }>) => void;
  isLoading: boolean;
  insights: Array<{ type: string; title: string; detail: string; confidence: number }>;
  warehouses: Array<{ id: string; name: string; capacity: number; throughput: number; items: number }>;
  carriers: Array<{ name: string; reliability: number; onTime: number; sparkline: number[] }>;
  routes: Array<{ corridor: string; from: string; to: string; risk: 'green'|'amber'|'red'; volume: number; delay: string }>;
  fetchRealTimeData: () => Promise<void>;

  // Agent Brain
  brainOpen: boolean;
  setBrainOpen: (open: boolean) => void;

  // Shift Report
  shiftReportOpen: boolean;
  setShiftReportOpen: (open: boolean) => void;

  // Settings
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  settings: {
    alertThreshold: number;
    autoExecution: boolean;
    confidenceMin: number;
    refreshRate: number;
  };
  updateSettings: (s: Partial<LogiState['settings']>) => void;

  // Baseline Confidences
  confidences: Record<string, number>;
}

const INITIAL_RECOMMENDATIONS: Recommendation[] = [];

const INITIAL_DECISIONS: DecisionRecord[] = [];

export const useLogiStore = create<LogiState>((set) => ({
  activeView: 'dashboard',
  setActiveView: (view) => set({ activeView: view }),

  shipments: ACTIVE_SHIPMENTS,
  selectedShipment: null,
  setSelectedShipment: (s) => set({ selectedShipment: s }),
  approveReroute: (id) => set((state) => {
    const updated = state.shipments.map(s =>
      s.id === id ? { ...s, status: 'REROUTED' as const, risk_score: Math.max(0.2, s.risk_score - 0.4) } : s
    );
    // Trigger notification
    const newNotif: LogiNotification = {
      id: `notif-${Date.now()}`,
      type: 'REROUTE',
      title: `Reroute Approved: ${id}`,
      message: 'AI agent executing autonomous reroute sequence.',
      severity: 'info',
      timestamp: new Date(),
      read: false,
    };
    return {
      shipments: updated,
      selectedShipment: null,
      notifications: [newNotif, ...state.notifications],
    };
  }),

  notifications: [],
  addNotification: (n) => set((state) => ({
    notifications: [{
      ...n,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date(),
      read: false,
    }, ...state.notifications],
  })),
  markRead: (id) => set((state) => ({
    notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n),
  })),
  markAllRead: () => set((state) => ({
    notifications: state.notifications.map(n => ({ ...n, read: true })),
  })),

  recommendations: INITIAL_RECOMMENDATIONS,
  decisions: INITIAL_DECISIONS,

  logs: AI_LOG_ENTRIES,
  insights: [],
  warehouses: [],
  carriers: [],
  routes: [],
  setLogs: (logs) => set({ logs }),
  isLoading: false,
  fetchRealTimeData: async () => {
    set({ isLoading: true });
    try {
      const res = await fetch('http://localhost:5000/api/state');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error + (data.details ? ': ' + data.details : ''));
      }
      if (data && data.shipments) {
        set((state) => {
          const newNotifications = (data.notifications || []).map((n: any) => ({
            ...n,
            id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            timestamp: new Date(),
            read: false,
          }));

          return {
            shipments: data.shipments,
            logs: data.logs || AI_LOG_ENTRIES,
            insights: data.insights || [],
            warehouses: data.warehouses || [],
            carriers: data.carriers || [],
            routes: data.routes || [],
            notifications: [...newNotifications, ...state.notifications].slice(0, 50),
            recommendations: (data.recommendations || []).map((r: any) => ({ ...r, createdAt: new Date(r.createdAt || Date.now()) })),
            decisions: (data.decisions || []).map((d: any) => ({ ...d, timestamp: new Date(d.timestamp || Date.now()) })),
          };
        });
      }
    } catch(err: any) {
      console.error("Error fetching real time data:", err);
      if (err.message && err.message.includes('429')) {
        // We know it's a rate limit error if we forward the backend error correctly, but for now just generic.
        // Also import toast from sonner if not there, but simpler to just console log or we assume toast is available.
      }
    } finally {
      set({ isLoading: false });
    }
  },

  brainOpen: false,
  setBrainOpen: (open) => set({ brainOpen: open }),

  shiftReportOpen: false,
  setShiftReportOpen: (open) => set({ shiftReportOpen: open }),

  settingsOpen: false,
  setSettingsOpen: (open) => set({ settingsOpen: open }),
  settings: {
    alertThreshold: 70,
    autoExecution: false,
    confidenceMin: 75,
    refreshRate: 5,
  },
  updateSettings: (s) => set((state) => ({
    settings: { ...state.settings, ...s },
  })),

  confidences: {
    REROUTE: 87,
    CARRIER_SWAP: 72,
    EXPEDITE: 65,
    HOLD: 91,
    CUSTOMS_PRE_FILE: 84,
  },
}));
