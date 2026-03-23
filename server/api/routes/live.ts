import { Express } from 'express';
import { asyncHandler } from '../../app/errorHandling';
import { liveSnapshotRepo } from '../../db/repositories/liveSnapshotRepo';
import { LiveSnapshotResponse } from '../../../shared/types/live';

const DEFAULT_ASSET_RETENTION_MINUTES = Number.parseInt(process.env.LIVE_ASSET_RETENTION_MINUTES || '20', 10);

export function setupLiveRoutes(app: Express) {
  app.get('/api/live/assets', asyncHandler(async (_req, res) => {
    const cutoff = new Date(Date.now() - DEFAULT_ASSET_RETENTION_MINUTES * 60_000).toISOString();
    res.json(liveSnapshotRepo.listAssets({ newerThan: cutoff }));
  }));

  app.get('/api/live/alerts', asyncHandler(async (_req, res) => {
    res.json(liveSnapshotRepo.listAlerts({ activeOnly: true }));
  }));

  app.get('/api/live/snapshot', asyncHandler(async (_req, res) => {
    const cutoff = new Date(Date.now() - DEFAULT_ASSET_RETENTION_MINUTES * 60_000).toISOString();
    const payload: LiveSnapshotResponse = {
      generatedAt: new Date().toISOString(),
      assets: liveSnapshotRepo.listAssets({ newerThan: cutoff }),
      alerts: liveSnapshotRepo.listAlerts({ activeOnly: true }),
    };
    res.json(payload);
  }));
}
