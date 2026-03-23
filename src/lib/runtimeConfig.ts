const DISABLED_VALUES = new Set(['0', 'false', 'off', 'disabled', 'none']);

function normalizeBaseUrl(rawValue: string | undefined): string | null {
  const trimmed = rawValue?.trim();
  if (!trimmed) {
    return null;
  }
  if (DISABLED_VALUES.has(trimmed.toLowerCase())) {
    return null;
  }
  return trimmed.replace(/\/+$/, '');
}

export function getApiBaseUrl(): string | null {
  return normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL);
}

export function buildApiUrl(pathname: string): string {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    return pathname;
  }

  return new URL(pathname, `${baseUrl}/`).toString();
}

export async function apiFetch(input: string, init?: RequestInit): Promise<Response> {
  return fetch(buildApiUrl(input), init);
}

export function getWebSocketUrl(): string | null {
  const rawWebSocketValue = import.meta.env.VITE_WS_URL?.trim();
  if (rawWebSocketValue && DISABLED_VALUES.has(rawWebSocketValue.toLowerCase())) {
    return null;
  }

  const explicitUrl = normalizeBaseUrl(import.meta.env.VITE_WS_URL);
  if (explicitUrl) {
    return explicitUrl;
  }

  const apiBaseUrl = getApiBaseUrl();
  if (apiBaseUrl) {
    const url = new URL(apiBaseUrl);
    url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
    url.pathname = '';
    url.search = '';
    url.hash = '';
    return url.toString().replace(/\/+$/, '');
  }

  if (typeof window === 'undefined') {
    return null;
  }

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}`;
}
