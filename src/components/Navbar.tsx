import React from 'react';
import { 
  LayoutDashboard, Cpu, Zap, Activity, 
  BookOpen, Layers, FolderOpen, BookMarked, 
  Settings 
} from 'lucide-react';

export type NavTab = 
  | 'dashboard'
  | 'simulator'
  | 'combinational'
  | 'sequential'
  | 'tutorials'
  | 'ic-library'
  | 'saved-circuits'
  | 'study-materials'
  | 'settings';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onSelectTab }) => {
  const navItems: { id: NavTab; label: string; icon: React.ReactNode; isPriority?: boolean }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'simulator', label: 'Trainer Kit', icon: <Cpu className="w-4 h-4" />, isPriority: true },
    { id: 'combinational', label: 'Combinational', icon: <Zap className="w-4 h-4" /> },
    { id: 'sequential', label: 'Sequential', icon: <Activity className="w-4 h-4" /> },
    { id: 'tutorials', label: 'Tutorials', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'ic-library', label: 'IC Library', icon: <Layers className="w-4 h-4" /> },
    { id: 'saved-circuits', label: 'Saved Circuits', icon: <FolderOpen className="w-4 h-4" /> },
    { id: 'study-materials', label: 'Study Materials', icon: <BookMarked className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">
        {/* Brand Logo */}
        <div 
          onClick={() => onSelectTab('dashboard')} 
          className="flex items-center space-x-2.5 cursor-pointer select-none"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/20 border border-blue-400/40">
            <Cpu className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-display text-base font-black tracking-wider text-white">
              LOGIC<span className="text-blue-500">BENCH</span>
            </span>
            <span className="hidden sm:inline-block ml-2 text-[9px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700">
              v1.0 LAB KIT
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center space-x-1 overflow-x-auto py-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`
                  flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all whitespace-nowrap cursor-pointer
                  ${item.isPriority && !isActive ? 'bg-blue-950/50 text-blue-300 border border-blue-800/80 hover:bg-blue-900/60' : ''}
                  ${isActive 
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold' 
                    : !item.isPriority ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-900' : ''}
                `}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.isPriority && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
