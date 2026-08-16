import React, { useState } from 'react';
import {
  Brain,
  Shield,
  Activity,
  GitBranch,
  Search,
  Wrench,
  CloudUpload,
  RefreshCw,
  Layers,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Play,
  Info,
  Clock,
  Terminal,
} from 'lucide-react';
import { SystemState, AgentName, AgentData } from '../types';

interface AgentMatrixViewProps {
  systemState: SystemState;
  onExecute: () => void;
}

const AGENT_ICONS: Record<AgentName, React.ReactNode> = {
  Coordinator: <Brain className="w-5 h-5 text-blue-400" />,
  Planner: <Layers className="w-5 h-5 text-indigo-400" />,
  Executor: <Sparkles className="w-5 h-5 text-cyan-400" />,
  'AST Guard': <Shield className="w-5 h-5 text-emerald-400" />,
  Runtime: <Activity className="w-5 h-5 text-green-400" />,
  GitOps: <GitBranch className="w-5 h-5 text-purple-400" />,
  Inquisitor: <Search className="w-5 h-5 text-teal-400" />,
  Healer: <Wrench className="w-5 h-5 text-amber-400" />,
  Deployer: <CloudUpload className="w-5 h-5 text-rose-400" />,
  Refactorer: <RefreshCw className="w-5 h-5 text-sky-400" />,
};

export const AgentMatrixView: React.FC<AgentMatrixViewProps> = ({ systemState, onExecute }) => {
  const [selectedAgent, setSelectedAgent] = useState<AgentName | null>(null);

  const agentList: AgentName[] = [
    'Coordinator',
    'Planner',
    'Executor',
    'AST Guard',
    'Runtime',
    'GitOps',
    'Inquisitor',
    'Healer',
    'Deployer',
    'Refactorer',
  ];

  const getStatusBadge = (status: AgentData['status']) => {
    switch (status) {
      case 'RUNNING':
        return (
          <span className="px-2.5 py-1 text-[10px] font-bold font-mono uppercase rounded bg-blue-500/20 text-cyan-300 border border-blue-400/40 flex items-center gap-1.5 shadow-sm shadow-blue-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping"></span>
            RUNNING
          </span>
        );
      case 'DONE':
        return (
          <span className="px-2.5 py-1 text-[10px] font-bold font-mono uppercase rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            DONE
          </span>
        );
      case 'ERROR':
        return (
          <span className="px-2.5 py-1 text-[10px] font-bold font-mono uppercase rounded bg-red-500/20 text-red-300 border border-red-400/40 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-red-400" />
            ERROR
          </span>
        );
      case 'HEALING':
        return (
          <span className="px-2.5 py-1 text-[10px] font-bold font-mono uppercase rounded bg-amber-500/20 text-amber-300 border border-amber-400/40 flex items-center gap-1">
            <Wrench className="w-3 h-3 text-amber-400 animate-spin" />
            HEALING
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 text-[10px] font-bold font-mono uppercase rounded bg-slate-800/80 text-slate-400 border border-slate-700">
            IDLE
          </span>
        );
    }
  };

  const getCardBorder = (status: AgentData['status']) => {
    switch (status) {
      case 'RUNNING':
        return 'border-l-4 border-l-blue-400 border-blue-500/40 bg-[#0e1329] shadow-lg shadow-blue-500/10 scale-[1.01]';
      case 'DONE':
        return 'border-l-4 border-l-emerald-400 border-emerald-900/40 bg-[#0b141a]';
      case 'ERROR':
        return 'border-l-4 border-l-red-500 border-red-900/50 bg-[#190d10] shadow-lg shadow-red-500/10';
      case 'HEALING':
        return 'border-l-4 border-l-amber-400 border-amber-900/50 bg-[#18140b]';
      default:
        return 'border-l-4 border-l-slate-700 border-slate-800 bg-[#0a0a16] opacity-90';
    }
  };

  const activeModalAgentData = selectedAgent ? systemState.agents[selectedAgent] : null;

  return (
    <div className="flex-1 p-4 lg:p-6 overflow-y-auto max-w-7xl mx-auto w-full space-y-6">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0c0c1e] p-4 rounded-lg border border-slate-800 shadow-md">
        <div>
          <h2 className="text-base font-mono font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300 uppercase tracking-wider flex items-center gap-2">
            <Brain className="w-5 h-5 text-cyan-400" />
            Agenten Status Matrix (10 Autonome Agenten Live)
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Orchestrierungs-Pipeline mit integriertem AST-Sicherheitswächter und Self-Healing Mechanismus.
          </p>
        </div>

        {systemState.phase !== 'RUNNING' && (
          <button
            onClick={onExecute}
            className="flex items-center gap-2 px-4 py-2 rounded bg-cyan-500 hover:bg-cyan-400 text-black font-mono font-bold text-xs cursor-pointer shadow-md shadow-cyan-950/60 transition-all self-start sm:self-auto"
          >
            <Play className="w-3.5 h-3.5 fill-black" />
            <span>Swarm Starten</span>
          </button>
        )}
      </div>

      {/* 10 Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="agentGrid">
        {agentList.map((agentName) => {
          const agent = systemState.agents[agentName] || {
            status: 'IDLE',
            task: 'Wartet...',
            role: 'Agent',
            avatar: '🤖',
          };
          const icon = AGENT_ICONS[agentName];

          return (
            <div
              key={agentName}
              id={`card-${agentName}`}
              onClick={() => setSelectedAgent(agentName)}
              className={`rounded-lg p-4 border transition-all duration-300 cursor-pointer relative overflow-hidden group ${getCardBorder(
                agent.status
              )}`}
            >
              {/* Top Row: Icon + Name + Badge */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded bg-slate-900/90 border border-slate-800/80">
                    {icon}
                  </div>
                  <div>
                    <h3 className="font-mono font-bold text-sm text-slate-100 group-hover:text-cyan-300 transition-colors">
                      {agentName}
                    </h3>
                    <span className="text-[10px] font-mono text-slate-400 block truncate max-w-[150px]">
                      {agent.role}
                    </span>
                  </div>
                </div>

                <div id={`badge-${agentName}`}>{getStatusBadge(agent.status)}</div>
              </div>

              {/* Task Content */}
              <div className="bg-[#04040a]/80 rounded p-2.5 border border-slate-800/60 min-h-[52px] flex items-center">
                <p
                  id={`task-${agentName}`}
                  className="text-xs font-mono text-slate-300 italic line-clamp-2 leading-relaxed"
                >
                  {agent.task}
                </p>
              </div>

              {/* Card Footer */}
              <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-slate-500 pt-2 border-t border-slate-800/50">
                <span className="flex items-center gap-1 text-slate-400">
                  <Info className="w-3 h-3" /> Klicken für Details
                </span>
                <span className="text-cyan-400/80">Agent #{agentList.indexOf(agentName) + 1}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Agent Inspector Drawer/Modal */}
      {selectedAgent && activeModalAgentData && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-[#0e0e22] border border-blue-900/80 rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-lg bg-blue-950/70 border border-blue-800/60">
                  {AGENT_ICONS[selectedAgent]}
                </div>
                <div>
                  <h3 className="text-base font-mono font-bold text-white flex items-center gap-2">
                    {selectedAgent}
                    <span className="text-xs text-cyan-400 font-normal">
                      #{agentList.indexOf(selectedAgent) + 1}
                    </span>
                  </h3>
                  <p className="text-xs font-mono text-slate-400">
                    {activeModalAgentData.role}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedAgent(null)}
                className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 cursor-pointer font-mono text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="bg-[#050510] p-3 rounded-lg border border-slate-800">
                <span className="text-slate-500 uppercase tracking-wider text-[10px] block mb-1">
                  Aktueller Status & Task
                </span>
                <div className="flex items-center gap-2 mb-2">
                  {getStatusBadge(activeModalAgentData.status)}
                </div>
                <p className="text-slate-200 leading-relaxed bg-slate-900/60 p-2 rounded border border-slate-800/50">
                  {activeModalAgentData.task}
                </p>
              </div>

              {activeModalAgentData.details && (
                <div className="bg-[#050510] p-3 rounded-lg border border-slate-800">
                  <span className="text-slate-500 uppercase tracking-wider text-[10px] block mb-1">
                    Agenten Output / Spezifikation
                  </span>
                  <pre className="text-cyan-300 text-[11px] whitespace-pre-wrap bg-slate-900/90 p-2 rounded overflow-x-auto max-h-40">
                    {activeModalAgentData.details}
                  </pre>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="bg-[#050510] p-2.5 rounded border border-slate-800">
                  <span className="text-slate-500 block text-[9px] uppercase">AST Guard Schutz</span>
                  <span className="text-emerald-400 font-bold">Aktiviert</span>
                </div>
                <div className="bg-[#050510] p-2.5 rounded border border-slate-800">
                  <span className="text-slate-500 block text-[9px] uppercase">Reaktionszeit</span>
                  <span className="text-cyan-400 font-bold">&lt; 15ms</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedAgent(null)}
                className="px-4 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono cursor-pointer transition-colors"
              >
                Schließen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
