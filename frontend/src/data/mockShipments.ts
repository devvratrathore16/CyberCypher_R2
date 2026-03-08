export interface Shipment {
  id: string;
  label: string;
  origin: string;
  destination: string;
  position: [number, number, number];
  targetPosition: [number, number, number];
  risk_score: number;
  status: 'IN_TRANSIT' | 'DELAYED' | 'PENDING_HUMAN_APPROVAL' | 'REROUTED' | 'DELIVERED';
  eta: string;
  cargo: string;
  ai_recommendation?: string;
}

export const ACTIVE_SHIPMENTS: Shipment[] = [];

export const AI_LOG_ENTRIES = [];
