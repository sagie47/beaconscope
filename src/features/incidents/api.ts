import { Incident } from "@shared/types/incidents";
import { SignalEvent } from "@shared/types/events";
import { OperatorAction, OperatorActionType } from "@shared/types/operatorActions";
import { apiFetch } from '../../lib/runtimeConfig';

export async function fetchIncidents(): Promise<Incident[]> {
  const response = await apiFetch('/api/incidents');
  if (!response.ok) throw new Error('Failed to fetch incidents');
  return response.json();
}

export async function fetchIncident(id: string): Promise<Incident> {
  const response = await apiFetch(`/api/incidents/${id}`);
  if (!response.ok) throw new Error('Failed to fetch incident');
  return response.json();
}

export async function fetchIncidentEvents(id: string): Promise<SignalEvent[]> {
  const response = await apiFetch(`/api/incidents/${id}/events`);
  if (!response.ok) throw new Error('Failed to fetch incident events');
  return response.json();
}

export async function fetchRecentEvents(limit = 100): Promise<SignalEvent[]> {
  const response = await apiFetch(`/api/events/recent?limit=${limit}`);
  if (!response.ok) throw new Error('Failed to fetch recent events');
  return response.json();
}

export async function updateIncident(id: string, updates: { status?: string; notes?: string; assignedTo?: string }): Promise<Incident> {
  const response = await apiFetch(`/api/incidents/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  if (!response.ok) throw new Error('Failed to update incident');
  return response.json();
}

export async function fetchIncidentActions(id: string): Promise<OperatorAction[]> {
  const response = await apiFetch(`/api/incidents/${id}/actions`);
  if (!response.ok) throw new Error('Failed to fetch incident actions');
  return response.json();
}

export async function executeIncidentAction(
  id: string,
  input: {
    actionType: OperatorActionType;
    operatorId?: string;
    payload?: Record<string, unknown>;
  },
): Promise<{ success: true; action: OperatorAction }> {
  const response = await apiFetch(`/api/incidents/${id}/actions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error('Failed to execute operator action');
  }

  return response.json();
}
