export type HealthStatus = 'healthy' | 'degraded' | 'unhealthy';

export interface SystemHealthComponentDto {
  name: string;
  status: HealthStatus;
  message: string | null;
  lastCheck: string;
}

export interface PollingJobStatusDto {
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

export interface WebSocketStatsDto {
  connectedClients: number;
  totalBroadcasts: number;
  totalDelivered: number;
  totalDropped: number;
}

export interface SystemHealthResponseDto {
  overall: HealthStatus;
  components: SystemHealthComponentDto[];
  timestamp: string;
  polling: Record<string, PollingJobStatusDto>;
  websocket: WebSocketStatsDto;
  uptimeSeconds: number;
}
