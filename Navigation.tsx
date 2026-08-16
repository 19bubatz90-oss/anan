import React from 'react';
import { Sliders, Cpu, Server, Globe, Settings, Terminal, Shield } from 'lucide-react';

export type TabKey = 'dashboard' | 'agents' | 'cloud' | 'matrix' | 'config';

interface NavigationProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  activeAgentsCount: number;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onSelectTab,
  activeAgentsCount,
}) => {
  const tabs: { key: TabKey; label: string; icon: React.ReactNode; badge?: string | number }[] = [
    {
      key: 'dashboard',
      label: 'Mission Control',
      icon: <Sliders className="w-4 h-4" />,
    },
    {
      key: 'agents',
      label: 'Agent Matrix',
      icon: <Cpu className="w-4 h-4" />,
      badge: activeAgentsCount > 0 ? `${activeAgentsCount} Active` : '10 Agents',
    },
    {
      key: 'cloud',
      label: 'Cloud & Hardware',
      icon: <Server className="w-4 h-4" />,
      badge: 'v40 Vision',
    },
    {
      key: 'matrix',
      label: '30-Provider Hub',
      icon: <Globe className="w-4 h-4" />,
      badge: '30 AI',
    },
    {
      key: 'config',
      label: 'Config & Safety',
      icon: <Settings className="w-4 h-4" />,
      badge: 'AST Guard',
    },
  ];

  return (
    <nav className="flex items-center px-4 bg-[#070712] border-b border-slate-800/80 overflow-x-auto no-scrollbar">
      <div className="flex gap-1 py-1 min-w-max">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => onSelectTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-md text-xs font-mono font-medium transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-blue-600/20 text-cyan-300 border-b-2 border-cyan-400 shadow-inner'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border-b-2 border-transparent'
              }`}
            >
              <span className={isActive ? 'text-cyan-400' : 'text-slate-500'}>{tab.icon}</span>
              <span>{tab.label}</span>
              {tab.badge && (
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                    isActive
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
