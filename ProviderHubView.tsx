import React, { useState } from 'react';
import {
  Globe,
  Zap,
  Check,
  Search,
  Cpu,
  Layers,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { PROVIDERS_LIST } from '../data/providers';
import { ProviderItem, SystemSettings } from '../types';

interface ProviderHubViewProps {
  currentSettings: SystemSettings;
  onSelectProvider: (providerName: string, defaultModel?: string) => void;
}

export const ProviderHubView: React.FC<ProviderHubViewProps> = ({
  currentSettings,
  onSelectProvider,
}) => {
  const [filterType, setFilterType] = useState<'ALL' | 'API' | 'Web'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProviders = PROVIDERS_LIST.filter((p) => {
    const matchesType = filterType === 'ALL' || p.type === filterType;
    const matchesQuery =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.defaultModel.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesQuery;
  });

  return (
    <div className="flex-1 p-4 lg:p-6 overflow-y-auto max-w-7xl mx-auto w-full space-y-6">
      {/* Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0c0c1e] p-4 rounded-lg border border-slate-800 shadow-md">
        <div>
          <h2 className="text-base font-mono font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-cyan-300 to-blue-400 uppercase tracking-wider flex items-center gap-2">
            <Globe className="w-5 h-5 text-purple-400" />
            30-Provider Web & API Matrix Hub
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Wähle aus 30 Cloud- & Web-KI Providern. Aktiver Provider:{' '}
            <span className="text-cyan-300 font-bold">{currentSettings.provider_name}</span>
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-500" />
            <input
              type="text"
              placeholder="Provider suchen..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#05050f] border border-slate-700/80 rounded-md pl-8 pr-3 py-1.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500 w-40 sm:w-48"
            />
          </div>

          <div className="flex bg-[#05050f] border border-slate-800 rounded-md p-0.5 text-xs font-mono">
            <button
              onClick={() => setFilterType('ALL')}
              className={`px-3 py-1 rounded cursor-pointer transition-colors ${
                filterType === 'ALL'
                  ? 'bg-purple-600 text-white font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Alle (30)
            </button>
            <button
              onClick={() => setFilterType('API')}
              className={`px-3 py-1 rounded cursor-pointer transition-colors ${
                filterType === 'API'
                  ? 'bg-purple-600 text-white font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              API (19)
            </button>
            <button
              onClick={() => setFilterType('Web')}
              className={`px-3 py-1 rounded cursor-pointer transition-colors ${
                filterType === 'Web'
                  ? 'bg-purple-600 text-white font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Web (11)
            </button>
          </div>
        </div>
      </div>

      {/* Grid of 30 providers */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3" id="matrixGrid">
        {filteredProviders.map((provider, i) => {
          const isSelected =
            currentSettings.provider_name.toLowerCase() === provider.name.toLowerCase() ||
            (currentSettings.provider_name.includes('Groq') && provider.id === 'groq') ||
            (currentSettings.provider_name.includes('Gemini') && provider.id === 'gemini') ||
            (currentSettings.provider_name.includes('OpenAI') && provider.id === 'openai');

          return (
            <div
              key={provider.id}
              id={`m-${i}`}
              onClick={() => onSelectProvider(provider.name, provider.defaultModel)}
              className={`rounded-lg p-3.5 border transition-all duration-200 cursor-pointer flex flex-col justify-between relative text-center group ${
                isSelected
                  ? 'bg-[#1b0d26] border-purple-500 shadow-lg shadow-purple-500/20 scale-[1.02]'
                  : 'bg-[#090914] border-slate-800/80 hover:border-slate-700 hover:bg-[#0c0c1b]'
              }`}
            >
              {isSelected && (
                <div className="absolute top-2 right-2 flex items-center justify-center w-4 h-4 rounded-full bg-purple-500 text-white text-[10px]">
                  <Check className="w-3 h-3 stroke-[3]" />
                </div>
              )}

              <div>
                <span className="text-2xl mb-2 block group-hover:scale-110 transition-transform">
                  {provider.icon}
                </span>
                <h3 className="font-mono font-bold text-xs text-white group-hover:text-cyan-300 transition-colors">
                  {provider.name}
                </h3>
                <span
                  className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded mt-1.5 inline-block ${
                    provider.type === 'API'
                      ? 'bg-blue-950/80 text-cyan-300 border border-blue-800/50'
                      : 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/50'
                  }`}
                >
                  {provider.type} Provider
                </span>
                <p className="text-[10px] text-slate-400 font-mono mt-2 line-clamp-2 leading-tight">
                  {provider.description}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[9px] font-mono text-slate-500">
                <span className="truncate max-w-[80px]">{provider.tag}</span>
                <span className="text-emerald-400 font-medium">● Online</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
