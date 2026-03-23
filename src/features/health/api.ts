import { SystemHealthResponseDto } from '@shared/types/health';
import { SourceHealthSummaryDto } from '@shared/types/sources';

async function readJson<T>(response: Response, fallbackMessage: string): Promise<T> {
  let data: T | null = null;
  try {
    data = await response.json();
  } catch {
    if (!response.ok) {
      throw new Error(fallbackMessage);
    }
  }

  if (data) {
    return data;
  }

  throw new Error(fallbackMessage);
}

export async function fetchSystemHealth(): Promise<SystemHealthResponseDto> {
  const response = await fetch('/api/health');
  return readJson<SystemHealthResponseDto>(response, 'Failed to fetch system health');
}

export async function fetchSourceHealthSummary(): Promise<SourceHealthSummaryDto> {
  const response = await fetch('/api/health/sources');
  return readJson<SourceHealthSummaryDto>(response, 'Failed to fetch source health');
}
