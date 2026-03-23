import { LiveAlertSnapshot, LiveAssetSnapshot } from '../../../shared/types/live';
import { db } from '../client';

export class LiveSnapshotRepo {
  upsertAsset(snapshot: LiveAssetSnapshot) {
    db.prepare(`
      INSERT INTO live_assets (
        asset_id,
        asset_type,
        source,
        lat,
        lng,
        heading,
        speed,
        altitude,
        timestamp,
        metadata_json,
        updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(asset_id) DO UPDATE SET
        asset_type = excluded.asset_type,
        source = excluded.source,
        lat = excluded.lat,
        lng = excluded.lng,
        heading = excluded.heading,
        speed = excluded.speed,
        altitude = excluded.altitude,
        timestamp = excluded.timestamp,
        metadata_json = excluded.metadata_json,
        updated_at = excluded.updated_at
    `).run(
      snapshot.assetId,
      snapshot.assetType,
      snapshot.source,
      snapshot.lat,
      snapshot.lng,
      snapshot.heading ?? null,
      snapshot.speed ?? null,
      snapshot.altitude ?? null,
      snapshot.timestamp,
      snapshot.metadata ? JSON.stringify(snapshot.metadata) : null,
      new Date().toISOString(),
    );
  }

  listAssets(options?: { assetTypes?: string[]; newerThan?: string }): LiveAssetSnapshot[] {
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (options?.assetTypes?.length) {
      conditions.push(`asset_type IN (${options.assetTypes.map(() => '?').join(', ')})`);
      params.push(...options.assetTypes);
    }

    if (options?.newerThan) {
      conditions.push('timestamp >= ?');
      params.push(options.newerThan);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = db.prepare(`
      SELECT
        source,
        asset_id as assetId,
        asset_type as assetType,
        lat,
        lng,
        heading,
        speed,
        altitude,
        timestamp,
        metadata_json
      FROM live_assets
      ${whereClause}
      ORDER BY timestamp DESC
    `).all(...params) as Array<LiveAssetSnapshot & { metadata_json: string | null }>;

    return rows.map((row) => ({
      source: row.source,
      assetId: row.assetId,
      assetType: row.assetType,
      lat: row.lat,
      lng: row.lng,
      heading: row.heading,
      speed: row.speed,
      altitude: row.altitude,
      timestamp: row.timestamp,
      metadata: row.metadata_json ? JSON.parse(row.metadata_json) : undefined,
    }));
  }

  pruneAssetsOlderThan(cutoff: string): number {
    const result = db.prepare('DELETE FROM live_assets WHERE timestamp < ?').run(cutoff);
    return result.changes;
  }

  upsertAlert(alert: LiveAlertSnapshot) {
    db.prepare(`
      INSERT INTO live_alerts (
        alert_id,
        source,
        type,
        severity,
        certainty,
        urgency,
        headline,
        description,
        polygon_json,
        coordinates_json,
        timestamp,
        expires,
        updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(alert_id) DO UPDATE SET
        source = excluded.source,
        type = excluded.type,
        severity = excluded.severity,
        certainty = excluded.certainty,
        urgency = excluded.urgency,
        headline = excluded.headline,
        description = excluded.description,
        polygon_json = excluded.polygon_json,
        coordinates_json = excluded.coordinates_json,
        timestamp = excluded.timestamp,
        expires = excluded.expires,
        updated_at = excluded.updated_at
    `).run(
      alert.alertId,
      alert.source,
      alert.type,
      alert.severity,
      alert.certainty,
      alert.urgency,
      alert.headline,
      alert.description,
      alert.polygon ? JSON.stringify(alert.polygon) : null,
      alert.coordinates ? JSON.stringify(alert.coordinates) : null,
      alert.timestamp,
      alert.expires,
      new Date().toISOString(),
    );
  }

  listAlerts(options?: { activeOnly?: boolean }): LiveAlertSnapshot[] {
    const params: unknown[] = [];
    const whereClause = options?.activeOnly ? 'WHERE expires >= ?' : '';
    if (options?.activeOnly) {
      params.push(new Date().toISOString());
    }

    const rows = db.prepare(`
      SELECT
        source,
        alert_id as alertId,
        type,
        severity,
        certainty,
        urgency,
        headline,
        description,
        polygon_json,
        coordinates_json,
        timestamp,
        expires
      FROM live_alerts
      ${whereClause}
      ORDER BY timestamp DESC
    `).all(...params) as Array<LiveAlertSnapshot & { polygon_json: string | null; coordinates_json: string | null }>;

    return rows.map((row) => ({
      source: row.source,
      alertId: row.alertId,
      type: row.type,
      severity: row.severity,
      certainty: row.certainty,
      urgency: row.urgency,
      headline: row.headline,
      description: row.description,
      timestamp: row.timestamp,
      expires: row.expires,
      polygon: row.polygon_json ? JSON.parse(row.polygon_json) : undefined,
      coordinates: row.coordinates_json ? JSON.parse(row.coordinates_json) : undefined,
    }));
  }

  pruneAlertsExpiredBefore(cutoff: string): number {
    const result = db.prepare('DELETE FROM live_alerts WHERE expires < ?').run(cutoff);
    return result.changes;
  }
}

export const liveSnapshotRepo = new LiveSnapshotRepo();
