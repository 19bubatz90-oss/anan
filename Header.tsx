import React from 'react';
import { Eye, Play, Square, Activity, Cpu, Sparkles, ShieldCheck } from 'lucide-react';
import { SystemState, HardwareTelemetry } from '../types';

interface HeaderProps {
  systemState: SystemState;
  telemetry: HardwareTelemetry;
  onStart: () => void;
  onStop: () => void;
  isStarting: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  systemState,
  telemetry,
  onStart,
  onStop,
  isStarting,
}) => {
  const isRunning = systemState.phase === 'RUNNING';

  const getStatusColor = () => {
    switch (systemState.phase) {
      case 'RUNNING':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/50 shadow-blue-500/20';
      case 'DONE':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50 shadow-emerald-500/20';
      case 'STOPPED':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/50 shadow-amber-500/20';
      case 'ERROR':
        return 'bg-red-500/20 text-red-400 border-red-500/50 shadow-red-500/20';
      default:
        return 'bg-slate-800/60 text-slate-400 border-slate-700 shadow-none';
    }
  };

  return (
    <header className="px-4 py-3 bg-[#080816] border-b border-blue-950/70 flex flex-wrap items-center justify-between gap-4 shadow-lg shadow-black/60 relative z-20">
      {/* Title & Brand */}
      <div className="flex items-center gap-3">
        <div className="relative flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800 border border-blue-400/40 shadow-md shadow-blue-600/30">
          <Eye className="w-6 h-6 text-cyan-200 animate-pulse" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping"></span>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base sm:text-lg font-black tracking-wider uppercase text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-300 to-indigo-300">
              GhostMax
            </h1>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-blue-500/20 text-cyan-300 border border-blue-400/30">
              v40.0
            </span>
            <span className="hidden md:inline-block text-[11px] font-medium tracking-wide uppercase px-2 py-0.5 rounded bg-purple-950/70 text-purple-300 border border-purple-800/50">
              Vision & Hardware Era
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-mono flex items-center gap-2">
            <span>Swarm Core</span>
            <span className="text-slate-600">•</span>
            <span className="text-cyan-400/90 font-medium">10 Autonomous Agents</span>
            <span className="text-slate-600">•</span>
            <span className="text-purple-300 font-medium">30-Provider Hub</span>
          </p>
        </div>
      </div>

      {/* Center Live Telemetry Quick Pills (Hidden on very small screens) */}
      <div className="hidden lg:flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-slate-900/90 border border-slate-800 text-xs font-mono">
          <Cpu className="w-3.5 h-3.5 text-red-400" />
          <span className="text-slate-400">CPU</span>
          <span className="font-bold text-red-400">{telemetry.cpu}%</span>
          <div className="w-12 h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-red-500 transition-all duration-300"
              style={{ width: `${Math.min(100, telemetry.cpu)}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-slate-900/90 border border-slate-800 text-xs font-mono">
          <Activity className="w-3.5 h-3.5 text-purple-400" />
          <span className="text-slate-400">RAM</span>
          <span className="font-bold text-purple-400">{telemetry.ram}%</span>
          <div className="w-12 h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-400 to-purple-500 transition-all duration-300"
              style={{ width: `${Math.min(100, telemetry.ram)}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-900/90 border border-slate-800 text-xs font-mono text-emerald-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>AST Guard</span>
        </div>
      </div>

      {/* Actions & Status Pill */}
      <div className="flex items-center gap-3">
        <div
          id="statusPill"
          className={`px-3 py-1.5 rounded-md text-xs font-bold font-mono tracking-wider border shadow-sm flex items-center gap-2 transition-all duration-300 ${getStatusColor()}`}
        >
          {isRunning && <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>}
          <span>{`SYSTEM ${systemState.phase}`}</span>
        </div>

        {!isRunning ? (
          <button
            id="startBtn"
            onClick={onStart}
            disabled={isStarting}
            className="flex items-center gap-2 px-5 py-2 rounded font-bold text-xs tracking-wider uppercase bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black shadow-lg shadow-emerald-950/60 active:scale-95 transition-all cursor-pointer font-mono"
          >
            <Play className="w-4 h-4 fill-black" />
            <span>⚡ EXECUTE</span>
          </button>
        ) : (
          <button
            id="stopBtn"
            onClick={onStop}
            className="flex items-center gap-2 px-5 py-2 rounded font-bold text-xs tracking-wider uppercase bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-500 hover:to-rose-400 text-white shadow-lg shadow-red-950/80 active:scale-95 transition-all cursor-pointer font-mono"
          >
            <Square className="w-4 h-4 fill-white" />
            <span>🛑 STOP</span>
          </button>
        )}
      </div>
    </header>
  );
};
