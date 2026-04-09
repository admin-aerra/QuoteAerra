// ========================================
// Supabase Database Types
// ========================================
// These types should be generated from your Supabase schema.
// Run `npx supabase gen types typescript --project-id YOUR_PROJECT_ID`
// and replace this file with the output.
//
// For now, this is a minimal stub to satisfy TypeScript.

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
      profiles: {
        Row: {
          id: string
          email: string
          name: string
          company_name: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          name: string
          company_name?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          company_name?: string | null
          created_at?: string
          updated_at?: string
        }
      }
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
          status: string
          line_items: Json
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
          status?: string
          line_items?: Json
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
          status?: string
          line_items?: Json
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
      payments: {
        Row: {
          id: string
          invoice_id: string
          amount: number
          payment_date: string
          method: string
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          invoice_id: string
          amount: number
          payment_date: string
          method: string
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          invoice_id?: string
          amount?: number
          payment_date?: string
          method?: string
          notes?: string | null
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
          created_at?: string
          updated_at?: string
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
