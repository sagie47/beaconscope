import React from "react";
import { RECEIVER_STATUSES } from "../../../../shared/constants/statuses";
import { Activity, AlertTriangle, CheckCircle2, Clock, MapPin, Radio, ServerCrash, ShieldAlert, Waves } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { RuntimeHealthStatus, SourceHealthItem } from "../api";
import { useReceivers, useSourceHealth, useSystemHealth } from "../hooks";

export function ReceiverHealthView() {
  const { data: receivers = [], isLoading, error } = useReceivers();
  const {
    data: systemHealth,
    isLoading: systemHealthLoading,
    error: systemHealthError,
  } = useSystemHealth();
  const {
    data: sourceHealth,
    isLoading: sourceHealthLoading,
    error: sourceHealthError,
  } = useSourceHealth();

  if (error && systemHealthError && sourceHealthError) {
    return <div className="p-8 hud-text-muted text-red-500">/ERROR_LOADING_RECEIVER_STATUS</div>;
  }

  if (isLoading && systemHealthLoading && sourceHealthLoading) {
    return <div className="p-8 hud-text-muted">/LOADING_RECEIVER_STATUS...</div>;
  }

  const components = systemHealth?.components ?? [];
  const websocket = systemHealth?.websocket;
  const pollingEntries = Object.entries(systemHealth?.polling ?? {});
  const degradedSources = sourceHealth?.degradedSources ?? 0;
  const failedSources = sourceHealth?.failedSources ?? 0;
  const activePollingJobs = pollingEntries.filter(([, job]) => job.running).length;
  const busiestSource = [...(sourceHealth?.sources ?? [])].sort(
    (left, right) => right.messagesReceived - left.messagesReceived,
  )[0];

  return (
    <div className="p-6 h-full overflow-y-auto bg-black">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="mb-6">
          <h1 className="text-2xl font-sans font-medium text-zinc-100 tracking-widest uppercase">
            Receiver Infrastructure
          </h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="w-1.5 h-1.5 bg-[#22c55e] block"></span>
            <span className="hud-text-muted text-[#22c55e]">/SYS_HEALTH_MONITOR</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <SummaryCard
            label="SYSTEM STATE"
            value={systemHealth?.overall ?? "unknown"}
            sublabel={`updated ${formatRelativeTime(systemHealth?.timestamp)}`}
            tone={healthTone(systemHealth?.overall)}
            icon={<ShieldAlert className="w-4 h-4" />}
          />
          <SummaryCard
            label="LIVE SOURCES"
            value={String(sourceHealth?.healthySources ?? 0)}
            sublabel={`${degradedSources} degraded // ${failedSources} failed`}
            tone={failedSources > 0 ? "danger" : degradedSources > 0 ? "warn" : "ok"}
            icon={<Radio className="w-4 h-4" />}
          />
          <SummaryCard
            label="WS DELIVERY"
            value={String(websocket?.connectedClients ?? 0)}
            sublabel={`${websocket?.totalDelivered ?? 0} delivered // ${websocket?.totalDropped ?? 0} dropped`}
            tone={(websocket?.totalDropped ?? 0) > 0 ? "warn" : "ok"}
            icon={<Waves className="w-4 h-4" />}
          />
          <SummaryCard
            label="POLLING JOBS"
            value={String(activePollingJobs)}
            sublabel={
              busiestSource
                ? `hot source ${busiestSource.sourceName.toUpperCase()} // ${busiestSource.messagesReceived} msgs`
                : "no adapter telemetry yet"
            }
            tone={pollingEntries.some(([, job]) => job.failureCount > 0) ? "warn" : "ok"}
            icon={<Activity className="w-4 h-4" />}
          />
        </div>

        <section className="hud-panel p-5">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-sm font-mono uppercase tracking-[0.18em] text-zinc-100">
                Runtime Health
              </h2>
              <p className="mt-1 text-[10px] font-mono uppercase tracking-[0.12em] text-[#666]">
                DB, adapter aggregate, websocket delivery, polling scheduler
              </p>
            </div>
            <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#666]">
              Uptime {formatUptime(systemHealth?.uptimeSeconds)}
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-[1.3fr_1fr] gap-4">
            <div className="space-y-3">
              {components.map((component) => (
                <div
                  key={component.name}
                  className="border border-[#1f1f1f] bg-[#0b0b0b] px-4 py-3 flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-zinc-100">
                      {component.name}
                    </div>
                    <div className="mt-2 text-[10px] font-mono text-[#666]">
                      {component.message ?? "Nominal"}
                    </div>
                  </div>
                  <div className="text-right">
                    <HealthBadge status={component.status} />
                    <div className="mt-2 text-[10px] font-mono text-[#666]">
                      {formatRelativeTime(component.lastCheck)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3">
              <MetricPanel
                label="Polling scheduler"
                value={`${activePollingJobs}/${pollingEntries.length} running`}
                detail={
                  pollingEntries.some(([, job]) => job.failureCount > 0)
                    ? `${pollingEntries.filter(([, job]) => job.failureCount > 0).length} jobs backing off`
                    : "No active backoff"
                }
              />
              <MetricPanel
                label="Websocket clients"
                value={String(websocket?.connectedClients ?? 0)}
                detail={`${websocket?.totalBroadcasts ?? 0} broadcasts since boot`}
              />
              <MetricPanel
                label="Delivery efficiency"
                value={formatDeliveryRate(websocket?.totalDelivered ?? 0, websocket?.totalDropped ?? 0)}
                detail={`${websocket?.totalDropped ?? 0} drops`}
              />
            </div>
          </div>
        </section>

        <section className="hud-panel p-5">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-sm font-mono uppercase tracking-[0.18em] text-zinc-100">
                Source Stream Status
              </h2>
              <p className="mt-1 text-[10px] font-mono uppercase tracking-[0.12em] text-[#666]">
                Live adapter fetch state, failure streaks, and recent success markers
              </p>
            </div>
            <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#666]">
              {sourceHealth?.totalSources ?? 0} configured
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {(sourceHealth?.sources ?? []).map((source) => (
              <SourceHealthCard key={source.sourceName} source={source} />
            ))}
            {!sourceHealth?.sources?.length && (
              <div className="border border-[#1f1f1f] bg-[#0b0b0b] px-4 py-5 text-[10px] font-mono uppercase tracking-[0.16em] text-[#666]">
                No source telemetry reported yet.
              </div>
            )}
          </div>
        </section>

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
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  sublabel,
  tone,
  icon,
}: {
  label: string;
  value: string;
  sublabel: string;
  tone: "ok" | "warn" | "danger" | "muted";
  icon: React.ReactNode;
}) {
  const toneClass =
    tone === "ok"
      ? "text-[#22c55e]"
      : tone === "warn"
        ? "text-yellow-400"
        : tone === "danger"
          ? "text-red-500"
          : "text-zinc-300";

  return (
    <div className="hud-panel p-4">
      <div className="flex items-center justify-between">
        <div className="hud-text-muted">{label}</div>
        <div className={toneClass}>{icon}</div>
      </div>
      <div className={`mt-4 text-2xl font-mono uppercase tracking-[0.14em] ${toneClass}`}>
        {value}
      </div>
      <div className="mt-2 text-[10px] font-mono uppercase tracking-[0.12em] text-[#666]">
        {sublabel}
      </div>
    </div>
  );
}

function MetricPanel({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="border border-[#1f1f1f] bg-[#0b0b0b] px-4 py-3">
      <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#666]">{label}</div>
      <div className="mt-2 text-lg font-mono uppercase tracking-[0.12em] text-zinc-100">{value}</div>
      <div className="mt-2 text-[10px] font-mono text-[#666]">{detail}</div>
    </div>
  );
}

function SourceHealthCard({ source }: { source: SourceHealthItem }) {
  const runningDegraded = source.status === "running" && source.consecutiveFailures > 3;
  const healthStatus: RuntimeHealthStatus =
    source.status === "error"
      ? "unhealthy"
      : runningDegraded
        ? "degraded"
        : source.status === "running"
          ? "healthy"
          : "degraded";

  return (
    <div className="border border-[#1f1f1f] bg-[#0b0b0b] px-4 py-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#666]">
            {source.sourceName}
          </div>
          <div className="mt-2 text-sm font-mono uppercase tracking-[0.14em] text-zinc-100">
            {source.status}
          </div>
        </div>
        <HealthBadge status={healthStatus} />
      </div>

      <div className="grid grid-cols-2 gap-3 mt-4">
        <DataPoint label="Last success" value={formatRelativeTime(source.lastSuccessfulFetch)} />
        <DataPoint label="Messages" value={source.messagesReceived.toLocaleString()} />
        <DataPoint label="Failure streak" value={String(source.consecutiveFailures)} />
        <DataPoint label="Mode" value={source.status === "running" ? "live" : "attention"} />
      </div>

      <div className="mt-4 border-t border-[#1f1f1f] pt-3">
        <div className="text-[9px] font-mono uppercase tracking-[0.16em] text-[#666]">
          Last error
        </div>
        <div className="mt-2 text-[10px] font-mono leading-5 text-zinc-400 break-words">
          {source.lastError ?? "No current error"}
        </div>
      </div>
    </div>
  );
}

function DataPoint({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-[#1a1a1a] bg-black/40 px-3 py-2">
      <div className="text-[8px] font-mono uppercase tracking-[0.16em] text-[#666]">{label}</div>
      <div className="mt-1 text-[11px] font-mono uppercase tracking-[0.1em] text-zinc-100">{value}</div>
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

function HealthBadge({ status }: { status: RuntimeHealthStatus }) {
  const config = {
    healthy: {
      className: "bg-[#111] text-[#22c55e] border-[#1f1f1f]",
      icon: <CheckCircle2 className="w-3 h-3" />,
    },
    degraded: {
      className: "bg-[#111] text-yellow-400 border-[#1f1f1f]",
      icon: <AlertTriangle className="w-3 h-3" />,
    },
    unhealthy: {
      className: "bg-[#111] text-red-500 border-[#1f1f1f]",
      icon: <ServerCrash className="w-3 h-3" />,
    },
  }[status];

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono uppercase tracking-widest border ${config.className}`}
    >
      {config.icon}
      {status}
    </span>
  );
}

function healthTone(status: RuntimeHealthStatus | undefined): "ok" | "warn" | "danger" | "muted" {
  if (status === "healthy") return "ok";
  if (status === "degraded") return "warn";
  if (status === "unhealthy") return "danger";
  return "muted";
}

function formatRelativeTime(value?: string | null) {
  if (!value) {
    return "never";
  }

  try {
    return formatDistanceToNow(new Date(value), { addSuffix: true });
  } catch {
    return "unknown";
  }
}

function formatUptime(seconds?: number) {
  if (!seconds || seconds < 0) {
    return "n/a";
  }
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours === 0) return `${minutes}m`;
  return `${hours}h ${minutes}m`;
}

function formatDeliveryRate(delivered: number, dropped: number) {
  const total = delivered + dropped;
  if (total === 0) {
    return "n/a";
  }
  return `${((delivered / total) * 100).toFixed(1)}%`;
}
