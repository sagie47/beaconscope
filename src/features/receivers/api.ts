import { ReceiverStation } from "@shared/types/receivers";
import { apiFetch } from '../../lib/runtimeConfig';

export type RuntimeHealthStatus = 'healthy' | 'degraded' | 'unhealthy';

export interface SystemHealthComponent {
  name: string;
  status: RuntimeHealthStatus;
  message: string | null;
  lastCheck: string;
}

export interface PollingJobStatus {
  running: boolean;
  intervalMs: number;
  timeoutMs: number;
  runCount: number;
  failureCount: number;
  skippedRuns: number;
  backoffUntil: string | null;
  lastError: string | null;
  lastRunAt: string | null;
  lastSuccessAt: string | null;
  lastDurationMs: number | null;
}

export interface WebSocketStats {
  connectedClients: number;
  totalBroadcasts: number;
  totalDelivered: number;
  totalDropped: number;
}

export interface SystemHealthResponse {
  overall: RuntimeHealthStatus;
  components: SystemHealthComponent[];
  timestamp: string;
  polling: Record<string, PollingJobStatus>;
  websocket: WebSocketStats;
  uptimeSeconds: number;
}

export interface SourceHealthItem {
  sourceName: string;
  status: 'stopped' | 'starting' | 'running' | 'stopping' | 'error';
  lastSuccessfulFetch: string | null;
  lastError: string | null;
  consecutiveFailures: number;
  messagesReceived: number;
}

export interface SourceHealthResponse {
  totalSources: number;
  healthySources: number;
  degradedSources: number;
  failedSources: number;
  stoppedSources: number;
  sources: SourceHealthItem[];
}

export async function fetchReceivers(): Promise<ReceiverStation[]> {
  const response = await apiFetch('/api/receivers');
  if (!response.ok) throw new Error('Failed to fetch receivers');
  return response.json();
}

export async function fetchSystemHealth(): Promise<SystemHealthResponse> {
  const response = await apiFetch('/api/health');
  if (!response.ok) throw new Error('Failed to fetch system health');
  return response.json();
}

export async function fetchSourceHealth(): Promise<SourceHealthResponse> {
  const response = await apiFetch('/api/health/sources');
  if (!response.ok) throw new Error('Failed to fetch source health');
  return response.json();
}
