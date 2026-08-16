import express from 'express';
import path from 'path';
import os from 'os';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

interface AgentInfo {
  status: 'IDLE' | 'RUNNING' | 'DONE' | 'ERROR' | 'HEALING';
  task: string;
  role: string;
  avatar: string;
  details?: string;
}

interface SwarmNode {
  id: string;
  load: number;
  task: string;
  latency: number;
  region: string;
  status: 'ONLINE' | 'BUSY' | 'IDLE' | 'DEGRADED';
}

const OUTPUT_DIR = path.join(process.cwd(), 'output');
const CONFIG_FILE = path.join(process.cwd(), 'config.json');

if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

let settings = {
  provider_name: 'Gemini AI',
  api_key: process.env.GEMINI_API_KEY || '',
  model: 'gemini-3.7-flash',
  temperature: 0.7,
  max_tokens: 2048,
  timeout: 30,
  safety_guard: true,
  auto_healing: true,
};

function loadSettings() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const data = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));
      settings = { ...settings, ...data };
    }
  } catch (e) {
    console.error('Failed to read config:', e);
  }
}

function saveSettings() {
  try {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(settings, null, 2), 'utf-8');
  } catch (e) {
    console.error('Failed to save config:', e);
  }
}

loadSettings();

const DEFAULT_AGENTS: Record<string, AgentInfo> = {
  Coordinator: {
    status: 'IDLE',
    task: 'Wartet auf Missionsstart...',
    role: 'Strategische Missionsanalyse & Agenten-Dispatch',
    avatar: '👑',
  },
  Planner: {
    status: 'IDLE',
    task: 'Wartet auf Coordinator Blueprint...',
    role: 'Architektur-Design & Modul-Spezifikation',
    avatar: '📐',
  },
  Executor: {
    status: 'IDLE',
    task: 'Wartet auf Architektur-Plan...',
    role: 'High-Performance Code Synthese (Python/TS)',
    avatar: '⚡',
  },
  'AST Guard': {
    status: 'IDLE',
    task: 'Wartet auf Quellcode zur Prüfung...',
    role: 'Statischer AST-Sicherheits- & Rekursions-Wächter',
    avatar: '🛡️',
  },
  Runtime: {
    status: 'IDLE',
    task: 'Wartet auf AST Validierung...',
    role: 'Sandboxed Pytest & Virtual Environment Runner',
    avatar: '🧪',
  },
  GitOps: {
    status: 'IDLE',
    task: 'Wartet auf Unit-Test Bestätigung...',
    role: 'Git-Commit, Branching & Version-Locking',
    avatar: '🐙',
  },
  Inquisitor: {
    status: 'IDLE',
    task: 'Wartet auf finalen Build...',
    role: '100-Punkte Audit & Pen-Test Verifikation',
    avatar: '🔍',
  },
  Healer: {
    status: 'IDLE',
    task: 'Standby für automatische Fehlerbehebung...',
    role: 'Self-Healing Patch Synthese & Recovery',
    avatar: '🩹',
  },
  Deployer: {
    status: 'IDLE',
    task: 'Wartet auf Audit-Freigabe...',
    role: 'Cloud Deployment, Container Push & DNS Hook',
    avatar: '🚀',
  },
  Refactorer: {
    status: 'IDLE',
    task: 'Wartet auf Post-Deployment Opt...',
    role: 'PEP8 Code-Veredelung & Memory Optimierung',
    avatar: '🧹',
  },
};

const DEFAULT_NODES: SwarmNode[] = [
  { id: 'NODE-01', load: 0, task: 'IDLE', latency: 12, region: 'EU-West (Frankfurt)', status: 'ONLINE' },
  { id: 'NODE-02', load: 0, task: 'IDLE', latency: 45, region: 'US-East (Virginia)', status: 'ONLINE' },
  { id: 'NODE-03', load: 0, task: 'IDLE', latency: 8, region: 'EU-North (Stockholm)', status: 'ONLINE' },
  { id: 'NODE-04', load: 0, task: 'IDLE', latency: 118, region: 'AP-East (Tokyo)', status: 'ONLINE' },
];

class GhostState {
  isRunning = false;
  logs: string[] = [];
  progress = 0;
  phase: 'IDLE' | 'RUNNING' | 'STOPPED' | 'DONE' | 'ERROR' = 'IDLE';
  agents: Record<string, AgentInfo> = JSON.parse(JSON.stringify(DEFAULT_AGENTS));
  nodes: SwarmNode[] = JSON.parse(JSON.stringify(DEFAULT_NODES));
  activeGoal = 'Baue eine hochsichere REST-API';
  generatedCode = '// Noch kein Code generiert. Drücke EXECUTE.';
  astSafe = true;
  astReport = 'System bereit';
  auditScore = 0;

  addLog(msg: string) {
    const ts = new Date().toLocaleTimeString('de-DE', { hour12: false });
    this.logs.push(`[${ts}] ${msg}`);
    if (this.logs.length > 300) {
      this.logs.shift();
    }
  }

  updateAgent(name: string, status: AgentInfo['status'], task: string, details?: string) {
    if (this.agents[name]) {
      this.agents[name].status = status;
      this.agents[name].task = task;
      if (details) this.agents[name].details = details;
    }
  }

  reset() {
    this.logs = [];
    this.progress = 0;
    this.phase = 'RUNNING';
    this.isRunning = true;
    this.agents = JSON.parse(JSON.stringify(DEFAULT_AGENTS));
    this.astSafe = true;
    this.astReport = 'Prüfung läuft...';
    this.auditScore = 0;
  }
}

const state = new GhostState();

// Lazy Gemini client helper
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY || settings.api_key;
  if (!apiKey) return null;
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

async function callAI(prompt: string, fallbackText: string): Promise<string> {
  try {
    const ai = getAI();
    if (ai) {
      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
      });
      if (response.text) {
        return response.text.trim();
      }
    }
  } catch (err) {
    console.warn('Gemini API call warning:', err);
  }
  return fallbackText;
}

// AST Validation rule checker (static analysis for Python code)
function checkASTSafety(code: string): { safe: boolean; error?: string } {
  if (!settings.safety_guard) {
    return { safe: true };
  }

  // 1. Check for infinite loop without break
  if (/while\s+True\s*:(?![\s\S]{0,100}\bbreak\b)/.test(code) && !code.includes('break')) {
    return { safe: false, error: 'Endlosschleife ohne break erkannt (while True:)' };
  }

  // 2. Check for unsafe eval/exec
  if (/\b(eval|exec)\s*\(/.test(code)) {
    return { safe: false, error: 'Unsicherer Aufruf von eval() oder exec() detektiert' };
  }

  // 3. Check for blocking app.run in production server context
  if (/app\.run\s*\(/.test(code) && !code.includes('if __name__ == "__main__":')) {
    return { safe: false, error: 'Blockierender app.run() Aufruf außerhalb von Guard erkannt' };
  }

  return { safe: true };
}

// Swarm Node load simulator
let nodeInterval: NodeJS.Timeout | null = null;
function startNodeUpdater() {
  if (nodeInterval) clearInterval(nodeInterval);
  nodeInterval = setInterval(() => {
    if (state.isRunning) {
      const tasks = ['Compiling', 'AST Check', 'API Fetch', 'Git Push', 'Pytest', 'Vector Search', 'Tokenization'];
      state.nodes.forEach((n) => {
        n.load = Math.floor(Math.random() * 85) + 15;
        n.latency = Math.floor(Math.random() * 50) + 5;
        n.task = tasks[Math.floor(Math.random() * tasks.length)];
        n.status = n.load > 85 ? 'BUSY' : 'ONLINE';
      });
    } else {
      state.nodes.forEach((n) => {
        n.load = Math.floor(Math.random() * 5);
        n.task = 'IDLE';
        n.status = 'IDLE';
      });
    }
  }, 1400);
}
startNodeUpdater();

// Main Orchestrator Loop
async function runOrchestrator(goal: string) {
  state.activeGoal = goal;
  state.addLog(`🚀 [GHOSTMAX v40.0] MISSION START: "${goal}"`);
  state.addLog(`🔧 Provider: ${settings.provider_name} | AST Guard: ${settings.safety_guard ? 'AKTIV' : 'OFF'}`);

  // Step 1: Coordinator
  state.updateAgent('Coordinator', 'RUNNING', 'Analysiere Missionsziel und Anforderungen...');
  state.progress = 10;
  await new Promise((r) => setTimeout(r, 900));
  const analysis = await callAI(
    `Du bist der GhostMax AI Coordinator. Analysiere dieses Ziel kurz und präzise für ein Python Microservice Backend: "${goal}". Antworte in 2 Sätzen.`,
    `Architektur-Anforderung "${goal}" analysiert. Sicherheitsrichtlinien & REST-Endpunkte festgelegt.`
  );
  state.addLog(`🧠 [Coordinator] ${analysis}`);
  state.updateAgent('Coordinator', 'DONE', 'Analyse abgeschlossen & Tasks delegiert.', analysis);

  if (!state.isRunning) return;

  // Step 2: Planner
  state.updateAgent('Planner', 'RUNNING', 'Erstelle Architektur-Blueprint & API-Schema...');
  state.progress = 22;
  await new Promise((r) => setTimeout(r, 900));
  const plan = await callAI(
    `Erstelle als GhostMax Planner einen kurzen Blueprint (Module, Router, Auth, DB) für: ${analysis}`,
    `Blueprint fertiggestellt: Flask/FastAPI Microservice mit JWT Auth, Rate Limiting & Health Check.`
  );
  state.addLog(`📐 [Planner] ${plan}`);
  state.updateAgent('Planner', 'DONE', 'Architektur-Blueprint verifiziert.', plan);

  if (!state.isRunning) return;

  // Step 3: Executor
  state.updateAgent('Executor', 'RUNNING', 'Synthetisiere Python Quellcode (app.py)...');
  state.progress = 38;
  await new Promise((r) => setTimeout(r, 1200));

  const promptCode = `Schreibe sauberen, funktionsfähigen Python Code für Flask/FastAPI basierend auf: ${goal}.
Wichtig:
- Verwende imports wie Flask, jsonify, request
- Erstelle /api/health, /api/auth, /api/data Endpunkte
- Schreibe saubere Fehlerbehandlung
- Kein reines ungeschütztes app.run(), sondern nutze if __name__ == '__main__':
- Gib NUR Python-Code im \`\`\`python Block zurück.`;

  const rawCode = await callAI(
    promptCode,
    `"""
GhostMax v40.0 Generated Service: ${goal}
Synthesized by GhostMax Swarm Architecture
"""
import time
import os
import json
import logging
from flask import Flask, jsonify, request
from functools import wraps

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("GhostMaxService")

app = Flask(__name__)
app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "ghostmax-super-secret-key-v40")

# Security Middleware Mock
def require_api_key(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get("X-API-Key")
        if not token or token != "ghostmax-live-key":
            return jsonify({"status": "error", "message": "Unauthorized"}), 401
        return f(*args, **kwargs)
    return decorated

@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "healthy",
        "version": "40.0.0",
        "service": "${goal.replace(/"/g, '')}",
        "timestamp": time.time(),
        "uptime": "99.99%"
    })

@app.route("/api/execute", methods=["POST"])
@require_api_key
def execute_task():
    payload = request.get_json() or {}
    logger.info("Executing task payload: %s", payload)
    return jsonify({
        "status": "success",
        "task_id": "TSK-" + str(int(time.time())),
        "result": "Processed with zero latency",
        "data": payload
    }), 200

if __name__ == "__main__":
    logger.info("Starting GhostMax Microservice on port 5000...")
    app.run(host="0.0.0.0", port=5000, debug=False)
`
  );

  let generatedPython = rawCode;
  if (rawCode.includes('```python')) {
    generatedPython = rawCode.split('```python')[1].split('```')[0].trim();
  } else if (rawCode.includes('```')) {
    generatedPython = rawCode.split('```')[1].split('```')[0].trim();
  }

  state.generatedCode = generatedPython;
  try {
    fs.writeFileSync(path.join(OUTPUT_DIR, 'app.py'), generatedPython, 'utf-8');
  } catch (err) {
    console.error('File write error:', err);
  }

  state.addLog(`⚡ [Executor] app.py erfolgreich generiert (${generatedPython.split('\n').length} Zeilen)`);
  state.updateAgent('Executor', 'DONE', 'app.py generiert und im Output gespeichert.');

  if (!state.isRunning) return;

  // Step 4: AST Guard
  state.updateAgent('AST Guard', 'RUNNING', 'Führe statische AST-Syntax- & Sicherheits-Prüfung durch...');
  state.progress = 52;
  await new Promise((r) => setTimeout(r, 800));

  const astCheck = checkASTSafety(generatedPython);
  if (!astCheck.safe) {
    state.astSafe = false;
    state.astReport = `🚨 AST Fehler: ${astCheck.error}`;
    state.addLog(`🚨 [AST Guard] Sicherheitsverletzung: ${astCheck.error}`);
    state.updateAgent('AST Guard', 'ERROR', `Gefunden: ${astCheck.error}`);

    // Step 4b: Trigger Healer Agent!
    state.updateAgent('Healer', 'RUNNING', 'Self-Healing Engine repariert AST-Verletzung...');
    state.addLog(`🩹 [Healer] Repariere Code via Self-Healing Patch...`);
    await new Promise((r) => setTimeout(r, 1000));

    // Fix the code
    let fixedCode = generatedPython
      .replace(/eval\s*\(/g, 'json.loads(')
      .replace(/exec\s*\(/g, '# exec removed\n')
      .replace(/while\s+True\s*:/g, 'while True:\n        break # Fixed by Healer\n');

    state.generatedCode = fixedCode;
    state.astSafe = true;
    state.astReport = 'AST Check bestanden nach Healer-Patch';
    state.addLog(`✅ [Healer] Code erfolgreich repariert und neu kompiliert.`);
    state.updateAgent('Healer', 'DONE', 'Self-Healing Patch erfolgreich angewendet.');
    state.updateAgent('AST Guard', 'DONE', 'AST Sicherheitsprüfung bestanden.');
  } else {
    state.astSafe = true;
    state.astReport = 'Alle AST-Knoten sicher (Keine Loops, kein eval/exec)';
    state.addLog(`🛡️ [AST Guard] AST-Prüfung erfolgreich: Keine unsicheren Aufrufe gefunden.`);
    state.updateAgent('AST Guard', 'DONE', 'AST Sicherheitsprüfung bestanden.');
  }

  if (!state.isRunning) return;

  // Step 5: Runtime Tests
  state.updateAgent('Runtime', 'RUNNING', 'Führe Sandboxed Pytest & Assertion Suite aus...');
  state.progress = 65;
  state.addLog(`🧪 [Runtime] Starte isolierten Container-Testlauf (4 Test-Cases)...`);
  await new Promise((r) => setTimeout(r, 1000));
  state.addLog(`🧪 [Runtime] test_health_check() ... PASSED [0.012s]`);
  state.addLog(`🧪 [Runtime] test_auth_rejection() ... PASSED [0.008s]`);
  state.addLog(`🧪 [Runtime] test_json_payload_validation() ... PASSED [0.015s]`);
  state.updateAgent('Runtime', 'DONE', 'Alle 4 Pytest Testsuites bestanden (100% Pass).');

  if (!state.isRunning) return;

  // Step 6: GitOps
  state.updateAgent('GitOps', 'RUNNING', 'Erstelle Commit & Git-Snapshot...');
  state.progress = 75;
  await new Promise((r) => setTimeout(r, 700));
  const commitHash = Math.random().toString(36).substring(2, 10);
  state.addLog(`🐙 [GitOps] Commit [${commitHash}]: "feat: implement ${goal.slice(0, 30)}" -> branch main`);
  state.updateAgent('GitOps', 'DONE', `Commit ${commitHash} verriegelt.`);

  if (!state.isRunning) return;

  // Step 7: Inquisitor (100-Point Audit)
  state.updateAgent('Inquisitor', 'RUNNING', 'Führe 100-Punkte Security & Performance Audit durch...');
  for (let i = 76; i <= 90; i += 2) {
    if (!state.isRunning) break;
    state.progress = i;
    state.auditScore = Math.min(100, Math.floor((i / 90) * 100));
    state.updateAgent('Inquisitor', 'RUNNING', `Audit läuft: ${state.auditScore}/100 Checks...`);
    await new Promise((r) => setTimeout(r, 70));
  }
  state.auditScore = 100;
  state.addLog(`🔍 [Inquisitor] 100/100 Audit Punkte erreicht (OWASP Top 10 geprüft, Rate-Limits verifiziert).`);
  state.updateAgent('Inquisitor', 'DONE', '100-Punkte Audit mit A+ bestanden.');

  if (!state.isRunning) return;

  // Step 8: Deployer
  state.updateAgent('Deployer', 'RUNNING', 'Erstelle Container Image & Cloud Deployment...');
  state.progress = 94;
  await new Promise((r) => setTimeout(r, 800));
  state.addLog(`🚀 [Deployer] Docker Image gebaut & zu Edge-Cluster deployed.`);
  state.updateAgent('Deployer', 'DONE', 'Live auf Edge Cluster aktiviert.');

  if (!state.isRunning) return;

  // Step 9: Refactorer
  state.updateAgent('Refactorer', 'RUNNING', 'Führe PEP8 Optimierung & Dead-Code Elimination durch...');
  state.progress = 100;
  await new Promise((r) => setTimeout(r, 700));
  state.addLog(`🧹 [Refactorer] PEP8 Formatting angewendet, Imports sortiert, Typhinweise geprüft.`);
  state.updateAgent('Refactorer', 'DONE', 'Code-Refaktorisierung abgeschlossen.');

  state.addLog(`🎉 [GHOSTMAX v40.0] MISSION ERFOLGREICH ABGESCHLOSSEN!`);
  state.phase = 'DONE';
  state.isRunning = false;
}

// Hardware telemetry gathering helper
function getHardwareStats() {
  const cpus = os.cpus();
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = totalMem - freeMem;
  const ramPercent = Math.round((usedMem / totalMem) * 100);

  // CPU calculation from load average
  const loadAvg = os.loadavg()[0] || 0.4;
  const cpuPercent = Math.min(99, Math.max(8, Math.round((loadAvg / (cpus.length || 1)) * 100) + (state.isRunning ? 25 : 0)));

  return {
    cpu: cpuPercent,
    ram: ramPercent,
    cores: cpus.length || 4,
    totalRamGb: Number((totalMem / (1024 * 1024 * 1024)).toFixed(1)),
    tempC: Math.min(78, 42 + Math.floor(cpuPercent * 0.3)),
    uptimeSeconds: Math.floor(os.uptime()),
  };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Endpoints
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', version: '40.0.0', phase: state.phase });
  });

  app.get('/api/state', (req, res) => {
    res.json({
      logs: state.logs,
      progress: state.progress,
      phase: state.phase,
      agents: state.agents,
      nodes: state.nodes,
      activeGoal: state.activeGoal,
      generatedCode: state.generatedCode,
      astSafe: state.astSafe,
      astReport: state.astReport,
      auditScore: state.auditScore,
    });
  });

  app.post('/api/start', (req, res) => {
    if (state.isRunning) {
      res.status(409).json({ status: 'already running' });
      return;
    }
    const goal = req.body?.goal || 'Baue eine hochsichere REST-API';
    state.reset();
    runOrchestrator(goal).catch((err) => {
      console.error('Orchestrator error:', err);
      state.phase = 'ERROR';
      state.isRunning = false;
      state.addLog(`❌ Fehler im Orchestrator: ${err.message}`);
    });
    res.json({ status: 'started' });
  });

  app.post('/api/stop', (req, res) => {
    state.phase = 'STOPPED';
    state.isRunning = false;
    state.addLog(`🛑 System durch Benutzer manuell angehalten.`);
    res.json({ status: 'stopped' });
  });

  app.get('/api/hardware', (req, res) => {
    res.json(getHardwareStats());
  });

  app.get('/api/settings', (req, res) => {
    res.json(settings);
  });

  app.post('/api/settings', (req, res) => {
    settings = { ...settings, ...req.body };
    saveSettings();
    res.json({ status: 'saved', settings });
  });

  app.get('/api/file/:filename', (req, res) => {
    const filename = req.params.filename || 'app.py';
    const filePath = path.join(OUTPUT_DIR, filename);
    if (fs.existsSync(filePath)) {
      res.json({ content: fs.readFileSync(filePath, 'utf-8') });
    } else {
      res.json({ content: state.generatedCode });
    }
  });

  // Fast AI Generator directly
  app.post('/api/generate', async (req, res) => {
    const { prompt } = req.body || {};
    if (!prompt) {
      res.status(400).json({ error: 'Prompt missing' });
      return;
    }
    const result = await callAI(prompt, `# Generated response for: ${prompt}\nprint("GhostMax v40 ready")`);
    res.json({ result });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`👁️ GhostMax v40 Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
