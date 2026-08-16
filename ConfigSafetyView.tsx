import React, { useState } from 'react';
import {
  Settings,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Save,
  RotateCcw,
  Eye,
  EyeOff,
  Sliders,
  Check,
  FileCheck,
  AlertCircle,
} from 'lucide-react';
import { SystemSettings } from '../types';

interface ConfigSafetyViewProps {
  settings: SystemSettings;
  onSaveSettings: (newSettings: SystemSettings) => void;
}

export const ConfigSafetyView: React.FC<ConfigSafetyViewProps> = ({
  settings,
  onSaveSettings,
}) => {
  const [formData, setFormData] = useState<SystemSettings>({ ...settings });
  const [showApiKey, setShowApiKey] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleChange = (field: keyof SystemSettings, val: any) => {
    const updated = { ...formData, [field]: val };
    setFormData(updated);
    // Realtime persist
    onSaveSettings(updated);
  };

  const handleManualSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleResetDefaults = () => {
    const defaults: SystemSettings = {
      provider_name: 'Google AI Studio',
      api_key: '',
      model: 'gemini-3.7-flash',
      temperature: 0.7,
      max_tokens: 2048,
      timeout: 30,
      safety_guard: true,
      auto_healing: true,
    };
    setFormData(defaults);
    onSaveSettings(defaults);
  };

  return (
    <div className="flex-1 p-4 lg:p-6 overflow-y-auto max-w-5xl mx-auto w-full space-y-6">
      {/* Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0c0c1e] p-4 rounded-lg border border-slate-800 shadow-md">
        <div>
          <h2 className="text-base font-mono font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-300 uppercase tracking-wider flex items-center gap-2">
            <Settings className="w-5 h-5 text-cyan-400" />
            Config & AST Safety Architecture
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Konfiguration von KI-Endpunkten, Inferenz-Parametern und statischer AST-Code-Sicherheitsprüfung.
          </p>
        </div>

        {savedSuccess && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-mono">
            <Check className="w-3.5 h-3.5" />
            <span>Gespeichert</span>
          </div>
        )}
      </div>

      <form onSubmit={handleManualSave} className="grid grid-cols-1 md:grid-cols-2 gap-6" id="configGrid">
        {/* Panel 1: KI Provider Steuerung */}
        <div className="bg-[#0a0a16] border border-slate-800 rounded-lg p-5 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-400" />
              KI Provider Steuerung
            </span>
            <span className="text-[10px] font-mono text-cyan-400 bg-blue-950/70 px-2 py-0.5 rounded border border-blue-800/50">
              Active Hook
            </span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div>
              <label className="block text-slate-400 uppercase tracking-wider text-[10px] mb-1">
                Provider Name
              </label>
              <select
                id="provider"
                value={formData.provider_name}
                onChange={(e) => handleChange('provider_name', e.target.value)}
                className="w-full bg-[#05050f] border border-slate-700/80 rounded p-2 text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                <option value="Google AI Studio">Google AI Studio (Gemini 3.7)</option>
                <option value="Groq Console">Groq Console (Llama 3.3 70B)</option>
                <option value="OpenAI">OpenAI (GPT-4o)</option>
                <option value="Anthropic">Anthropic (Claude 3.7)</option>
                <option value="DeepSeek">DeepSeek (R1)</option>
                <option value="Mistral">Mistral (Codestral)</option>
                <option value="FreedomGPT">FreedomGPT (Web)</option>
                <option value="Ollama">Ollama (Localhost:11434)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 uppercase tracking-wider text-[10px] mb-1">
                API Key (Optional / Overwrite)
              </label>
              <div className="relative">
                <input
                  id="apiKey"
                  type={showApiKey ? 'text' : 'password'}
                  value={formData.api_key}
                  onChange={(e) => handleChange('api_key', e.target.value)}
                  placeholder="Injected via Secrets / process.env"
                  className="w-full bg-[#05050f] border border-slate-700/80 rounded p-2 pr-10 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-2 top-2 text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <span className="text-[10px] text-slate-500 mt-1 block">
                Standardmäßig nutzt das System den server-seitigen Key.
              </span>
            </div>

            <div>
              <label className="block text-slate-400 uppercase tracking-wider text-[10px] mb-1">
                Modell Bezeichner
              </label>
              <input
                id="model"
                type="text"
                value={formData.model}
                onChange={(e) => handleChange('model', e.target.value)}
                className="w-full bg-[#05050f] border border-slate-700/80 rounded p-2 text-slate-200 focus:outline-none focus:border-cyan-500 font-mono text-xs"
              />
            </div>
          </div>
        </div>

        {/* Panel 2: Parameter & Safety Guard */}
        <div className="bg-[#0a0a16] border border-slate-800 rounded-lg p-5 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              Parameter & AST Safety Guard
            </span>
            <span
              id="safetyText"
              className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                formData.safety_guard
                  ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/50'
                  : 'bg-red-950/80 text-red-300 border border-red-800/50'
              }`}
            >
              {formData.safety_guard ? 'AST AKTIVIERT' : 'AST DEAKTIVIERT'}
            </span>
          </div>

          <div className="space-y-4 font-mono text-xs">
            {/* Temperature Slider */}
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-slate-400 uppercase tracking-wider text-[10px]">
                  Temperatur (Creativity)
                </label>
                <span className="text-cyan-400 font-bold">{formData.temperature}</span>
              </div>
              <input
                id="temp"
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={formData.temperature}
                onChange={(e) => handleChange('temperature', parseFloat(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            {/* Max Tokens & Timeout */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 uppercase tracking-wider text-[10px] mb-1">
                  Max Tokens
                </label>
                <input
                  id="maxTokens"
                  type="number"
                  value={formData.max_tokens}
                  onChange={(e) => handleChange('max_tokens', parseInt(e.target.value) || 2000)}
                  className="w-full bg-[#05050f] border border-slate-700/80 rounded p-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 uppercase tracking-wider text-[10px] mb-1">
                  Timeout (Sekunden)
                </label>
                <input
                  id="timeout"
                  type="number"
                  value={formData.timeout}
                  onChange={(e) => handleChange('timeout', parseInt(e.target.value) || 30)}
                  className="w-full bg-[#05050f] border border-slate-700/80 rounded p-2 text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* AST Safety Switch & Rules */}
            <div className="pt-2 border-t border-slate-800/80 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-slate-300 font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  AST Static Analysis Guard
                </span>
                <button
                  type="button"
                  id="safetySwitch"
                  onClick={() => handleChange('safety_guard', !formData.safety_guard)}
                  className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                    formData.safety_guard ? 'bg-emerald-500' : 'bg-slate-700'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${
                      formData.safety_guard ? 'transform translate-x-5' : ''
                    }`}
                  />
                </button>
              </div>

              {/* AST Policy Details */}
              <div className="bg-[#05050f] p-3 rounded border border-slate-800 space-y-1.5 text-[11px] text-slate-400">
                <div className="flex items-center gap-2 text-slate-300">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span>Endlosschleifen-Blocker (<code className="text-cyan-300">while True:</code> ohne Break)</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span>Unsichere Aufrufe (<code className="text-cyan-300">eval()</code> & <code className="text-cyan-300">exec()</code>) verboten</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span>Self-Healing Trigger für den Healer Agenten aktiviert</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3 bg-[#0c0c1e] p-4 rounded-lg border border-slate-800">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="flex items-center gap-2 px-4 py-2 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-xs cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Auf Standardwerte zurücksetzen</span>
          </button>

          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2 rounded bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-mono font-bold text-xs cursor-pointer shadow-lg shadow-cyan-950/50 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Einstellungen Speichern</span>
          </button>
        </div>
      </form>
    </div>
  );
};
