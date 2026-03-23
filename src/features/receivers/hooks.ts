import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchReceivers, fetchSourceHealth, fetchSystemHealth } from './api';
import { useSocketSubscription } from '../connection/hooks';
import { WEBSOCKET_EVENTS } from "@shared/types/websocket";
import { ReceiverStation } from "@shared/types/receivers";
import { useConnectionStore } from '../connection/store';

const LIVE_REFETCH_MS = 15000;
const CONNECTED_REFETCH_MS = 60000;

export function useReceivers() {
  const queryClient = useQueryClient();
  const connectionStatus = useConnectionStore((state) => state.status);

  const query = useQuery({
    queryKey: ['receivers'],
    queryFn: fetchReceivers,
    refetchInterval: connectionStatus === 'connected' ? CONNECTED_REFETCH_MS : LIVE_REFETCH_MS,
    refetchOnWindowFocus: false,
  });

  useSocketSubscription((type, payload) => {
    if (type === WEBSOCKET_EVENTS.RECEIVER_UPDATED) {
      queryClient.setQueryData<ReceiverStation[]>(['receivers'], (old) => {
        if (!old) return [payload];
        const exists = old.find((r) => r.id === payload.id);
        if (exists) {
          return old.map((r) => (r.id === payload.id ? payload : r));
        }
        return [...old, payload];
      });
    }
  });

  return query;
}

export function useSystemHealth() {
  const connectionStatus = useConnectionStore((state) => state.status);

  return useQuery({
    queryKey: ['system-health'],
    queryFn: fetchSystemHealth,
    refetchInterval: connectionStatus === 'connected' ? CONNECTED_REFETCH_MS : LIVE_REFETCH_MS,
    refetchOnWindowFocus: false,
  });
}

export function useSourceHealth() {
  const connectionStatus = useConnectionStore((state) => state.status);

  return useQuery({
    queryKey: ['source-health'],
    queryFn: fetchSourceHealth,
    refetchInterval: connectionStatus === 'connected' ? CONNECTED_REFETCH_MS : LIVE_REFETCH_MS,
    refetchOnWindowFocus: false,
  });
}
