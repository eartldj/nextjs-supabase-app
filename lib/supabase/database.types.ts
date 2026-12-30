export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      admins: {
        Row: {
          granted_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          granted_at?: string
          user_id: string
        }
        Update: {
          granted_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "admins_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      carpool_riders: {
        Row: {
          carpool_id: string
          event_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          carpool_id: string
          event_id: string
          user_id: string
        }
        Update: {
          carpool_id?: string
          event_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "carpool_riders_carpool_id_event_id_fkey"
            columns: ["carpool_id", "event_id"]
            isOneToOne: false
            referencedRelation: "carpools"
            referencedColumns: ["id", "event_id"]
          },
          {
            foreignKeyName: "carpool_riders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      carpools: {
        Row: {
          created_at: string
          departure_at: string
          departure_place: string
          driver_id: string
          event_id: string
          id: string
          seat_count: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          departure_at: string
          departure_place: string
          driver_id: string
          event_id: string
          id?: string
          seat_count: number
        }
        Update: {
          created_at?: string
          departure_at?: string
          departure_place?: string
          driver_id?: string
          event_id?: string
          id?: string
          seat_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "carpools_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "carpools_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_responses: {
        Row: {
          event_id: string
          responded_at: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          event_id: string
          responded_at?: string
          status: string
          user_id: string
        }
        Update: {
          event_id?: string
          responded_at?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_responses_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_responses_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          capacity: number | null
          created_at: string
          description: string | null
          group_id: string | null
          host_id: string
          id: string
          image_url: string | null
          invite_code: string
          location: string | null
          starts_at: string
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null
          created_at?: string
          description?: string | null
          group_id?: string | null
          host_id: string
          id?: string
          image_url?: string | null
          invite_code?: string
          location?: string | null
          starts_at: string
          status?: string
          title: string
        }
        Update: {
          capacity?: number | null
          created_at?: string
          description?: string | null
          group_id?: string | null
          host_id?: string
          id?: string
          image_url?: string | null
          invite_code?: string
          location?: string | null
          starts_at?: string
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_host_id_fkey"
            columns: ["host_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      group_members: {
        Row: {
          group_id: string
          joined_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          group_id: string
          joined_at?: string
          user_id: string
        }
        Update: {
          group_id?: string
          joined_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "group_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      groups: {
        Row: {
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          invite_code: string
          name: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          invite_code?: string
          name: string
          owner_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          invite_code?: string
          name?: string
          owner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "groups_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notices: {
        Row: {
          author_id: string
          content: string
          created_at: string
          event_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          content: string
          created_at?: string
          event_id: string
          id?: string
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string
          event_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notices_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notices_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          full_name: string | null
          id: string
          status: string
          suspended_at: string | null
          updated_at: string
          username: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email: string
          full_name?: string | null
          id: string
          status?: string
          suspended_at?: string | null
          updated_at?: string
          username?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string | null
          id?: string
          status?: string
          suspended_at?: string | null
          updated_at?: string
          username?: string | null
        }
        Relationships: []
      }
      settlement_accounts: {
        Row: {
          account_holder: string
          account_number: string
          bank_name: string
          settlement_id: string
        }
        ComputedFields: never
        Insert: {
          account_holder: string
          account_number: string
          bank_name: string
          settlement_id: string
        }
        Update: {
          account_holder?: string
          account_number?: string
          bank_name?: string
          settlement_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "settlement_accounts_settlement_id_fkey"
            columns: ["settlement_id"]
            isOneToOne: true
            referencedRelation: "settlements"
            referencedColumns: ["id"]
          },
        ]
      }
      settlement_items: {
        Row: {
          amount: number
          settlement_id: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          settlement_id: string
          status?: string
          user_id: string
        }
        Update: {
          amount?: number
          settlement_id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "settlement_items_settlement_id_fkey"
            columns: ["settlement_id"]
            isOneToOne: false
            referencedRelation: "settlements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "settlement_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      settlements: {
        Row: {
          carpool_id: string | null
          created_at: string
          event_id: string
          id: string
          title: string
          total_amount: number
          type: string
        }
        ComputedFields: never
        Insert: {
          carpool_id?: string | null
          created_at?: string
          event_id: string
          id?: string
          title: string
          total_amount: number
          type: string
        }
        Update: {
          carpool_id?: string | null
          created_at?: string
          event_id?: string
          id?: string
          title?: string
          total_amount?: number
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "settlements_carpool_id_fkey"
            columns: ["carpool_id"]
            isOneToOne: false
            referencedRelation: "carpools"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "settlements_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_cancel_event: { Args: { p_event_id: string }; Returns: undefined }
      admin_get_dashboard: {
        Args: Record<PropertyKey, never>
        Returns: {
          new_events_delta: number
          new_events_this_month: number
          ongoing_events: number
          total_events: number
          total_events_delta: number
          total_users: number
          total_users_delta: number
        }[]
      }
      admin_get_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          cancelled_count: number
          group_count: number
          monthly: Json
          past_count: number
          unpaid_count: number
          upcoming_count: number
        }[]
      }
      admin_list_events: {
        Args: { p_limit: number; p_offset: number }
        Returns: {
          attending_count: number
          can_cancel: boolean
          capacity: number
          created_at: string
          group_name: string
          host_name: string
          id: string
          image_url: string
          phase: string
          starts_at: string
          title: string
        }[]
      }
      admin_list_users: {
        Args: { p_limit: number; p_offset: number }
        Returns: {
          avatar_url: string
          can_suspend: boolean
          created_at: string
          display_name: string
          event_count: number
          group_count: number
          id: string
          is_self: boolean
          masked_email: string
          role: string
          status: string
        }[]
      }
      admin_restore_event: { Args: { p_event_id: string }; Returns: undefined }
      admin_set_user_status: {
        Args: { p_status: string; p_user_id: string }
        Returns: undefined
      }
      cancel_event: { Args: { p_event_id: string }; Returns: undefined }
      create_event: {
        Args: {
          p_capacity: number
          p_description: string
          p_group_id: string
          p_location: string
          p_starts_at: string
          p_title: string
        }
        Returns: string
      }
      create_group: {
        Args: { p_description: string; p_name: string }
        Returns: string
      }
      delete_group: { Args: { p_group_id: string }; Returns: undefined }
      get_event_invite_code: { Args: { p_event_id: string }; Returns: string }
      get_group_invite_code: { Args: { p_group_id: string }; Returns: string }
      get_group_invite_detail: {
        Args: { p_code: string }
        Returns: {
          description: string
          image_url: string
          member_count: number
          name: string
          owner_avatar_url: string
          owner_name: string
        }[]
      }
      get_invite_preview: {
        Args: { p_code: string }
        Returns: {
          kind: string
          starts_at: string
          title: string
        }[]
      }
      is_current_user_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      join_event_by_code:{ Args: { p_code: string }; Returns: string }
      join_group_by_code: { Args: { p_code: string }; Returns: string }
      list_event_attendance: {
        Args: { p_event_id: string }
        Returns: {
          display_name: string
          status: string
          user_id: string
        }[]
      }
      list_event_notices: {
        Args: { p_event_id: string }
        Returns: {
          author_id: string
          author_name: string
          content: string
          created_at: string
          event_id: string
          id: string
        }[]
      }
      list_group_members: {
        Args: { p_group_id: string }
        Returns: {
          display_name: string
          is_owner: boolean
          user_id: string
        }[]
      }
      regenerate_event_invite_code: {
        Args: { p_event_id: string }
        Returns: string
      }
      regenerate_group_invite_code: {
        Args: { p_group_id: string }
        Returns: string
      }
      save_settlement: {
        Args: {
          p_account_number: string
          p_bank: string
          p_event_id: string
          p_holder: string
          p_settlement_id: string
          p_targets: Json
          p_title: string
          p_total: number
        }
        Returns: string
      }
      set_event_response: {
        Args: { p_event_id: string; p_status: string }
        Returns: undefined
      }
      set_remittance_status: {
        Args: {
          p_amount: number
          p_settlement_id: string
          p_status: string
          p_user_id: string
        }
        Returns: undefined
      }
      update_event: {
        Args: {
          p_capacity: number
          p_description: string
          p_event_id: string
          p_location: string
          p_starts_at: string
          p_title: string
        }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
