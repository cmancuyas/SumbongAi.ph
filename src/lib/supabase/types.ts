import type {
  AccountStatus,
  AdminAnnouncement,
  AdminBroadcast,
  AdminReport,
} from "@/lib/admin/types";
import type {
  DamageLevel,
  Earthquake,
  EarthquakeAlertLevel,
  EarthquakeDamageReport,
  EarthquakeReport,
  EarthquakeSource,
  FeltIntensity,
} from "@/lib/quake/types";
import type {
  FloodConfirmation,
  FloodLevel,
  FloodPhoto,
  FloodReport,
  FloodReportStatus,
} from "@/lib/flood/types";
import type {
  MarketCategory,
  MarketKind,
  MarketListingStatus,
} from "@/lib/market/types";
import type { ResponderKind, SosResponse } from "@/lib/respond/types";
import type {
  SosIncident,
  SosNotification,
  SosStatus,
  SosStatusEvent,
  SosType,
} from "@/lib/sos/types";

export type UserRole = "citizen" | "responder" | "admin";

export type Profile = {
  id: string;
  full_name: string;
  mobile_number: string | null;
  location: string;
  role: UserRole;
  responder_kind: ResponderKind | null;
  account_status: AccountStatus;
  seller_verified: boolean;
  avatar_url: string | null;
  barangay_id: string | null;
  created_at: string;
  updated_at: string;
};

type TableDef<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: TableDef<
        Profile,
        {
          id: string;
          full_name?: string;
          mobile_number?: string | null;
          location?: string;
          role?: UserRole;
          responder_kind?: ResponderKind | null;
          account_status?: AccountStatus;
          seller_verified?: boolean;
          avatar_url?: string | null;
          barangay_id?: string | null;
        },
        {
          full_name?: string;
          mobile_number?: string | null;
          location?: string;
          role?: UserRole;
          responder_kind?: ResponderKind | null;
          account_status?: AccountStatus;
          seller_verified?: boolean;
          avatar_url?: string | null;
          barangay_id?: string | null;
        }
      >;
      sos_incidents: TableDef<
        SosIncident,
        {
          reporter_id: string;
          type: SosType;
          status?: SosStatus;
          lat: number;
          lng: number;
          accuracy_m?: number | null;
          location_label?: string | null;
          notes?: string | null;
          assigned_responder_id?: string | null;
          notified_count?: number;
        },
        {
          type?: SosType;
          status?: SosStatus;
          lat?: number;
          lng?: number;
          accuracy_m?: number | null;
          location_label?: string | null;
          notes?: string | null;
          assigned_responder_id?: string | null;
          notified_count?: number;
        }
      >;
      sos_status_events: TableDef<
        SosStatusEvent,
        {
          incident_id: string;
          status: SosStatus;
          detail?: string | null;
          actor_id?: string | null;
        },
        {
          status?: SosStatus;
          detail?: string | null;
        }
      >;
      sos_notifications: TableDef<
        SosNotification,
        {
          incident_id: string;
          recipient_id: string;
          title: string;
          body: string;
          read_at?: string | null;
        },
        {
          read_at?: string | null;
        }
      >;
      sos_responses: TableDef<
        SosResponse,
        {
          incident_id: string;
          responder_id: string;
          action: SosResponse["action"];
        },
        {
          action?: SosResponse["action"];
        }
      >;
      announcements: TableDef<
        AdminAnnouncement,
        {
          title: string;
          body: string;
          source?: string;
          priority?: AdminAnnouncement["priority"];
          status?: AdminAnnouncement["status"];
          author_id?: string | null;
          barangay_id?: string | null;
          published_at?: string | null;
        },
        {
          title?: string;
          body?: string;
          source?: string;
          priority?: AdminAnnouncement["priority"];
          status?: AdminAnnouncement["status"];
          published_at?: string | null;
          barangay_id?: string | null;
        }
      >;
      emergency_broadcasts: TableDef<
        AdminBroadcast,
        {
          title: string;
          body: string;
          severity?: AdminBroadcast["severity"];
          audience?: AdminBroadcast["audience"];
          status?: AdminBroadcast["status"];
          reach_count?: number;
          author_id?: string | null;
          sent_at?: string | null;
        },
        {
          title?: string;
          body?: string;
          severity?: AdminBroadcast["severity"];
          audience?: AdminBroadcast["audience"];
          status?: AdminBroadcast["status"];
          reach_count?: number;
          sent_at?: string | null;
        }
      >;
      citizen_reports: TableDef<
        AdminReport,
        {
          type: SosType;
          title: string;
          address: string;
          summary?: string;
          reporter_name?: string;
          reporter_id?: string | null;
          status?: AdminReport["status"];
          incident_id?: string | null;
        },
        {
          type?: SosType;
          title?: string;
          address?: string;
          summary?: string;
          reporter_name?: string;
          status?: AdminReport["status"];
          incident_id?: string | null;
        }
      >;
      market_listings: TableDef<
        {
          id: string;
          seller_id: string;
          kind: MarketKind;
          category: MarketCategory;
          title: string;
          description: string;
          price_cents: number | null;
          location: string;
          images: string[];
          status: MarketListingStatus;
          created_at: string;
          updated_at: string;
        },
        {
          seller_id: string;
          kind: MarketKind;
          category: MarketCategory;
          title: string;
          description?: string;
          price_cents?: number | null;
          location?: string;
          images?: string[];
          status?: MarketListingStatus;
        },
        {
          title?: string;
          description?: string;
          price_cents?: number | null;
          location?: string;
          images?: string[];
          status?: MarketListingStatus;
        }
      >;
      market_threads: TableDef<
        {
          id: string;
          listing_id: string;
          buyer_id: string;
          seller_id: string;
          last_message: string | null;
          last_message_at: string | null;
          created_at: string;
        },
        {
          listing_id: string;
          buyer_id: string;
          seller_id: string;
          last_message?: string | null;
          last_message_at?: string | null;
        },
        {
          last_message?: string | null;
          last_message_at?: string | null;
        }
      >;
      market_messages: TableDef<
        {
          id: string;
          thread_id: string;
          sender_id: string;
          body: string;
          created_at: string;
        },
        {
          thread_id: string;
          sender_id: string;
          body: string;
        },
        {
          body?: string;
        }
      >;
      users: TableDef<
        {
          id: string;
          email: string | null;
          phone: string | null;
          last_seen_at: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          id: string;
          email?: string | null;
          phone?: string | null;
          last_seen_at?: string | null;
        },
        {
          email?: string | null;
          phone?: string | null;
          last_seen_at?: string | null;
        }
      >;
      roles: TableDef<
        {
          id: string;
          slug: UserRole;
          name: string;
          description: string | null;
          created_at: string;
        },
        {
          slug: UserRole;
          name: string;
          description?: string | null;
        },
        {
          slug?: UserRole;
          name?: string;
          description?: string | null;
        }
      >;
      user_roles: TableDef<
        {
          id: string;
          user_id: string;
          role_id: string;
          assigned_at: string;
          assigned_by: string | null;
        },
        {
          user_id: string;
          role_id: string;
          assigned_by?: string | null;
        },
        {
          role_id?: string;
          assigned_by?: string | null;
        }
      >;
      barangays: TableDef<
        {
          id: string;
          name: string;
          slug: string;
          city: string;
          province: string;
          lat: number | null;
          lng: number | null;
          captain_name: string | null;
          contact_number: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        },
        {
          name: string;
          slug: string;
          city?: string;
          province?: string;
          lat?: number | null;
          lng?: number | null;
          captain_name?: string | null;
          contact_number?: string | null;
          is_active?: boolean;
        },
        {
          name?: string;
          slug?: string;
          city?: string;
          province?: string;
          lat?: number | null;
          lng?: number | null;
          captain_name?: string | null;
          contact_number?: string | null;
          is_active?: boolean;
        }
      >;
      incidents: TableDef<
        {
          id: string;
          reporter_id: string;
          barangay_id: string | null;
          type: SosType;
          status: SosStatus;
          severity: "critical" | "moderate";
          title: string | null;
          notes: string | null;
          lat: number;
          lng: number;
          accuracy_m: number | null;
          location_label: string | null;
          assigned_responder_id: string | null;
          notified_count: number;
          resolved_at: string | null;
          created_at: string;
          updated_at: string;
        },
        {
          reporter_id: string;
          barangay_id?: string | null;
          type: SosType;
          status?: SosStatus;
          severity?: "critical" | "moderate";
          title?: string | null;
          notes?: string | null;
          lat: number;
          lng: number;
          accuracy_m?: number | null;
          location_label?: string | null;
          assigned_responder_id?: string | null;
          notified_count?: number;
          resolved_at?: string | null;
        },
        {
          barangay_id?: string | null;
          type?: SosType;
          status?: SosStatus;
          severity?: "critical" | "moderate";
          title?: string | null;
          notes?: string | null;
          lat?: number;
          lng?: number;
          accuracy_m?: number | null;
          location_label?: string | null;
          assigned_responder_id?: string | null;
          notified_count?: number;
          resolved_at?: string | null;
        }
      >;
      incident_updates: TableDef<
        {
          id: string;
          incident_id: string;
          actor_id: string | null;
          status: SosStatus | null;
          title: string | null;
          body: string | null;
          created_at: string;
        },
        {
          incident_id: string;
          actor_id?: string | null;
          status?: SosStatus | null;
          title?: string | null;
          body?: string | null;
        },
        {
          status?: SosStatus | null;
          title?: string | null;
          body?: string | null;
        }
      >;
      responders: TableDef<
        {
          id: string;
          user_id: string;
          barangay_id: string | null;
          kind: ResponderKind;
          unit_name: string | null;
          badge_number: string | null;
          is_active: boolean;
          on_duty: boolean;
          created_at: string;
          updated_at: string;
        },
        {
          user_id: string;
          barangay_id?: string | null;
          kind: ResponderKind;
          unit_name?: string | null;
          badge_number?: string | null;
          is_active?: boolean;
          on_duty?: boolean;
        },
        {
          barangay_id?: string | null;
          kind?: ResponderKind;
          unit_name?: string | null;
          badge_number?: string | null;
          is_active?: boolean;
          on_duty?: boolean;
        }
      >;
      responder_assignments: TableDef<
        {
          id: string;
          incident_id: string;
          responder_id: string;
          assigned_by: string | null;
          status:
            | "assigned"
            | "accepted"
            | "rejected"
            | "en_route"
            | "on_scene"
            | "completed";
          notes: string | null;
          assigned_at: string;
          accepted_at: string | null;
          completed_at: string | null;
        },
        {
          incident_id: string;
          responder_id: string;
          assigned_by?: string | null;
          status?:
            | "assigned"
            | "accepted"
            | "rejected"
            | "en_route"
            | "on_scene"
            | "completed";
          notes?: string | null;
        },
        {
          status?:
            | "assigned"
            | "accepted"
            | "rejected"
            | "en_route"
            | "on_scene"
            | "completed";
          notes?: string | null;
          accepted_at?: string | null;
          completed_at?: string | null;
        }
      >;
      marketplace_items: TableDef<
        {
          id: string;
          seller_id: string;
          barangay_id: string | null;
          kind: MarketKind;
          category: MarketCategory;
          title: string;
          description: string;
          price_cents: number | null;
          location: string;
          images: string[];
          status: MarketListingStatus;
          created_at: string;
          updated_at: string;
        },
        {
          seller_id: string;
          barangay_id?: string | null;
          kind: MarketKind;
          category: MarketCategory;
          title: string;
          description?: string;
          price_cents?: number | null;
          location?: string;
          images?: string[];
          status?: MarketListingStatus;
        },
        {
          barangay_id?: string | null;
          title?: string;
          description?: string;
          price_cents?: number | null;
          location?: string;
          images?: string[];
          status?: MarketListingStatus;
        }
      >;
      chats: TableDef<
        {
          id: string;
          kind: "marketplace" | "incident" | "direct";
          marketplace_item_id: string | null;
          incident_id: string | null;
          created_by: string;
          participant_id: string;
          last_message: string | null;
          last_message_at: string | null;
          created_at: string;
        },
        {
          kind?: "marketplace" | "incident" | "direct";
          marketplace_item_id?: string | null;
          incident_id?: string | null;
          created_by: string;
          participant_id: string;
          last_message?: string | null;
          last_message_at?: string | null;
        },
        {
          last_message?: string | null;
          last_message_at?: string | null;
        }
      >;
      messages: TableDef<
        {
          id: string;
          chat_id: string;
          sender_id: string;
          body: string;
          read_at: string | null;
          created_at: string;
        },
        {
          chat_id: string;
          sender_id: string;
          body: string;
          read_at?: string | null;
        },
        {
          body?: string;
          read_at?: string | null;
        }
      >;
      notifications: TableDef<
        {
          id: string;
          recipient_id: string;
          kind:
            | "incident_new"
            | "incident_update"
            | "responder_assigned"
            | "announcement"
            | "marketplace"
            | "system";
          title: string;
          body: string;
          incident_id: string | null;
          announcement_id: string | null;
          read_at: string | null;
          created_at: string;
        },
        {
          recipient_id: string;
          kind?:
            | "incident_new"
            | "incident_update"
            | "responder_assigned"
            | "announcement"
            | "marketplace"
            | "system";
          title: string;
          body: string;
          incident_id?: string | null;
          announcement_id?: string | null;
        },
        {
          read_at?: string | null;
        }
      >;
      emergency_contacts: TableDef<
        {
          id: string;
          kind: "personal" | "official";
          user_id: string | null;
          barangay_id: string | null;
          name: string;
          relationship: string | null;
          agency: string | null;
          phone: string;
          is_primary: boolean;
          created_at: string;
          updated_at: string;
        },
        {
          kind?: "personal" | "official";
          user_id?: string | null;
          barangay_id?: string | null;
          name: string;
          relationship?: string | null;
          agency?: string | null;
          phone: string;
          is_primary?: boolean;
        },
        {
          name?: string;
          relationship?: string | null;
          agency?: string | null;
          phone?: string;
          is_primary?: boolean;
          barangay_id?: string | null;
        }
      >;
      flood_reports: TableDef<
        Omit<FloodReport, "reporter_name">,
        {
          reporter_id: string;
          level: FloodLevel;
          status?: FloodReportStatus;
          description?: string;
          lat: number;
          lng: number;
          accuracy_m?: number | null;
          location_label?: string | null;
          confirmation_count?: number;
          photo_count?: number;
        },
        {
          level?: FloodLevel;
          status?: FloodReportStatus;
          description?: string;
          lat?: number;
          lng?: number;
          accuracy_m?: number | null;
          location_label?: string | null;
          confirmation_count?: number;
          photo_count?: number;
        }
      >;
      flood_photos: TableDef<
        FloodPhoto,
        {
          report_id: string;
          reporter_id: string;
          storage_path: string;
          public_url: string;
          sort_order?: number;
        },
        {
          storage_path?: string;
          public_url?: string;
          sort_order?: number;
        }
      >;
      flood_confirmations: TableDef<
        FloodConfirmation,
        {
          report_id: string;
          user_id: string;
        },
        Record<string, never>
      >;
      earthquakes: TableDef<
        Earthquake,
        {
          source: EarthquakeSource;
          source_event_id: string;
          magnitude: number;
          depth_km?: number | null;
          lat: number;
          lng: number;
          location_label: string;
          occurred_at: string;
          bulletin_url?: string | null;
          alert_level?: EarthquakeAlertLevel;
          felt_count?: number;
          damage_count?: number;
        },
        {
          magnitude?: number;
          depth_km?: number | null;
          lat?: number;
          lng?: number;
          location_label?: string;
          occurred_at?: string;
          bulletin_url?: string | null;
          alert_level?: EarthquakeAlertLevel;
          felt_count?: number;
          damage_count?: number;
        }
      >;
      earthquake_reports: TableDef<
        Omit<EarthquakeReport, "reporter_name">,
        {
          earthquake_id?: string | null;
          reporter_id: string;
          intensity: FeltIntensity;
          description?: string;
          lat: number;
          lng: number;
          accuracy_m?: number | null;
          location_label?: string | null;
        },
        {
          intensity?: FeltIntensity;
          description?: string;
        }
      >;
      earthquake_damage_reports: TableDef<
        Omit<EarthquakeDamageReport, "reporter_name">,
        {
          earthquake_id?: string | null;
          felt_report_id?: string | null;
          reporter_id: string;
          damage: DamageLevel;
          description?: string;
          lat: number;
          lng: number;
          location_label?: string | null;
        },
        {
          damage?: DamageLevel;
          description?: string;
        }
      >;
    };
    Views: Record<string, never>;
    Functions: {
      current_user_role: {
        Args: Record<string, never>;
        Returns: UserRole;
      };
      can_view_sos_incident: {
        Args: { target_id: string };
        Returns: boolean;
      };
      can_view_incident: {
        Args: { target_id: string };
        Returns: boolean;
      };
      is_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      is_staff: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      is_chat_participant: {
        Args: { target_id: string };
        Returns: boolean;
      };
      upsert_official_earthquake: {
        Args: {
          p_source: EarthquakeSource;
          p_source_event_id: string;
          p_magnitude: number;
          p_depth_km: number | null;
          p_lat: number;
          p_lng: number;
          p_location_label: string;
          p_occurred_at: string;
          p_bulletin_url: string | null;
          p_alert_level: EarthquakeAlertLevel;
        };
        Returns: string;
      };
    };
    Enums: {
      user_role: UserRole;
      sos_type: SosType;
      sos_status: SosStatus;
      responder_kind: ResponderKind;
      sos_response_action: SosResponse["action"];
      account_status: AccountStatus;
      announcement_priority: AdminAnnouncement["priority"];
      publish_status: AdminAnnouncement["status"];
      broadcast_severity: AdminBroadcast["severity"];
      broadcast_audience: AdminBroadcast["audience"];
      broadcast_status: AdminBroadcast["status"];
      report_status: AdminReport["status"];
      market_kind: MarketKind;
      market_category: MarketCategory;
      market_listing_status: MarketListingStatus;
      incident_severity: "critical" | "moderate";
      assignment_status:
        | "assigned"
        | "accepted"
        | "rejected"
        | "en_route"
        | "on_scene"
        | "completed";
      notification_kind:
        | "incident_new"
        | "incident_update"
        | "responder_assigned"
        | "announcement"
        | "marketplace"
        | "system";
      contact_kind: "personal" | "official";
      chat_kind: "marketplace" | "incident" | "direct";
      flood_level: FloodLevel;
      flood_report_status: FloodReportStatus;
      earthquake_source: EarthquakeSource;
      earthquake_alert_level: EarthquakeAlertLevel;
      earthquake_intensity: FeltIntensity;
      earthquake_damage: DamageLevel;
    };
    CompositeTypes: Record<string, never>;
  };
};
