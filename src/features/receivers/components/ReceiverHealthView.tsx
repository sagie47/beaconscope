import React from "react";
import { RECEIVER_STATUSES } from "../../../../shared/constants/statuses";
import { Activity, Clock, MapPin, Radio, RefreshCw, Signal, TriangleAlert, Wifi } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useReceivers } from "../hooks";
import { useSourceHealthSummary, useSystemHealth } from "../../health/hooks";
import { SourceHealthDto } from "@shared/types/sources";
import { PollingJobStatusDto, HealthStatus } from "@shared/types/health";

export function ReceiverHealthView() {
  const { data: receivers = [], isLoading, error } = useReceivers();
  const { data: systemHealth, isLoading: isHealthLoading, error: systemHealthError } = useSystemHealth();
  const { data: sourceHealth, isLoading: isSourceHealthLoading, error: sourceHealthError } = useSourceHealthSummary();

  if (error) {
    return <div className="p-8 hud-text-muted text-red-500">/ERROR_LOADING_RECEIVER_STATUS</div>;
  }

  if (isLoading) {
    return <div className="p-8 hud-text-muted">/LOADING_RECEIVER_STATUS...</div>;
  }

  return (
    <div className="p-6 h-full overflow-y-auto bg-black">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-sans font-medium text-zinc-100 tracking-widest uppercase">
            Receiver Infrastructure
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="w-1.5 h-1.5 bg-[#22c55e] block"></span>
            <span className="hud-text-muted text-[#22c55e]">/SYS_HEALTH_MONITOR</span>
          </div>
        </div>

        <section className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <SummaryCard
              label="System Status"
              value={systemHealth?.overall || (isHealthLoading ? "loading" : "unknown")}
              tone={healthTone(systemHealth?.overall)}
              helper={systemHealth ? `checked ${formatRelativeTimestamp(systemHealth.timestamp)}` : "control plane"}
            />
            <SummaryCard
              label="Sources"
              value={sourceHealth ? `${sourceHealth.healthySources}/${sourceHealth.totalSources}` : isSourceHealthLoading ? "..." : "n/a"}
              tone="text-[#22c55e]"
              helper={sourceHealth ? `${sourceHealth.degradedSources} degraded / ${sourceHealth.failedSources} failed` : "adapter summary"}
            />
            <SummaryCard
              label="WebSocket"
              value={systemHealth ? String(systemHealth.websocket.connectedClients) : isHealthLoading ? "..." : "n/a"}
              tone="text-[#38bdf8]"
              helper={systemHealth ? `${systemHealth.websocket.totalDelivered} delivered / ${systemHealth.websocket.totalDropped} dropped` : "client links"}
            />
            <SummaryCard
              label="Uptime"
              value={systemHealth ? formatUptime(systemHealth.uptimeSeconds) : isHealthLoading ? "..." : "n/a"}
              tone="text-zinc-100"
              helper={systemHealth ? `${activePollingJobs(systemHealth.polling)} polling jobs active` : "runtime"}
            />
          </div>
        </section>

        <section className="mb-8">
          <div className="flex items-center justify-between mb-4 gap-4">
            <div>
              <h2 className="text-sm font-mono uppercase tracking-[0.18em] text-zinc-100">
                Source Operations
              </h2>
              <div className="mt-1 text-[10px] font-mono uppercase tracking-[0.16em] text-[#666]">
                adapter runtime, polling backoff, and recent fetch health
              </div>
            </div>
            {(systemHealthError || sourceHealthError) && (
              <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-red-500">
                /PARTIAL_HEALTH_DATA_UNAVAILABLE
              </div>
            )}
          </div>

          {isSourceHealthLoading && !sourceHealth ? (
            <div className="hud-panel p-6 hud-text-muted">/LOADING_SOURCE_HEALTH...</div>
          ) : !sourceHealth ? (
            <div className="hud-panel p-6 hud-text-muted text-red-500">/SOURCE_HEALTH_UNAVAILABLE</div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {sourceHealth.sources.map((source) => (
                <SourceHealthCard
                  key={source.sourceName}
                  source={source}
                  polling={systemHealth?.polling[source.sourceName]}
                />
              ))}
            </div>
          )}
        </section>

        {systemHealth && (
          <section className="mb-8">
            <div className="flex items-center justify-between mb-4 gap-4">
              <div>
                <h2 className="text-sm font-mono uppercase tracking-[0.18em] text-zinc-100">
                  Control Plane
                </h2>
                <div className="mt-1 text-[10px] font-mono uppercase tracking-[0.16em] text-[#666]">
                  aggregate component health and websocket delivery
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {systemHealth.components.map((component) => (
                <div key={component.name} className="hud-panel p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-zinc-100">
                      {component.name}
                    </div>
                    <HealthBadge status={component.status} />
                  </div>
                  <div className="mt-3 text-[10px] font-mono text-zinc-400">
                    {component.message || "nominal"}
                  </div>
                  <div className="mt-3 text-[9px] font-mono uppercase tracking-[0.15em] text-[#666]">
                    checked {formatRelativeTimestamp(component.lastCheck)}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section>
          <div className="mb-4">
            <h2 className="text-sm font-mono uppercase tracking-[0.18em] text-zinc-100">
              Receiver Stations
            </h2>
            <div className="mt-1 text-[10px] font-mono uppercase tracking-[0.16em] text-[#666]">
              station heartbeat, packet delay, and geographic placement
            </div>
          </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {receivers.map((receiver) => (
            <div
              key={receiver.id}
              className="hud-panel p-6"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-sm font-mono uppercase tracking-[0.15em] text-zinc-100">
                    {receiver.stationName}
                  </h3>
                  <p className="text-[10px] font-mono text-[#666] mt-1">
                    ID: {receiver.stationCode}
                  </p>
                </div>
                <StatusBadge status={receiver.status} />
              </div>

              <div className="space-y-3 mt-6">
                <div className="flex items-center text-[11px] font-mono uppercase">
                  <MapPin className="w-3 h-3 text-[#666] mr-3" />
                  <span className="text-zinc-400 tracking-widest">{receiver.region}</span>
                  <span className="text-[#666] ml-auto">
                    {receiver.lat.toFixed(2)}, {receiver.lng.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center text-[11px] font-mono uppercase">
                  <Clock className="w-3 h-3 text-[#666] mr-3" />
                  <span className="text-zinc-400 tracking-widest">LAST_HEARTBEAT</span>
                  <span className="text-[#666] ml-auto">
                    {formatDistanceToNow(new Date(receiver.lastHeartbeatAt), {
                      addSuffix: true,
                    })}
                  </span>
                </div>

                <div className="flex items-center text-[11px] font-mono uppercase">
                  <Activity className="w-3 h-3 text-[#666] mr-3" />
                  <span className="text-zinc-400 tracking-widest">PACKET_DELAY</span>
                  <span
                    className={`ml-auto ${receiver.packetDelayMs > 100 ? "text-red-500" : "text-[#22c55e]"}`}
                  >
                    {receiver.packetDelayMs} MS
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
        </section>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors =
    {
      [RECEIVER_STATUSES.ONLINE]: "bg-[#111] text-[#22c55e] border-[#1f1f1f]",
      [RECEIVER_STATUSES.DEGRADED]: "bg-[#111] text-yellow-500 border-[#1f1f1f]",
      [RECEIVER_STATUSES.OFFLINE]: "bg-[#111] text-red-500 border-[#1f1f1f]",
    }[status] || "bg-black text-[#666] border-[#1f1f1f]";

  return (
    <span
      className={`px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest border ${colors}`}
    >
      {status}
    </span>
  );
}

function SummaryCard({
  label,
  value,
  helper,
  tone,
}: {
  label: string;
  value: string;
  helper: string;
  tone: string;
}) {
  return (
    <div className="hud-panel p-5">
      <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#666]">
        {label}
      </div>
      <div className={`mt-3 text-2xl font-mono uppercase ${tone}`}>{value}</div>
      <div className="mt-2 text-[9px] font-mono uppercase tracking-[0.14em] text-[#666]">
        {helper}
      </div>
    </div>
  );
}

function SourceHealthCard({
  source,
  polling,
}: {
  source: SourceHealthDto;
  polling?: PollingJobStatusDto;
}) {
  const effectiveStatus = deriveSourceStatus(source);

  return (
    <div className="hud-panel p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-zinc-100">
            {source.sourceName}
          </div>
          <div className="mt-1 text-[10px] font-mono uppercase tracking-[0.14em] text-[#666]">
            {polling ? "polling adapter" : "streaming or direct adapter"}
          </div>
        </div>
        <HealthBadge status={effectiveStatus} />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <MetricChip icon={<Signal className="w-3 h-3" />} label="Messages" value={String(source.messagesReceived)} />
        <MetricChip icon={<TriangleAlert className="w-3 h-3" />} label="Failures" value={String(source.consecutiveFailures)} />
        <MetricChip icon={<Clock className="w-3 h-3" />} label="Last Success" value={formatRelativeTimestamp(source.lastSuccessfulFetch)} />
        <MetricChip icon={<RefreshCw className="w-3 h-3" />} label="Poll Interval" value={polling ? `${Math.round(polling.intervalMs / 1000)}s` : "n/a"} />
      </div>

      <div className="mt-4 space-y-2 text-[10px] font-mono text-zinc-400">
        <DetailLine icon={<Radio className="w-3 h-3" />} label="Adapter state" value={source.status} />
        <DetailLine icon={<Activity className="w-3 h-3" />} label="Runs" value={polling ? String(polling.runCount) : "n/a"} />
        <DetailLine icon={<Wifi className="w-3 h-3" />} label="Backoff" value={polling?.backoffUntil ? formatRelativeTimestamp(polling.backoffUntil) : "clear"} />
        <DetailLine icon={<Clock className="w-3 h-3" />} label="Last run" value={polling?.lastRunAt ? formatRelativeTimestamp(polling.lastRunAt) : "n/a"} />
      </div>

      {source.lastError && (
        <div className="mt-4 border border-red-500/20 bg-red-500/5 px-3 py-2 text-[10px] font-mono text-red-400">
          {source.lastError}
        </div>
      )}
    </div>
  );
}

function MetricChip({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="border border-[#1f1f1f] bg-[#0b0b0b] px-3 py-2">
      <div className="flex items-center gap-2 text-[#666]">
        {icon}
        <span className="text-[9px] font-mono uppercase tracking-[0.14em]">{label}</span>
      </div>
      <div className="mt-1 text-[11px] font-mono uppercase text-zinc-100">
        {value}
      </div>
    </div>
  );
}

function DetailLine({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 uppercase tracking-[0.14em] text-[#666]">
        {icon}
        <span>{label}</span>
      </div>
      <span className="text-zinc-200 uppercase">{value}</span>
    </div>
  );
}

function HealthBadge({ status }: { status: HealthStatus | 'running' | 'error' | 'stopped' | 'starting' | 'stopping' }) {
  const colors =
    {
      healthy: "bg-[#111] text-[#22c55e] border-[#1f1f1f]",
      degraded: "bg-[#111] text-yellow-500 border-[#1f1f1f]",
      unhealthy: "bg-[#111] text-red-500 border-[#1f1f1f]",
      running: "bg-[#111] text-[#22c55e] border-[#1f1f1f]",
      error: "bg-[#111] text-red-500 border-[#1f1f1f]",
      stopped: "bg-black text-[#666] border-[#1f1f1f]",
      starting: "bg-[#111] text-[#38bdf8] border-[#1f1f1f]",
      stopping: "bg-[#111] text-zinc-400 border-[#1f1f1f]",
    }[status] || "bg-black text-[#666] border-[#1f1f1f]";

  return (
    <span className={`px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest border ${colors}`}>
      {status}
    </span>
  );
}

function deriveSourceStatus(source: SourceHealthDto): HealthStatus | 'running' | 'error' | 'stopped' | 'starting' | 'stopping' {
  if (source.status === 'running' && source.consecutiveFailures > 3) {
    return 'degraded';
  }
  if (source.status === 'error') {
    return 'unhealthy';
  }
  return source.status;
}

function formatRelativeTimestamp(value: string | null | undefined) {
  if (!value) {
    return 'never';
  }

  return formatDistanceToNow(new Date(value), { addSuffix: true });
}

function formatUptime(totalSeconds: number) {
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  if (days > 0) {
    return `${days}d ${hours}h`;
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

function activePollingJobs(polling: Record<string, PollingJobStatusDto>) {
  return Object.values(polling).filter((job) => job.running).length;
}

function healthTone(status: HealthStatus | undefined) {
  switch (status) {
    case 'healthy':
      return 'text-[#22c55e]';
    case 'degraded':
      return 'text-yellow-500';
    case 'unhealthy':
      return 'text-red-500';
    default:
      return 'text-zinc-100';
  }
}
