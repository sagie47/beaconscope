export type OperatorActionType =
  | "resolve"
  | "dismiss"
  | "escalate"
  | "mark_false_positive"
  | "mark_test"
  | "add_note"
  | "pin"
  | "acknowledge";

export interface OperatorAction {
  id: string;
  incidentId: string | null;
  actionType: OperatorActionType;
  operatorId: string | null;
  payload: Record<string, unknown> | null;
  createdAt: string;
}
