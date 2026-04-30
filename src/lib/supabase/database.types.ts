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
    PostgrestVersion: '14.5'
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          activity_type: string
          created_at: string | null
          entity_id: string
          entity_type: string
          id: string
          ip_address: unknown
          share_token: string | null
          user_agent: string | null
        }
        Insert: {
          activity_type: string
          created_at?: string | null
          entity_id: string
          entity_type: string
          id?: string
          ip_address?: unknown
          share_token?: string | null
          user_agent?: string | null
        }
        Update: {
          activity_type?: string
          created_at?: string | null
          entity_id?: string
          entity_type?: string
          id?: string
          ip_address?: unknown
          share_token?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          details: Json | null
          created_at: string | null
          entity_id: string
          entity_type: string
          entity_number: string | null
          id: string
          ip_address: unknown
          user_agent: string | null
          user_id: string
        }
        Insert: {
          action: string
          details?: Json | null
          created_at?: string | null
          entity_id: string
          entity_type: string
          entity_number?: string | null
          id?: string
          ip_address?: unknown
          user_agent?: string | null
          user_id: string
        }
        Update: {
          action?: string
          details?: Json | null
          created_at?: string | null
          entity_id?: string
          entity_type?: string
          entity_number?: string | null
          id?: string
          ip_address?: unknown
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      clients: {
        Row: {
          address: string | null
          city: string | null
          company: string | null
          country: string | null
          created_at: string | null
          email: string | null
          id: string
          is_active: boolean | null
          name: string
          notes: string | null
          phone: string | null
          postal_code: string | null
          state: string | null
          status: string
          tax_number: string | null
          updated_at: string | null
          user_id: string
          website: string | null
        }
        Insert: {
          address?: string | null
          city?: string | null
          company?: string | null
          country?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          notes?: string | null
          phone?: string | null
          postal_code?: string | null
          state?: string | null
          status?: string
          tax_number?: string | null
          updated_at?: string | null
          user_id: string
          website?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          company?: string | null
          country?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          notes?: string | null
          phone?: string | null
          postal_code?: string | null
          state?: string | null
          status?: string
          tax_number?: string | null
          updated_at?: string | null
          user_id?: string
          website?: string | null
        }
        Relationships: []
      }
      credit_notes: {
        Row: {
          amount: number
          client_email: string | null
          client_name: string
          created_at: string | null
          currency: string | null
          date: string
          id: string
          invoice_id: string | null
          issue_date: string
          line_items: Json
          notes: string | null
          number: string
          reason: string | null
          status: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          amount: number
          client_email?: string | null
          client_name: string
          created_at?: string | null
          currency?: string | null
          date?: string
          id?: string
          invoice_id?: string | null
          issue_date?: string
          line_items?: Json
          notes?: string | null
          number: string
          reason?: string | null
          status?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          client_email?: string | null
          client_name?: string
          created_at?: string | null
          currency?: string | null
          date?: string
          id?: string
          invoice_id?: string | null
          issue_date?: string
          line_items?: Json
          notes?: string | null
          number?: string
          reason?: string | null
          status?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'credit_notes_invoice_id_fkey'
            columns: ['invoice_id']
            isOneToOne: false
            referencedRelation: 'invoices'
            referencedColumns: ['id']
          },
        ]
      }
      invoice_items: {
        Row: {
          amount: number
          billing_type: string
          category: string
          description: string
          id: string
          invoice_id: string
          quantity: number
          tax_rate: number
          unit_price: number
        }
        Insert: {
          amount: number
          billing_type?: string
          category?: string
          description: string
          id?: string
          invoice_id: string
          quantity?: number
          tax_rate?: number
          unit_price: number
        }
        Update: {
          amount?: number
          billing_type?: string
          category?: string
          description?: string
          id?: string
          invoice_id?: string
          quantity?: number
          tax_rate?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: 'invoice_items_invoice_id_fkey'
            columns: ['invoice_id']
            isOneToOne: false
            referencedRelation: 'invoices'
            referencedColumns: ['id']
          },
        ]
      }
      invoices: {
        Row: {
          amount_due: number | null
          amount_paid: number | null
          attachments: Json | null
          client_address: string | null
          client_billing_address: string | null
          client_city: string | null
          client_company: string | null
          client_country: string | null
          client_email: string | null
          client_id: string | null
          client_name: string
          client_postal_code: string | null
          client_state: string | null
          created_at: string | null
          currency: string | null
          discount_amount: number | null
          discount_type: string | null
          discount_value: number | null
          due_date: string
          id: string
          is_recurring: boolean | null
          issue_date: string
          line_items: Json
          notes: string | null
          number: string
          overdue_since: string | null
          paid_at: string | null
          payment_instructions: string | null
          payment_method: string | null
          payment_reference: string | null
          recurring_end_date: string | null
          recurring_frequency: string | null
          share_token: string | null
          source_quotation_id: string | null
          status: string
          subtotal: number
          tax_amount: number | null
          tax_rate: number | null
          template_id: string | null
          terms_and_conditions: string | null
          total: number
          updated_at: string | null
          user_id: string
        }
        Insert: {
          amount_due?: number | null
          amount_paid?: number | null
          attachments?: Json | null
          client_address?: string | null
          client_billing_address?: string | null
          client_city?: string | null
          client_company?: string | null
          client_country?: string | null
          client_email?: string | null
          client_id?: string | null
          client_name: string
          client_postal_code?: string | null
          client_state?: string | null
          created_at?: string | null
          currency?: string | null
          discount_amount?: number | null
          discount_type?: string | null
          discount_value?: number | null
          due_date: string
          id?: string
          is_recurring?: boolean | null
          issue_date?: string
          line_items?: Json
          notes?: string | null
          number: string
          overdue_since?: string | null
          paid_at?: string | null
          payment_instructions?: string | null
          payment_method?: string | null
          payment_reference?: string | null
          recurring_end_date?: string | null
          recurring_frequency?: string | null
          sent_at?: string | null
          share_token?: string | null
          source_quotation_id?: string | null
          status?: string
          subtotal?: number
          tax_amount?: number | null
          tax_rate?: number | null
          template_id?: string | null
          terms_and_conditions?: string | null
          total?: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          amount_due?: number | null
          amount_paid?: number | null
          attachments?: Json | null
          client_address?: string | null
          client_billing_address?: string | null
          client_city?: string | null
          client_company?: string | null
          client_country?: string | null
          client_email?: string | null
          client_id?: string | null
          client_name?: string
          client_postal_code?: string | null
          client_state?: string | null
          created_at?: string | null
          currency?: string | null
          discount_amount?: number | null
          discount_type?: string | null
          discount_value?: number | null
          due_date?: string
          id?: string
          is_recurring?: boolean | null
          issue_date?: string
          line_items?: Json
          notes?: string | null
          number?: string
          overdue_since?: string | null
          paid_at?: string | null
          payment_instructions?: string | null
          payment_method?: string | null
          payment_reference?: string | null
          recurring_end_date?: string | null
          recurring_frequency?: string | null
          sent_at?: string | null
          share_token?: string | null
          source_quotation_id?: string | null
          status?: string
          subtotal?: number
          tax_amount?: number | null
          tax_rate?: number | null
          template_id?: string | null
          terms_and_conditions?: string | null
          total?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'invoices_client_id_fkey'
            columns: ['client_id']
            isOneToOne: false
            referencedRelation: 'clients'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'invoices_source_quotation_id_fkey'
            columns: ['source_quotation_id']
            isOneToOne: false
            referencedRelation: 'quotations'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'invoices_template_id_fkey'
            columns: ['template_id']
            isOneToOne: false
            referencedRelation: 'templates'
            referencedColumns: ['id']
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string | null
          id: string
          invoice_id: string
          method: string
          notes: string | null
          payment_date: string
          payment_method: string
          receipt_url: string | null
          reference: string | null
          user_id: string
        }
        Insert: {
          amount: number
          created_at?: string | null
          id?: string
          invoice_id: string
          method?: string
          notes?: string | null
          payment_date?: string
          payment_method: string
          receipt_url?: string | null
          reference?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: string
          invoice_id?: string
          method?: string
          notes?: string | null
          payment_date?: string
          payment_method?: string
          receipt_url?: string | null
          reference?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'payments_invoice_id_fkey'
            columns: ['invoice_id']
            isOneToOne: false
            referencedRelation: 'invoices'
            referencedColumns: ['id']
          },
        ]
      }
      profiles: {
        Row: {
          address: string | null
          city: string | null
          company_name: string | null
          country: string | null
          created_at: string | null
          currency: string | null
          email: string
          full_name: string
          id: string
          logo_url: string | null
          phone: string | null
          postal_code: string | null
          state: string | null
          tax_number: string | null
          updated_at: string | null
          website: string | null
        }
        Insert: {
          address?: string | null
          city?: string | null
          company_name?: string | null
          country?: string | null
          created_at?: string | null
          currency?: string | null
          email: string
          full_name: string
          id: string
          logo_url?: string | null
          phone?: string | null
          postal_code?: string | null
          state?: string | null
          tax_number?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          company_name?: string | null
          country?: string | null
          created_at?: string | null
          currency?: string | null
          email?: string
          full_name?: string
          id?: string
          logo_url?: string | null
          phone?: string | null
          postal_code?: string | null
          state?: string | null
          tax_number?: string | null
          updated_at?: string | null
          website?: string | null
        }
        Relationships: []
      }
      quotation_items: {
        Row: {
          amount: number
          billing_type: string
          category: string
          description: string
          id: string
          is_optional: boolean
          quantity: number
          quotation_id: string
          tax_rate: number
          unit_price: number
        }
        Insert: {
          amount: number
          billing_type?: string
          category?: string
          description: string
          id?: string
          is_optional?: boolean
          quantity?: number
          quotation_id: string
          tax_rate?: number
          unit_price: number
        }
        Update: {
          amount?: number
          billing_type?: string
          category?: string
          description?: string
          id?: string
          is_optional?: boolean
          quantity?: number
          quotation_id?: string
          tax_rate?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: 'quotation_items_quotation_id_fkey'
            columns: ['quotation_id']
            isOneToOne: false
            referencedRelation: 'quotations'
            referencedColumns: ['id']
          },
        ]
      }
      quotations: {
        Row: {
          accepted_at: string | null
          attachments: Json | null
          client_address: string | null
          client_city: string | null
          client_company: string | null
          client_country: string | null
          client_email: string | null
          client_id: string | null
          client_name: string
          client_postal_code: string | null
          client_state: string | null
          converted_invoice_id: string | null
          country_code: string | null
          created_at: string | null
          currency: string | null
          discount_amount: number | null
          discount_type: string | null
          discount_value: number | null
          id: string
          issue_date: string
          line_items: Json
          notes: string | null
          number: string
          rejected_at: string | null
          sections: Json | null
          sent_at: string | null
          share_token: string | null
          status: string
          subtotal: number
          tax_amount: number | null
          tax_rate: number | null
          template_id: string | null
          terms_and_conditions: string | null
          theme: Json | null
          total: number
          updated_at: string | null
          user_id: string
          valid_until: string
          version: number | null
          viewed_at: string | null
        }
        Insert: {
          accepted_at?: string | null
          attachments?: Json | null
          client_address?: string | null
          client_city?: string | null
          client_company?: string | null
          client_country?: string | null
          client_email?: string | null
          client_id?: string | null
          client_name: string
          client_postal_code?: string | null
          client_state?: string | null
          converted_invoice_id?: string | null
          country_code?: string | null
          created_at?: string | null
          currency?: string | null
          discount_amount?: number | null
          discount_type?: string | null
          discount_value?: number | null
          id?: string
          issue_date?: string
          line_items?: Json
          notes?: string | null
          number: string
          rejected_at?: string | null
          sections?: Json | null
          sent_at?: string | null
          share_token?: string | null
          status?: string
          subtotal?: number
          tax_amount?: number | null
          tax_rate?: number | null
          template_id?: string | null
          terms_and_conditions?: string | null
          theme?: Json | null
          total?: number
          updated_at?: string | null
          user_id: string
          valid_until: string
          version?: number | null
          viewed_at?: string | null
        }
        Update: {
          accepted_at?: string | null
          attachments?: Json | null
          client_address?: string | null
          client_city?: string | null
          client_company?: string | null
          client_country?: string | null
          client_email?: string | null
          client_id?: string | null
          client_name?: string
          client_postal_code?: string | null
          client_state?: string | null
          converted_invoice_id?: string | null
          country_code?: string | null
          created_at?: string | null
          currency?: string | null
          discount_amount?: number | null
          discount_type?: string | null
          discount_value?: number | null
          id?: string
          issue_date?: string
          line_items?: Json
          notes?: string | null
          number?: string
          rejected_at?: string | null
          sections?: Json | null
          sent_at?: string | null
          share_token?: string | null
          status?: string
          subtotal?: number
          tax_amount?: number | null
          tax_rate?: number | null
          template_id?: string | null
          terms_and_conditions?: string | null
          theme?: Json | null
          total?: number
          updated_at?: string | null
          user_id?: string
          valid_until?: string
          version?: number | null
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'quotations_client_id_fkey'
            columns: ['client_id']
            isOneToOne: false
            referencedRelation: 'clients'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'quotations_template_id_fkey'
            columns: ['template_id']
            isOneToOne: false
            referencedRelation: 'templates'
            referencedColumns: ['id']
          },
        ]
      }
      recurring_invoices: {
        Row: {
          client_id: string | null
          created_at: string | null
          currency: string | null
          discount_type: string | null
          discount_value: number | null
          due_date_offset: number | null
          end_date: string | null
          frequency: string
          id: string
          is_active: boolean | null
          issue_day_of_month: number | null
          last_generated_id: string | null
          line_items: Json
          next_due_date: string | null
          notes: string | null
          start_date: string
          status: string
          subtotal: number
          tax_rate: number | null
          template_data: Json
          terms_and_conditions: string | null
          total: number
          updated_at: string | null
          user_id: string
        }
        Insert: {
          client_id?: string | null
          created_at?: string | null
          currency?: string | null
          discount_type?: string | null
          discount_value?: number | null
          due_date_offset?: number | null
          end_date?: string | null
          frequency: string
          id?: string
          is_active?: boolean | null
          issue_day_of_month?: number | null
          last_generated_id?: string | null
          line_items?: Json
          next_due_date?: string | null
          notes?: string | null
          start_date: string
          status?: string
          subtotal?: number
          tax_rate?: number | null
          template_data?: Json
          terms_and_conditions?: string | null
          total?: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          client_id?: string | null
          created_at?: string | null
          currency?: string | null
          discount_type?: string | null
          discount_value?: number | null
          due_date_offset?: number | null
          end_date?: string | null
          frequency?: string
          id?: string
          is_active?: boolean | null
          issue_day_of_month?: number | null
          last_generated_id?: string | null
          line_items?: Json
          next_due_date?: string | null
          notes?: string | null
          start_date?: string
          status?: string
          subtotal?: number
          tax_rate?: number | null
          template_data?: Json
          terms_and_conditions?: string | null
          total?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'recurring_invoices_client_id_fkey'
            columns: ['client_id']
            isOneToOne: false
            referencedRelation: 'clients'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'recurring_invoices_last_generated_id_fkey'
            columns: ['last_generated_id']
            isOneToOne: false
            referencedRelation: 'invoices'
            referencedColumns: ['id']
          },
        ]
      }
      settings: {
        Row: {
          country_code: string
          created_at: string | null
          default_currency: string | null
          default_due_days: number
          default_invoice_terms: string | null
          default_payment_terms: number | null
          default_quotation_terms: string | null
          default_tax_rate: number | null
          default_validity_days: number
          email_signature: string | null
          footer_text: string | null
          id: string
          invoice_next_number: number | null
          invoice_prefix: string | null
          invoice_start_number: number
          late_fee_enabled: boolean | null
          late_fee_grace_days: number | null
          late_fee_percentage: number | null
          quotation_next_number: number | null
          quotation_prefix: string | null
          quotation_start_number: number
          quotation_validity_days: number | null
          reminder_enabled: boolean | null
          reminder_schedule: Json | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          country_code?: string
          created_at?: string | null
          default_currency?: string | null
          default_due_days?: number
          default_invoice_terms?: string | null
          default_payment_terms?: number | null
          default_quotation_terms?: string | null
          default_tax_rate?: number | null
          default_validity_days?: number
          email_signature?: string | null
          footer_text?: string | null
          id?: string
          invoice_next_number?: number | null
          invoice_prefix?: string | null
          invoice_start_number?: number
          late_fee_enabled?: boolean | null
          late_fee_grace_days?: number | null
          late_fee_percentage?: number | null
          quotation_next_number?: number | null
          quotation_prefix?: string | null
          quotation_start_number?: number
          quotation_validity_days?: number | null
          reminder_enabled?: boolean | null
          reminder_schedule?: Json | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          country_code?: string
          created_at?: string | null
          default_currency?: string | null
          default_due_days?: number
          default_invoice_terms?: string | null
          default_payment_terms?: number | null
          default_quotation_terms?: string | null
          default_tax_rate?: number | null
          default_validity_days?: number
          email_signature?: string | null
          footer_text?: string | null
          id?: string
          invoice_next_number?: number | null
          invoice_prefix?: string | null
          invoice_start_number?: number
          late_fee_enabled?: boolean | null
          late_fee_grace_days?: number | null
          late_fee_percentage?: number | null
          quotation_next_number?: number | null
          quotation_prefix?: string | null
          quotation_start_number?: number
          quotation_validity_days?: number | null
          reminder_enabled?: boolean | null
          reminder_schedule?: Json | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      share_tokens: {
        Row: {
          created_at: string
          entity_id: string
          entity_type: string
          expires_at: string | null
          id: string
          token: string
          user_id: string
        }
        Insert: {
          created_at?: string
          entity_id: string
          entity_type: string
          expires_at?: string | null
          id?: string
          token: string
          user_id: string
        }
        Update: {
          created_at?: string
          entity_id?: string
          entity_type?: string
          expires_at?: string | null
          id?: string
          token?: string
          user_id?: string
        }
        Relationships: []
      }
      templates: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          is_default: boolean | null
          is_system: boolean | null
          layout: Json
          name: string
          styles: Json | null
          thumbnail_url: string | null
          type: string
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_default?: boolean | null
          is_system?: boolean | null
          layout?: Json
          name: string
          styles?: Json | null
          thumbnail_url?: string | null
          type: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          is_default?: boolean | null
          is_system?: boolean | null
          layout?: Json
          name?: string
          styles?: Json | null
          thumbnail_url?: string | null
          type?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      convert_quotation_to_invoice: {
        Args: {
          p_due_date?: string
          p_issue_date?: string
          p_quotation_id: string
          p_user_id: string
        }
        Returns: string
      }
      expire_old_quotations: { Args: never; Returns: undefined }
      generate_document_number: {
        Args: { p_type: string; p_user_id: string }
        Returns: string
      }
      log_audit_entry: {
        Args: {
          p_action: string
          p_changes?: Json
          p_entity_id: string
          p_entity_type: string
          p_user_id: string
        }
        Returns: undefined
      }
      mark_overdue_invoices: { Args: never; Returns: undefined }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] &
        DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] &
        DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema['Enums']
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
