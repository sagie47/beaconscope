import { ReceiverStation } from "@shared/types/receivers";
import { apiFetch } from '../../lib/runtimeConfig';

export async function fetchReceivers(): Promise<ReceiverStation[]> {
  const response = await apiFetch('/api/receivers');
  if (!response.ok) throw new Error('Failed to fetch receivers');
  return response.json();
}
