export type { Profile, UserRole } from "@/lib/supabase/types";
export type {
  Announcement,
  CommunityUpdate,
  EmergencyReport,
  FeedSection,
  HomeFeedData,
  LostFoundItem,
} from "@/lib/feed-types";

export type IncidentType = "fire" | "flood" | "accident" | "crime";
export type Severity = "critical" | "moderate";
export type FilterKey = "all" | IncidentType;

export type IncidentStatus =
  | "reported"
  | "ai-verified"
  | "community-confirmed"
  | "dispatched"
  | "on-scene";

export type Incident = {
  id: string;
  type: IncidentType;
  title: string;
  address: string;
  city: string;
  distanceKm: number;
  reportedAt: string;
  severity: Severity;
  status: IncidentStatus;
  description: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  mapPosition: {
    x: number;
    y: number;
  };
  photos: string[];
  confirmations: {
    yes: number;
    no: number;
  };
  timeline: {
    id: string;
    label: string;
    detail: string;
    time: string;
    done: boolean;
  }[];
};

export type AppNotification = {
  id: string;
  type: IncidentType | "system";
  title: string;
  snippet: string;
  time: string;
  severity: Severity | "info";
  unread: boolean;
  incidentId?: string;
  href?: string;
};
