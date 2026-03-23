export interface LiveAssetSnapshot {
  source: string;
  assetId: string;
  assetType: 'vessel' | 'aircraft' | 'satellite' | 'ground';
  lat: number;
  lng: number;
  heading?: number;
  speed?: number;
  altitude?: number;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface LiveAlertSnapshot {
  source: string;
  alertId: string;
  type: string;
  severity: string;
  certainty: string;
  urgency: string;
  headline: string;
  description: string;
  polygon?: number[][][];
  coordinates?: [number, number];
  timestamp: string;
  expires: string;
}

export interface LiveSnapshotResponse {
  generatedAt: string;
  assets: LiveAssetSnapshot[];
  alerts: LiveAlertSnapshot[];
}
