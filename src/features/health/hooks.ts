import { useQuery } from '@tanstack/react-query';
import { fetchSourceHealthSummary, fetchSystemHealth } from './api';

const REFRESH_INTERVAL_MS = 15000;

export function useSystemHealth() {
  return useQuery({
    queryKey: ['system-health'],
    queryFn: fetchSystemHealth,
    refetchInterval: REFRESH_INTERVAL_MS,
  });
}

export function useSourceHealthSummary() {
  return useQuery({
    queryKey: ['source-health-summary'],
    queryFn: fetchSourceHealthSummary,
    refetchInterval: REFRESH_INTERVAL_MS,
  });
}
