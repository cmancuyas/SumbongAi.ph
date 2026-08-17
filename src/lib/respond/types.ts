export const RESPONDER_KINDS = [
  "firefighter",
  "rescue_volunteer",
  "ambulance",
  "barangay",
] as const;

export type ResponderKind = (typeof RESPONDER_KINDS)[number];

export type SosResponseAction = "accepted" | "rejected";

export type SosResponse = {
  id: string;
  incident_id: string;
  responder_id: string;
  action: SosResponseAction;
  created_at: string;
};

export type ReporterInfo = {
  id: string;
  name: string;
  mobile: string | null;
};

export type ResponderIncident = {
  id: string;
  type: "ambulance" | "fire" | "police" | "flood" | "accident" | "other";
  severity: "critical" | "moderate";
  title: string;
  location: string;
  lat: number;
  lng: number;
  timestamp: string;
  status: "reported" | "assigned" | "en_route" | "on_scene" | "resolved";
  assigned_responder_id: string | null;
  reporter: ReporterInfo;
  myAction: SosResponseAction | null;
};

export type DispatchAction = "accept" | "reject" | "resolve" | "navigate";

export type RespondActor = {
  id: string;
  role: "responder" | "admin";
  name: string;
  responderKind: ResponderKind | null;
};

export function isResponderKind(value: string): value is ResponderKind {
  return (RESPONDER_KINDS as readonly string[]).includes(value);
}
