import { LiveSnapshotResponse } from '@shared/types/live';
import { apiFetch } from '../../lib/runtimeConfig';

export async function fetchLiveSnapshot(): Promise<LiveSnapshotResponse> {
  const response = await apiFetch('/api/live/snapshot');
  if (!response.ok) {
    throw new Error('Failed to fetch live snapshot');
  }
  return response.json();
}
