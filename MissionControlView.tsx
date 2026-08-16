import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Copy,
  Check,
  Download,
  Terminal as TerminalIcon,
  Play,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  Code,
  FileCode,
  Activity,
  Cpu,
  Layers,
  ArrowRight,
  Maximize2,
  Trash2,
  Search,
} from 'lucide-react';
import { SystemState, HardwareTelemetry, AgentName, AgentData } from '../types';

interface MissionControlViewProps {
  systemState: SystemState;
  telemetry: HardwareTelemetry;
  goal: string;
  onGoalChange: (val: string) => void;
  onExecute: () => void;
  onClearLogs: () => void;
}

const PRESET_GOALS = [
  'Baue eine hochsichere REST-API mit JWT & Rate-Limiting',
  'Microservice Architektur mit AST Guard & Redis Cache',
  'High-Performance Async Task Queue mit Worker Swarm',
  'GraphQL Edge Gateway mit OAuth2 Token Validation',
  'Autonomous Self-Healing Web Scraper Pipeline',
];

export const MissionControlView: React.FC<MissionControlViewProps> = ({
  systemState,
  telemetry,
  goal,
  onGoalChange,
  onExecute,
  onClearLogs,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [copied, setCopied] = useState(false);
  const [logFilter, setLogFilter] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);
  const consoleRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Web Speech Recognition for voice control
  const toggleVoice = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Spracherkennung wird in diesem Browser nicht unterstützt. Bitte Chrome oder Edge verwenden.');
      return;
    }

    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'de-DE';
      recognition.interimResults = false;
      recognition.continuous = false;

      recognition.onstart = () => {
        setIsRecording(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          onGoalChange(transcript);
        }
      };

      recognition.onerror = () => {
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Speech recognition error:', err);
      setIsRecording(false);
    }
  };

  // Copy code to clipboard
  const handleCopyCode = () => {
    const code = systemState.generatedCode || '';
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Download code as app.py
  const handleDownloadCode = () => {
    const code = systemState.generatedCode || '';
    const blob = new Blob([code], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'app.py';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Auto-scroll terminal
  useEffect(() => {
    if (autoScroll && consoleRef.current) {
      consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
    }
  }, [systemState.logs, autoScroll]);

  // Compute active agents count
  const activeAgentsCount = (Object.values(systemState.agents) as AgentData[]).filter(
    (a) => a.status === 'RUNNING'
  ).length;

  const doneAgentsCount = (Object.values(systemState.agents) as AgentData[]).filter(
    (a) => a.status === 'DONE'
  ).length;

  // Filter logs
  const filteredLogs = systemState.logs.filter((log) =>
    logFilter ? log.toLowerCase().includes(logFilter.toLowerCase()) : true
  );

  return (
    <div className="flex-1 p-4 lg:p-6 overflow-y-auto space-y-4 max-w-7xl mx-auto w-full">
      {/* 3-Column Layout on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Column: Goal Input, Progress & Code Viewer (5 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {/* Goal & Voice Panel */}
          <div className="bg-[#0c0c1e] border border-slate-800 rounded-lg p-4 shadow-md">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                Arbeitsauftrag (Goal) & Voice
              </span>
              <span className="text-[10px] font-mono text-cyan-400/80 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-800/40">
                v40 Engine
              </span>
            </div>

            <div className="relative">
              <textarea
                id="goal"
                value={goal}
                onChange={(e) => onGoalChange(e.target.value)}
                placeholder="Sprich oder tippe dein Architektur-Ziel..."
                rows={3}
                className="w-full bg-[#05050f] border border-slate-700/80 rounded-md p-2.5 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 resize-none transition-all"
              />
              <button
                id="micBtn"
                onClick={toggleVoice}
                title="Sprachsteuerung ein-/ausschalten"
                className={`absolute right-2.5 bottom-3 p-2 rounded-md transition-all cursor-pointer ${
                  isRecording
                    ? 'bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/50'
                    : 'bg-purple-600/80 hover:bg-purple-500 text-white shadow-sm'
                }`}
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
            </div>

            {/* Presets Chips */}
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {PRESET_GOALS.slice(0, 3).map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => onGoalChange(preset)}
                  className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 hover:bg-blue-900/40 text-slate-400 hover:text-cyan-300 border border-slate-800 hover:border-blue-700/50 transition-colors truncate max-w-full cursor-pointer text-left"
                >
                  {preset}
                </button>
              ))}
            </div>

            {/* Pipeline Progress Bar */}
            <div className="mt-4 pt-3 border-t border-slate-800/80">
              <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                <span className="text-slate-400">Pipeline Fortschritt</span>
                <span className="text-cyan-400 font-bold">{systemState.progress}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  id="fill"
                  className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 transition-all duration-300 shadow-sm shadow-cyan-400/50"
                  style={{ width: `${systemState.progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Live Code Viewer (app.py) */}
          <div className="bg-[#0c0c1e] border border-slate-800 rounded-lg p-4 shadow-md flex flex-col h-[340px]">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-cyan-400" />
                <span className="text-[11px] font-mono uppercase tracking-wider text-slate-300 font-bold">
                  Live Code Viewer (app.py)
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {systemState.astSafe ? (
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/50 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Safe
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-red-400 bg-red-950/60 px-2 py-0.5 rounded border border-red-800/50 flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" /> AST Warning
                  </span>
                )}
                <button
                  onClick={handleCopyCode}
                  title="Code kopieren"
                  className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={handleDownloadCode}
                  title="app.py herunterladen"
                  className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Code Output Box */}
            <div className="flex-1 bg-[#05050f] border border-slate-800/90 rounded-md p-3 overflow-auto font-mono text-[11px] text-cyan-100/90 leading-relaxed shadow-inner">
              <pre className="whitespace-pre font-mono">
                {systemState.generatedCode || '// Drücke EXECUTE um die Code-Generierung zu starten.'}
              </pre>
            </div>
            <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-slate-500">
              <span>Python 3.12 • Flask/FastAPI spec</span>
              <span>{(systemState.generatedCode || '').split('\n').length} Zeilen</span>
            </div>
          </div>
        </div>

        {/* Center Column: Live Terminal Console (5 cols) */}
        <div className="lg:col-span-5 bg-[#0c0c1e] border border-slate-800 rounded-lg p-4 shadow-md flex flex-col h-[570px]">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <TerminalIcon className="w-4 h-4 text-emerald-400" />
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-300 font-bold">
                Live System Konsole
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Filter Logs..."
                  value={logFilter}
                  onChange={(e) => setLogFilter(e.target.value)}
                  className="w-28 sm:w-36 bg-[#05050f] border border-slate-800 rounded px-2 py-0.5 text-[10px] text-slate-300 font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>
              <button
                onClick={onClearLogs}
                title="Logs leeren"
                className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Terminal Display */}
          <div
            ref={consoleRef}
            id="consoleBox"
            className="flex-1 bg-[#030308] border border-emerald-950/60 rounded-md p-3.5 overflow-y-auto font-mono text-xs text-emerald-400/90 leading-relaxed shadow-inner space-y-1 select-text"
          >
            {filteredLogs.length === 0 ? (
              <div className="text-slate-600 italic">
                System bereit. Warte auf Befehl oder drücke ⚡ EXECUTE...
              </div>
            ) : (
              filteredLogs.map((log, index) => {
                let colorClass = 'text-emerald-400';
                if (log.includes('CRITICAL') || log.includes('🚨') || log.includes('ERROR')) {
                  colorClass = 'text-red-400 font-bold bg-red-950/30 px-1 rounded';
                } else if (log.includes('AST') || log.includes('🛡️')) {
                  colorClass = 'text-cyan-300';
                } else if (log.includes('Healer') || log.includes('🩹')) {
                  colorClass = 'text-amber-300';
                } else if (log.includes('Coordinator') || log.includes('🧠')) {
                  colorClass = 'text-blue-300';
                } else if (log.includes('Deployer') || log.includes('🚀')) {
                  colorClass = 'text-purple-300';
                } else if (log.includes('Inquisitor') || log.includes('🔍')) {
                  colorClass = 'text-teal-300';
                }

                return (
                  <div key={index} className={`font-mono text-[11px] ${colorClass}`}>
                    {log}
                  </div>
                );
              })
            )}
          </div>

          <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono text-slate-500">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>TTY Streaming • UTF-8</span>
            </div>
            <label className="flex items-center gap-1.5 cursor-pointer text-slate-400 hover:text-slate-200">
              <input
                type="checkbox"
                checked={autoScroll}
                onChange={(e) => setAutoScroll(e.target.checked)}
                className="rounded bg-slate-900 border-slate-700 text-cyan-500 focus:ring-0"
              />
              <span>Auto-Scroll</span>
            </label>
          </div>
        </div>

        {/* Right Column: Quick Stats & Hardware Gauges (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          {/* Swarm Quick Stats */}
          <div className="bg-[#0c0c1e] border border-slate-800 rounded-lg p-4 shadow-md">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold block mb-3">
              Quick Stats & Metrics
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-[#05050f] p-3 rounded border border-slate-800/80 text-center">
                <div className="text-xl font-bold font-mono text-blue-400" id="statAgents">
                  {activeAgentsCount}
                </div>
                <div className="text-[9px] font-mono text-slate-400 uppercase mt-0.5">
                  Aktive Agenten
                </div>
              </div>
              <div className="bg-[#05050f] p-3 rounded border border-slate-800/80 text-center">
                <div className="text-xl font-bold font-mono text-emerald-400" id="statDone">
                  {doneAgentsCount}/10
                </div>
                <div className="text-[9px] font-mono text-slate-400 uppercase mt-0.5">
                  Erledigte Agents
                </div>
              </div>
              <div className="bg-[#05050f] p-3 rounded border border-slate-800/80 text-center">
                <div className="text-xl font-bold font-mono text-purple-400">
                  {systemState.auditScore || 100}/100
                </div>
                <div className="text-[9px] font-mono text-slate-400 uppercase mt-0.5">
                  Audit Score
                </div>
              </div>
              <div className="bg-[#05050f] p-3 rounded border border-slate-800/80 text-center">
                <div className="text-xl font-bold font-mono text-cyan-400">
                  4 Nodes
                </div>
                <div className="text-[9px] font-mono text-slate-400 uppercase mt-0.5">
                  Swarm Mesh
                </div>
              </div>
            </div>
          </div>

          {/* Hardware Telemetry Mini Panel */}
          <div className="bg-[#0c0c1e] border border-slate-800 rounded-lg p-4 shadow-md border-l-4 border-l-red-500">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-bold block mb-3 flex items-center justify-between">
              <span>Hardware Telemetrie</span>
              <span className="text-[9px] text-red-400">Live</span>
            </span>

            {/* CPU Meter */}
            <div className="space-y-1.5 mb-3">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-red-400 font-semibold flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5" /> CPU Auslastung
                </span>
                <span className="text-red-400 font-bold" id="cpuVal">
                  {telemetry.cpu}%
                </span>
              </div>
              <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  id="cpuFill"
                  className="h-full bg-gradient-to-r from-red-500 to-rose-400 transition-all duration-300"
                  style={{ width: `${telemetry.cpu}%` }}
                />
              </div>
            </div>

            {/* RAM Meter */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-purple-400 font-semibold flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5" /> RAM Verbrauch
                </span>
                <span className="text-purple-400 font-bold" id="ramVal">
                  {telemetry.ram}%
                </span>
              </div>
              <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  id="ramFill"
                  className="h-full bg-gradient-to-r from-purple-500 to-indigo-400 transition-all duration-300"
                  style={{ width: `${telemetry.ram}%` }}
                />
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span>Cores: {telemetry.cores || 4} threads</span>
              <span>Memory: {telemetry.totalRamGb || 16} GB</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
