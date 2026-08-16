import React, { useState } from 'react';
import {
  Cpu,
  Activity,
  Server,
  Radio,
  Thermometer,
  Zap,
  Globe2,
  HardDrive,
  RefreshCw,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { HardwareTelemetry, SwarmNode } from '../types';

interface CloudHardwareViewProps {
  telemetry: HardwareTelemetry;
  nodes: SwarmNode[];
  onRefreshTelemetry: () => void;
}

export const CloudHardwareView: React.FC<CloudHardwareViewProps> = ({
  telemetry,
  nodes,
  onRefreshTelemetry,
}) => {
  const [pinging, setPinging] = useState(false);

  const handlePingTest = () => {
    setPinging(true);
    setTimeout(() => {
      setPinging(false);
      onRefreshTelemetry();
    }, 800);
  };

  // Helper for circular progress
  const renderGaugeCircle = (
    percent: number,
    colorClass: string,
    strokeHex: string
  ) => {
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percent / 100) * circumference;

    return (
      <div className="relative flex items-center justify-center">
        <svg className="w-36 h-36 transform -rotate-90">
          <circle
            cx="72"
            cy="72"
            r={radius}
            stroke="#1e293b"
            strokeWidth="10"
            fill="transparent"
          />
          <circle
            cx="72"
            cy="72"
            r={radius}
            stroke={strokeHex}
            strokeWidth="10"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-500 ease-out"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center text-center">
          <span className={`text-3xl font-black font-mono tracking-tight ${colorClass}`}>
            {percent}%
          </span>
          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest mt-0.5">
            UTILIZATION
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 p-4 lg:p-6 overflow-y-auto max-w-7xl mx-auto w-full space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0c0c1e] p-4 rounded-lg border border-slate-800 shadow-md">
        <div>
          <h2 className="text-base font-mono font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-purple-400 to-cyan-300 uppercase tracking-wider flex items-center gap-2">
            <Server className="w-5 h-5 text-red-400" />
            Lokale Hardware Telemetrie & Distributed Cloud Swarm
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Echtzeit-Hardware-Überwachung (v40) & verteiltes 4-Knoten Swarm Grid (v35 Cloud Era).
          </p>
        </div>

        <button
          onClick={handlePingTest}
          disabled={pinging}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 font-mono text-xs cursor-pointer border border-slate-700 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${pinging ? 'animate-spin' : ''}`} />
          <span>Nodes Ping Test</span>
        </button>
      </div>

      {/* SECTION 1: HARDWARE TELEMETRY GAUGES */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold flex items-center gap-2">
            <Cpu className="w-4 h-4 text-red-400" />
            Lokale Hardware Telemetrie (v40)
          </span>
          <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Sensoren Aktiv (0.1s sample)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* CPU Gauge Card */}
          <div className="bg-[#0a0a16] border border-slate-800 rounded-lg p-5 flex flex-col items-center text-center shadow-md border-t-2 border-t-red-500">
            <span className="text-xs font-mono font-bold text-red-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Cpu className="w-4 h-4" /> CPU Auslastung
            </span>
            {renderGaugeCircle(telemetry.cpu, 'text-red-400', '#ef4444')}
            <div className="w-full mt-4 pt-3 border-t border-slate-800/80 flex justify-between text-[11px] font-mono text-slate-400">
              <span>Cores: {telemetry.cores || 4} Threads</span>
              <span className="text-red-400 font-semibold" id="gaugeCpu">
                {telemetry.cpu}%
              </span>
            </div>
          </div>

          {/* RAM Gauge Card */}
          <div className="bg-[#0a0a16] border border-slate-800 rounded-lg p-5 flex flex-col items-center text-center shadow-md border-t-2 border-t-purple-500">
            <span className="text-xs font-mono font-bold text-purple-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Activity className="w-4 h-4" /> RAM Verbrauch
            </span>
            {renderGaugeCircle(telemetry.ram, 'text-purple-400', '#a855f7')}
            <div className="w-full mt-4 pt-3 border-t border-slate-800/80 flex justify-between text-[11px] font-mono text-slate-400">
              <span>Memory: {telemetry.totalRamGb || 16} GB</span>
              <span className="text-purple-400 font-semibold" id="gaugeRam">
                {telemetry.ram}%
              </span>
            </div>
          </div>

          {/* Thermal & Energy Card */}
          <div className="bg-[#0a0a16] border border-slate-800 rounded-lg p-5 flex flex-col justify-between shadow-md border-t-2 border-t-amber-500">
            <div>
              <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Thermometer className="w-4 h-4" /> Thermik & Taktung
              </span>
              <div className="space-y-3 mt-2 font-mono">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Package Temp:</span>
                  <span className="text-amber-400 font-bold">{telemetry.tempC || 48}°C</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Thermal Throttle:</span>
                  <span className="text-emerald-400 font-bold">Nein (Safe)</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Governor:</span>
                  <span className="text-cyan-400 font-bold">performance</span>
                </div>
              </div>
            </div>
            <div className="w-full mt-4 pt-3 border-t border-slate-800/80 flex justify-between text-[11px] font-mono text-slate-400">
              <span>L1/L2 Cache: Active</span>
              <span className="text-emerald-400 font-bold">100% OK</span>
            </div>
          </div>

          {/* System Environment Specs */}
          <div className="bg-[#0a0a16] border border-slate-800 rounded-lg p-5 flex flex-col justify-between shadow-md border-t-2 border-t-cyan-500">
            <div>
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <HardDrive className="w-4 h-4" /> Runtime Specs
              </span>
              <div className="space-y-3 mt-2 font-mono text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Architektur:</span>
                  <span className="text-slate-200 font-bold">x86_64 / Linux</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Node / V8:</span>
                  <span className="text-slate-200 font-bold">v22.x LTS</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Uptime:</span>
                  <span className="text-slate-200 font-bold">
                    {Math.floor((telemetry.uptimeSeconds || 3600) / 60)} Min
                  </span>
                </div>
              </div>
            </div>
            <div className="w-full mt-4 pt-3 border-t border-slate-800/80 flex justify-between text-[11px] font-mono text-slate-400">
              <span>AST Sandbox: Enforced</span>
              <span className="text-cyan-400 font-bold">Ready</span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: DISTRIBUTED SWARM NETWORK (4 CLOUD NODES) */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold flex items-center gap-2">
            <Radio className="w-4 h-4 text-cyan-400" />
            Distributed Swarm Network (v35 Cloud Era)
          </span>
          <span className="text-[11px] font-mono text-slate-400">
            4 Georedundante Mesh-Worker Nodes
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" id="nodeList">
          {nodes.map((node, i) => {
            const idx = i + 1;
            const isHigh = node.load > 75;
            const isMid = node.load > 40;
            const loadColor = isHigh
              ? 'from-red-500 to-rose-600'
              : isMid
              ? 'from-amber-500 to-orange-500'
              : 'from-emerald-500 to-cyan-500';

            const statusText = `${node.latency}ms | ${node.task}`;

            return (
              <div
                key={node.id}
                id={`node-${idx}`}
                className="bg-[#0a0a16] border border-slate-800 rounded-lg p-4 shadow-md flex flex-col justify-between space-y-3 relative overflow-hidden group hover:border-slate-700 transition-all"
              >
                {/* Top Node Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50"></span>
                    <span className="font-mono font-bold text-sm text-white" id={`nid-${idx}`}>
                      {node.id}
                    </span>
                  </div>
                  <span
                    className="text-[10px] font-mono text-cyan-300 bg-cyan-950/70 px-2 py-0.5 rounded border border-cyan-800/40"
                    id={`nstat-${idx}`}
                  >
                    {statusText}
                  </span>
                </div>

                <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                  <Globe2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>{node.region || 'Cloud Mesh'}</span>
                </div>

                {/* Load Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-slate-400">Node Load</span>
                    <span
                      className={`font-bold ${
                        isHigh ? 'text-red-400' : isMid ? 'text-amber-400' : 'text-emerald-400'
                      }`}
                    >
                      {node.load}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div
                      id={`nload-${idx}`}
                      className={`h-full bg-gradient-to-r ${loadColor} transition-all duration-300`}
                      style={{ width: `${node.load}%` }}
                    />
                  </div>
                </div>

                {/* Node Active Task */}
                <div
                  className="bg-[#040409] p-2 rounded border border-slate-800/70 text-[11px] font-mono text-slate-300 flex items-center justify-between"
                  id={`ntask-${idx}`}
                >
                  <span className="text-slate-500 text-[10px]">TASK:</span>
                  <span className="text-cyan-300 font-semibold">{node.task}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
