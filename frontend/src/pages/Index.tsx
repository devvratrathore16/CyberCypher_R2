import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import TacticalMap from '@/components/TacticalMap';
import HUDHeader from '@/components/HUDHeader';
import StatsRow from '@/components/StatsRow';
import ReasoningTerminal from '@/components/ReasoningTerminal';
import InterventionPanel from '@/components/InterventionPanel';
import FloatingOrb from '@/components/FloatingOrb';
import NavBar from '@/components/NavBar';
import NetworkIntelligence from '@/components/NetworkIntelligence';
import RecommendationsPanel from '@/components/RecommendationsPanel';
import AgentBrain from '@/components/AgentBrain';
import ShiftReport from '@/components/ShiftReport';
import SettingsPanel from '@/components/SettingsPanel';
import { NotificationDrawer, useNotificationSimulator } from '@/components/NotificationEngine';
import { useLogiStore } from '@/store/useLogiStore';
import { toast } from 'sonner';
import type { Shipment } from '@/data/mockShipments';

const Index = () => {
  const { activeView, shipments, selectedShipment, setSelectedShipment, approveReroute, fetchRealTimeData } = useLogiStore();
  const [notifDrawerOpen, setNotifDrawerOpen] = useState(false);

  useNotificationSimulator();

  useEffect(() => {
    fetchRealTimeData();
    const interval = setInterval(fetchRealTimeData, 300000); // Refresh every 5m
    return () => clearInterval(interval);
  }, [fetchRealTimeData]);

  const handleShipmentClick = useCallback((shipment: Shipment) => {
    setSelectedShipment(shipment);
  }, [setSelectedShipment]);

  const handleApprove = useCallback((id: string) => {
    approveReroute(id);
    toast.success(`Reroute approved for ${id}`, {
      description: 'AI agent executing autonomous reroute sequence.',
    });
  }, [approveReroute]);

  return (
    <div className="h-screen w-screen overflow-hidden relative">
      {/* 3D Background */}
      <TacticalMap shipments={shipments} onShipmentClick={handleShipmentClick} />

      {/* Nav Bar */}
      <NavBar />

      {/* HUD Overlay */}
      <div className="relative z-10 h-full flex flex-col pointer-events-none">
        {/* Header */}
        <div className="pointer-events-auto">
          <HUDHeader
            onNotifClick={() => setNotifDrawerOpen(true)}
          />
        </div>

        {/* Module Views */}
        <AnimatePresence mode="wait">
          {activeView === 'dashboard' && (
            <div key="dashboard" className="flex-1 flex mt-3 px-14 gap-3 min-h-0">
              <div className="w-80 pointer-events-auto">
                <ReasoningTerminal />
              </div>
              <div className="flex-1 relative pointer-events-none">
                <FloatingOrb />
              </div>
              <div className="pointer-events-auto">
                <InterventionPanel
                  shipment={selectedShipment}
                  onClose={() => setSelectedShipment(null)}
                  onApprove={handleApprove}
                />
              </div>
            </div>
          )}
          {activeView === 'network' && (
            <div key="network" className="flex-1 pointer-events-auto">
              <NetworkIntelligence />
            </div>
          )}
          {activeView === 'recommendations' && (
            <div key="recommendations" className="flex-1 pointer-events-auto">
              <RecommendationsPanel />
            </div>
          )}
        </AnimatePresence>

        {/* Bottom: Stats Row */}
        <div className="pointer-events-auto pb-4 pt-3">
          <StatsRow shipments={shipments} />
        </div>
      </div>

      {/* Global Overlays */}
      <AgentBrain />
      <ShiftReport />
      <SettingsPanel />
      <NotificationDrawer open={notifDrawerOpen} onClose={() => setNotifDrawerOpen(false)} />
    </div>
  );
};

export default Index;
