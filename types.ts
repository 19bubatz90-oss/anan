export type AgentName =
  | 'Coordinator'
  | 'Planner'
  | 'Executor'
  | 'AST Guard'
  | 'Runtime'
  | 'GitOps'
  | 'Inquisitor'
  | 'Healer'
  | 'Deployer'
  | 'Refactorer';

export type AgentStatus = 'IDLE' | 'RUNNING' | 'DONE' | 'ERROR' | 'HEALING';

export interface AgentData {
  status: AgentStatus;
  task: string;
  role: string;
  avatar: string;
  details?: string;
  lastActive?: string;
}

export interface SwarmNode {
  id: string;
  load: number;
  task: string;
  latency: number;
  ip?: string;
  region?: string;
  status: 'ONLINE' | 'BUSY' | 'IDLE' | 'DEGRADED';
}

export interface HardwareTelemetry {
  cpu: number;
  ram: number;
  cores?: number;
  totalRamGb?: number;
  tempC?: number;
  uptimeSeconds?: number;
  history?: Array<{
    timestamp: string;
    cpu: number;
    ram: number;
  }>;
}

export interface SystemSettings {
  provider_name: string;
  api_key: string;
  model: string;
  temperature: number;
  max_tokens: number;
  timeout: number;
  safety_guard: boolean;
  auto_healing: boolean;
}

export interface SystemState {
  logs: string[];
  progress: number;
  phase: 'IDLE' | 'RUNNING' | 'STOPPED' | 'DONE' | 'ERROR';
  agents: Record<AgentName, AgentData>;
  nodes: SwarmNode[];
  activeGoal?: string;
  generatedCode?: string;
  astSafe?: boolean;
  astReport?: string;
  auditScore?: number;
}

export interface ProviderItem {
  id: string;
  name: string;
  type: 'API' | 'Web';
  icon: string;
  description: string;
  tag: string;
  defaultModel: string;
  status: 'online' | 'standby' | 'ready';
}
