import { motion } from 'framer-motion';
import { LayoutDashboard, Network, Brain, Lightbulb, FileText } from 'lucide-react';
import { useLogiStore, type ViewMode } from '@/store/useLogiStore';

const NAV_ITEMS: { id: ViewMode | 'brain' | 'report'; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'network', label: 'Network Intel', icon: Network },
  { id: 'brain', label: 'Agent Brain', icon: Brain },
  { id: 'recommendations', label: 'AI Recs', icon: Lightbulb },
  { id: 'report', label: 'Shift Report', icon: FileText },
];

export default function NavBar() {
  const { activeView, setActiveView, setBrainOpen, setShiftReportOpen } = useLogiStore();

  const handleClick = (id: string) => {
    if (id === 'brain') {
      setBrainOpen(true);
    } else if (id === 'report') {
      setShiftReportOpen(true);
    } else {
      setActiveView(id as ViewMode);
    }
  };

  return (
    <nav className="fixed left-3 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-1.5">
      {NAV_ITEMS.map((item) => {
        const active = activeView === item.id;
        return (
          <motion.button
            key={item.id}
            onClick={() => handleClick(item.id)}
            whileHover={{ scale: 1.1, x: 4 }}
            whileTap={{ scale: 0.95 }}
            className={`group relative flex items-center gap-2 p-2.5 rounded-lg transition-all duration-200 ${
              active
                ? 'glass-panel neon-border text-primary'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary/40'
            }`}
          >
            <item.icon className="w-4.5 h-4.5" />
            <span className="absolute left-full ml-2 px-2 py-1 rounded text-[10px] font-display tracking-widest uppercase whitespace-nowrap glass-panel opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              {item.label}
            </span>
            {active && (
              <motion.div
                layoutId="nav-indicator"
                className="absolute -left-1 top-1/2 -translate-y-1/2 w-0.5 h-4 rounded-full bg-primary"
                style={{ boxShadow: '0 0 8px hsl(187 92% 53% / 0.6)' }}
              />
            )}
          </motion.button>
        );
      })}
    </nav>
  );
}
