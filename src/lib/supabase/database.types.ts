// ========================================
// Supabase Database Types
// ========================================
// Auto-generated from Supabase schema.
// To regenerate: npx supabase gen types typescript --project-id YOUR_PROJECT_ID

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      clients: {
        Row: {
          id: string
          user_id: string
          name: string
          company: string
          email: string | null
          phone: string | null
          address: string | null
          tax_number: string | null
          notes: string | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          company: string
          email?: string | null
          phone?: string | null
          address?: string | null
          tax_number?: string | null
          notes?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          company?: string
          email?: string | null
          phone?: string | null
          address?: string | null
          tax_number?: string | null
          notes?: string | null
          status?: string
          created_at?: string
          updated_at?: string
        }
      }
      quotations: {
        Row: {
          id: string
          user_id: string
          number: string
          client_id: string | null
          client_name: string
          client_email: string | null
          client_address: string | null
          issue_date: string
          valid_until: string
          subtotal: number
          discount_type: string | null
          discount_value: number
          tax_rate: number
          tax_amount: number
          total: number
          currency: string
          country_code: string
          status: string
          line_items: Json
          sections: Json
          theme: Json
          notes: string | null
          terms_and_conditions: string | null
          share_token: string | null
          sent_at: string | null
          viewed_at: string | null
          accepted_at: string | null
          rejected_at: string | null
          version: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          number: string
          client_id?: string | null
          client_name: string
          client_email?: string | null
          client_address?: string | null
          issue_date?: string
          valid_until: string
          subtotal?: number
          discount_type?: string | null
          discount_value?: number
          tax_rate?: number
          tax_amount?: number
          total?: number
          currency?: string
          country_code?: string
          status?: string
          line_items?: Json
          sections?: Json
          notes?: string | null
          terms_and_conditions?: string | null
          share_token?: string | null
          sent_at?: string | null
          viewed_at?: string | null
          accepted_at?: string | null
          rejected_at?: string | null
          version?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          number?: string
          client_id?: string | null
          client_name?: string
          client_email?: string | null
          client_address?: string | null
          issue_date?: string
          valid_until?: string
          subtotal?: number
          discount_type?: string | null
          discount_value?: number
          tax_rate?: number
          tax_amount?: number
          total?: number
          currency?: string
          country_code?: string
          status?: string
          line_items?: Json
          sections?: Json
          notes?: string | null
          terms_and_conditions?: string | null
          share_token?: string | null
          sent_at?: string | null
          viewed_at?: string | null
          accepted_at?: string | null
          rejected_at?: string | null
          version?: number
          created_at?: string
          updated_at?: string
        }
      }
      quotation_items: {
        Row: {
          id: string
          quotation_id: string
          description: string
          quantity: number
          unit_price: number
          tax_rate: number
          amount: number
        }
        Insert: {
          id?: string
          quotation_id: string
          description: string
          quantity?: number
          unit_price: number
          tax_rate?: number
          amount: number
        }
        Update: {
          id?: string
          quotation_id?: string
          description?: string
          quantity?: number
          unit_price?: number
          tax_rate?: number
          amount?: number
        }
      }
      invoices: {
        Row: {
          id: string
          user_id: string
          number: string
          client_id: string | null
          client_name: string
          client_email: string | null
          client_address: string | null
          issue_date: string
          due_date: string
          subtotal: number
          discount_type: string | null
          discount_value: number
          tax_rate: number
          tax_amount: number
          total: number
          amount_paid: number
          currency: string
          status: string
          line_items: Json
          notes: string | null
          terms_and_conditions: string | null
          share_token: string | null
          sent_at: string | null
          paid_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          number: string
          client_id?: string | null
          client_name: string
          client_email?: string | null
          client_address?: string | null
          issue_date?: string
          due_date: string
          subtotal?: number
          discount_type?: string | null
          discount_value?: number
          tax_rate?: number
          tax_amount?: number
          total?: number
          amount_paid?: number
          currency?: string
          status?: string
          line_items?: Json
          notes?: string | null
          terms_and_conditions?: string | null
          share_token?: string | null
          sent_at?: string | null
          paid_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          number?: string
          client_id?: string | null
          client_name?: string
          client_email?: string | null
          client_address?: string | null
          issue_date?: string
          due_date?: string
          subtotal?: number
          discount_type?: string | null
          discount_value?: number
          tax_rate?: number
          tax_amount?: number
          total?: number
          amount_paid?: number
          currency?: string
          status?: string
          line_items?: Json
          notes?: string | null
          terms_and_conditions?: string | null
          share_token?: string | null
          sent_at?: string | null
          paid_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      invoice_items: {
        Row: {
          id: string
          invoice_id: string
          description: string
          quantity: number
          unit_price: number
          tax_rate: number
          amount: number
        }
        Insert: {
          id?: string
          invoice_id: string
          description: string
          quantity?: number
          unit_price: number
          tax_rate?: number
          amount: number
        }
        Update: {
          id?: string
          invoice_id?: string
          description?: string
          quantity?: number
          unit_price?: number
          tax_rate?: number
          amount?: number
        }
      }
      payments: {
        Row: {
          id: string
          invoice_id: string
          user_id: string
          amount: number
          payment_date: string
          method: string
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          invoice_id: string
          user_id: string
          amount: number
          payment_date?: string
          method: string
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          invoice_id?: string
          user_id?: string
          amount?: number
          payment_date?: string
          method?: string
          notes?: string | null
          created_at?: string
        }
      }
      recurring_invoices: {
        Row: {
          id: string
          user_id: string
          client_id: string
          frequency: string
          start_date: string
          end_date: string | null
          next_due_date: string
          status: string
          template_data: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          client_id: string
          frequency?: string
          start_date: string
          end_date?: string | null
          next_due_date: string
          status?: string
          template_data?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          client_id?: string
          frequency?: string
          start_date?: string
          end_date?: string | null
          next_due_date?: string
          status?: string
          template_data?: Json
          created_at?: string
          updated_at?: string
        }
      }
      credit_notes: {
        Row: {
          id: string
          user_id: string
          invoice_id: string
          amount: number
          reason: string
          notes: string | null
          status: string
          date: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          invoice_id: string
          amount: number
          reason: string
          notes?: string | null
          status?: string
          date?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          invoice_id?: string
          amount?: number
          reason?: string
          notes?: string | null
          status?: string
          date?: string
          created_at?: string
          updated_at?: string
        }
      }
      templates: {
        Row: {
          id: string
          user_id: string
          name: string
          type: string
          description: string | null
          is_default: boolean
          is_system: boolean
          preview_url: string | null
          content: Json
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          type: string
          description?: string | null
          is_default?: boolean
          is_system?: boolean
          preview_url?: string | null
          content?: Json
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          type?: string
          description?: string | null
          is_default?: boolean
          is_system?: boolean
          preview_url?: string | null
          content?: Json
          created_at?: string
        }
      }
      settings: {
        Row: {
          id: string
          user_id: string
          quotation_prefix: string
          invoice_prefix: string
          quotation_start_number: number
          invoice_start_number: number
          default_validity_days: number
          default_due_days: number
          default_currency: string
          default_tax_rate: number
          default_quotation_terms: string | null
          default_invoice_terms: string | null
          company_name: string | null
          company_logo: string | null
          country_code: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          quotation_prefix?: string
          invoice_prefix?: string
          quotation_start_number?: number
          invoice_start_number?: number
          default_validity_days?: number
          default_due_days?: number
          default_currency?: string
          default_tax_rate?: number
          default_quotation_terms?: string | null
          default_invoice_terms?: string | null
          company_name?: string | null
          company_logo?: string | null
          country_code?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          quotation_prefix?: string
          invoice_prefix?: string
          quotation_start_number?: number
          invoice_start_number?: number
          default_validity_days?: number
          default_due_days?: number
          default_currency?: string
          default_tax_rate?: number
          default_quotation_terms?: string | null
          default_invoice_terms?: string | null
          company_name?: string | null
          company_logo?: string | null
          country_code?: string
          created_at?: string
          updated_at?: string
        }
      }
      audit_logs: {
        Row: {
          id: string
          user_id: string
          entity_type: string
          entity_id: string
          entity_number: string | null
          action: string
          details: Json | null
          ip_address: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          entity_type: string
          entity_id: string
          entity_number?: string | null
          action: string
          details?: Json | null
          ip_address?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          entity_type?: string
          entity_id?: string
          entity_number?: string | null
          action?: string
          details?: Json | null
          ip_address?: string | null
          created_at?: string
        }
      }
      share_tokens: {
        Row: {
          id: string
          user_id: string
          entity_type: string
          entity_id: string
          token: string
          expires_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          entity_type: string
          entity_id: string
          token: string
          expires_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          entity_type?: string
          entity_id?: string
          token?: string
          expires_at?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
