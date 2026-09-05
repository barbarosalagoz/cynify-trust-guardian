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
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      action_comments: {
        Row: {
          action_id: string
          author_user_id: string
          body: string
          created_at: string
          deleted_at: string | null
          edited_at: string | null
          id: string
          organization_id: string
        }
        Insert: {
          action_id: string
          author_user_id: string
          body: string
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          id?: string
          organization_id: string
        }
        Update: {
          action_id?: string
          author_user_id?: string
          body?: string
          created_at?: string
          deleted_at?: string | null
          edited_at?: string | null
          id?: string
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "action_comments_action_id_fkey"
            columns: ["action_id"]
            isOneToOne: false
            referencedRelation: "remediation_actions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "action_comments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_systems: {
        Row: {
          ai_act_classification: string | null
          ai_act_role: string | null
          automated_decision: boolean
          business_owner: string | null
          business_purpose: string
          classification_review_status: Database["public"]["Enums"]["legal_review_status"]
          countries_of_use: string[]
          created_at: string
          created_by: string
          data_categories: string[]
          data_residency: string[]
          departments: string[]
          deployment_model: string | null
          human_oversight: string | null
          id: string
          last_reviewed_at: string | null
          model_name: string | null
          model_version: string | null
          name: string
          next_review_at: string | null
          organization_id: string
          processes_confidential_data: boolean
          processes_personal_data: boolean
          processes_special_category_data: boolean
          provider_name: string | null
          provider_trains_on_input: string
          retention_configuration: string | null
          status: Database["public"]["Enums"]["ai_system_status"]
          subprocessors: Json
          technical_owner: string | null
          updated_at: string
          user_population: string | null
          vendor_id: string | null
        }
        Insert: {
          ai_act_classification?: string | null
          ai_act_role?: string | null
          automated_decision?: boolean
          business_owner?: string | null
          business_purpose: string
          classification_review_status?: Database["public"]["Enums"]["legal_review_status"]
          countries_of_use?: string[]
          created_at?: string
          created_by: string
          data_categories?: string[]
          data_residency?: string[]
          departments?: string[]
          deployment_model?: string | null
          human_oversight?: string | null
          id?: string
          last_reviewed_at?: string | null
          model_name?: string | null
          model_version?: string | null
          name: string
          next_review_at?: string | null
          organization_id: string
          processes_confidential_data?: boolean
          processes_personal_data?: boolean
          processes_special_category_data?: boolean
          provider_name?: string | null
          provider_trains_on_input?: string
          retention_configuration?: string | null
          status?: Database["public"]["Enums"]["ai_system_status"]
          subprocessors?: Json
          technical_owner?: string | null
          updated_at?: string
          user_population?: string | null
          vendor_id?: string | null
        }
        Update: {
          ai_act_classification?: string | null
          ai_act_role?: string | null
          automated_decision?: boolean
          business_owner?: string | null
          business_purpose?: string
          classification_review_status?: Database["public"]["Enums"]["legal_review_status"]
          countries_of_use?: string[]
          created_at?: string
          created_by?: string
          data_categories?: string[]
          data_residency?: string[]
          departments?: string[]
          deployment_model?: string | null
          human_oversight?: string | null
          id?: string
          last_reviewed_at?: string | null
          model_name?: string | null
          model_version?: string | null
          name?: string
          next_review_at?: string | null
          organization_id?: string
          processes_confidential_data?: boolean
          processes_personal_data?: boolean
          processes_special_category_data?: boolean
          provider_name?: string | null
          provider_trains_on_input?: string
          retention_configuration?: string | null
          status?: Database["public"]["Enums"]["ai_system_status"]
          subprocessors?: Json
          technical_owner?: string | null
          updated_at?: string
          user_population?: string | null
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_systems_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_systems_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_categories: {
        Row: {
          description: Json
          id: string
          key: string
          position: number
          template_id: string
          title: Json
          weight: number
        }
        Insert: {
          description?: Json
          id?: string
          key: string
          position: number
          template_id: string
          title: Json
          weight: number
        }
        Update: {
          description?: Json
          id?: string
          key?: string
          position?: number
          template_id?: string
          title?: Json
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "assessment_categories_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "assessment_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_questions: {
        Row: {
          active: boolean
          allows_not_applicable: boolean
          category_id: string
          control_id: string | null
          evidence_guidance: Json
          guidance: Json
          id: string
          key: string
          position: number
          prompt: Json
          required: boolean
          template_id: string
          weight: number
        }
        Insert: {
          active?: boolean
          allows_not_applicable?: boolean
          category_id: string
          control_id?: string | null
          evidence_guidance?: Json
          guidance?: Json
          id?: string
          key: string
          position: number
          prompt: Json
          required?: boolean
          template_id: string
          weight: number
        }
        Update: {
          active?: boolean
          allows_not_applicable?: boolean
          category_id?: string
          control_id?: string | null
          evidence_guidance?: Json
          guidance?: Json
          id?: string
          key?: string
          position?: number
          prompt?: Json
          required?: boolean
          template_id?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "assessment_questions_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "assessment_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_questions_control_id_fkey"
            columns: ["control_id"]
            isOneToOne: false
            referencedRelation: "controls"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_questions_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "assessment_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_responses: {
        Row: {
          assessment_id: string
          assigned_to: string | null
          created_at: string
          id: string
          not_applicable_reason: string | null
          notes: string
          organization_id: string
          question_id: string
          response: Database["public"]["Enums"]["response_value"]
          reviewer_comment: string | null
          reviewer_status: string
          reviewer_user_id: string | null
          updated_at: string
          updated_by: string
          version: number
        }
        Insert: {
          assessment_id: string
          assigned_to?: string | null
          created_at?: string
          id?: string
          not_applicable_reason?: string | null
          notes?: string
          organization_id: string
          question_id: string
          response?: Database["public"]["Enums"]["response_value"]
          reviewer_comment?: string | null
          reviewer_status?: string
          reviewer_user_id?: string | null
          updated_at?: string
          updated_by: string
          version?: number
        }
        Update: {
          assessment_id?: string
          assigned_to?: string | null
          created_at?: string
          id?: string
          not_applicable_reason?: string | null
          notes?: string
          organization_id?: string
          question_id?: string
          response?: Database["public"]["Enums"]["response_value"]
          reviewer_comment?: string | null
          reviewer_status?: string
          reviewer_user_id?: string | null
          updated_at?: string
          updated_by?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "assessment_responses_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_responses_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_responses_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "assessment_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_snapshots: {
        Row: {
          assessment_id: string
          assessment_payload: Json
          created_at: string
          created_by: string
          id: string
          organization_id: string
          regulatory_snapshot: Json
          scoring_engine_version: string
          scoring_result: Json
          snapshot_sha256: string
          template_key: string
          template_version: string
        }
        Insert: {
          assessment_id: string
          assessment_payload: Json
          created_at?: string
          created_by: string
          id?: string
          organization_id: string
          regulatory_snapshot: Json
          scoring_engine_version: string
          scoring_result: Json
          snapshot_sha256: string
          template_key: string
          template_version: string
        }
        Update: {
          assessment_id?: string
          assessment_payload?: Json
          created_at?: string
          created_by?: string
          id?: string
          organization_id?: string
          regulatory_snapshot?: Json
          scoring_engine_version?: string
          scoring_result?: Json
          snapshot_sha256?: string
          template_key?: string
          template_version?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_snapshots_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessment_snapshots_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      assessment_templates: {
        Row: {
          created_at: string
          created_by: string | null
          description: Json
          framework_snapshot: Json
          id: string
          is_published: boolean
          key: string
          published_at: string | null
          retired_at: string | null
          scope_organization_id: string | null
          scoring_engine_version: string
          title: Json
          version: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: Json
          framework_snapshot?: Json
          id?: string
          is_published?: boolean
          key: string
          published_at?: string | null
          retired_at?: string | null
          scope_organization_id?: string | null
          scoring_engine_version: string
          title: Json
          version: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: Json
          framework_snapshot?: Json
          id?: string
          is_published?: boolean
          key?: string
          published_at?: string | null
          retired_at?: string | null
          scope_organization_id?: string | null
          scoring_engine_version?: string
          title?: Json
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessment_templates_scope_organization_id_fkey"
            columns: ["scope_organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      assessments: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          archived_at: string | null
          created_at: string
          created_by: string
          due_at: string | null
          id: string
          locale: string
          lock_version: number
          name: string
          organization_id: string
          owner_user_id: string | null
          started_at: string | null
          status: Database["public"]["Enums"]["assessment_status"]
          submitted_at: string | null
          template_id: string
          updated_at: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          archived_at?: string | null
          created_at?: string
          created_by: string
          due_at?: string | null
          id?: string
          locale?: string
          lock_version?: number
          name: string
          organization_id: string
          owner_user_id?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["assessment_status"]
          submitted_at?: string | null
          template_id: string
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          archived_at?: string | null
          created_at?: string
          created_by?: string
          due_at?: string | null
          id?: string
          locale?: string
          lock_version?: number
          name?: string
          organization_id?: string
          owner_user_id?: string | null
          started_at?: string | null
          status?: Database["public"]["Enums"]["assessment_status"]
          submitted_at?: string | null
          template_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "assessments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assessments_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "assessment_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_events: {
        Row: {
          action: string
          actor_user_id: string | null
          correlation_id: string | null
          created_at: string
          id: number
          ip_hash: string | null
          metadata: Json
          organization_id: string | null
          resource_id: string | null
          resource_type: string
          success: boolean
          user_agent_hash: string | null
        }
        Insert: {
          action: string
          actor_user_id?: string | null
          correlation_id?: string | null
          created_at?: string
          id?: never
          ip_hash?: string | null
          metadata?: Json
          organization_id?: string | null
          resource_id?: string | null
          resource_type: string
          success?: boolean
          user_agent_hash?: string | null
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          correlation_id?: string | null
          created_at?: string
          id?: never
          ip_hash?: string | null
          metadata?: Json
          organization_id?: string | null
          resource_id?: string | null
          resource_type?: string
          success?: boolean
          user_agent_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_events_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      control_regulation_mappings: {
        Row: {
          applicability_rule: Json
          article_ref: string
          control_id: string
          created_at: string
          id: string
          mapping_summary: Json
          regulatory_source_id: string
          review_status: Database["public"]["Enums"]["legal_review_status"]
          reviewed_at: string | null
          reviewed_by: string | null
        }
        Insert: {
          applicability_rule?: Json
          article_ref: string
          control_id: string
          created_at?: string
          id?: string
          mapping_summary: Json
          regulatory_source_id: string
          review_status?: Database["public"]["Enums"]["legal_review_status"]
          reviewed_at?: string | null
          reviewed_by?: string | null
        }
        Update: {
          applicability_rule?: Json
          article_ref?: string
          control_id?: string
          created_at?: string
          id?: string
          mapping_summary?: Json
          regulatory_source_id?: string
          review_status?: Database["public"]["Enums"]["legal_review_status"]
          reviewed_at?: string | null
          reviewed_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "control_regulation_mappings_control_id_fkey"
            columns: ["control_id"]
            isOneToOne: false
            referencedRelation: "controls"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "control_regulation_mappings_regulatory_source_id_fkey"
            columns: ["regulatory_source_id"]
            isOneToOne: false
            referencedRelation: "regulatory_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      controls: {
        Row: {
          active: boolean
          created_at: string
          criticality: Database["public"]["Enums"]["risk_level"]
          description: Json
          id: string
          key: string
          title: Json
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          criticality?: Database["public"]["Enums"]["risk_level"]
          description?: Json
          id?: string
          key: string
          title: Json
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          criticality?: Database["public"]["Enums"]["risk_level"]
          description?: Json
          id?: string
          key?: string
          title?: Json
          updated_at?: string
        }
        Relationships: []
      }
      evidence_files: {
        Row: {
          assessment_id: string | null
          confidentiality: string
          created_at: string
          declared_mime_type: string | null
          deleted_at: string | null
          detected_mime_type: string | null
          document_type: string | null
          expires_at: string | null
          id: string
          issued_at: string | null
          organization_id: string
          original_name: string
          review_comment: string | null
          review_due_at: string | null
          review_status: Database["public"]["Enums"]["evidence_review_status"]
          reviewed_at: string | null
          reviewed_by: string | null
          scan_status: Database["public"]["Enums"]["evidence_scan_status"]
          sha256: string | null
          size_bytes: number
          storage_bucket: string
          storage_path: string
          uploaded_by: string
        }
        Insert: {
          assessment_id?: string | null
          confidentiality?: string
          created_at?: string
          declared_mime_type?: string | null
          deleted_at?: string | null
          detected_mime_type?: string | null
          document_type?: string | null
          expires_at?: string | null
          id?: string
          issued_at?: string | null
          organization_id: string
          original_name: string
          review_comment?: string | null
          review_due_at?: string | null
          review_status?: Database["public"]["Enums"]["evidence_review_status"]
          reviewed_at?: string | null
          reviewed_by?: string | null
          scan_status?: Database["public"]["Enums"]["evidence_scan_status"]
          sha256?: string | null
          size_bytes: number
          storage_bucket?: string
          storage_path: string
          uploaded_by: string
        }
        Update: {
          assessment_id?: string | null
          confidentiality?: string
          created_at?: string
          declared_mime_type?: string | null
          deleted_at?: string | null
          detected_mime_type?: string | null
          document_type?: string | null
          expires_at?: string | null
          id?: string
          issued_at?: string | null
          organization_id?: string
          original_name?: string
          review_comment?: string | null
          review_due_at?: string | null
          review_status?: Database["public"]["Enums"]["evidence_review_status"]
          reviewed_at?: string | null
          reviewed_by?: string | null
          scan_status?: Database["public"]["Enums"]["evidence_scan_status"]
          sha256?: string | null
          size_bytes?: number
          storage_bucket?: string
          storage_path?: string
          uploaded_by?: string
        }
        Relationships: [
          {
            foreignKeyName: "evidence_files_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evidence_files_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      evidence_scan_jobs: {
        Row: {
          attempts: number
          available_at: string
          completed_at: string | null
          created_at: string
          detected_mime_type: string | null
          evidence_id: string
          id: string
          last_error_code: string | null
          lease_expires_at: string | null
          lease_token: string | null
          malware_signature: string | null
          max_attempts: number
          organization_id: string
          outcome: string | null
          scanner_engine: string | null
          scanner_version: string | null
          sha256: string | null
          status: string
          updated_at: string
          worker_id: string | null
        }
        Insert: {
          attempts?: number
          available_at?: string
          completed_at?: string | null
          created_at?: string
          detected_mime_type?: string | null
          evidence_id: string
          id?: string
          last_error_code?: string | null
          lease_expires_at?: string | null
          lease_token?: string | null
          malware_signature?: string | null
          max_attempts?: number
          organization_id: string
          outcome?: string | null
          scanner_engine?: string | null
          scanner_version?: string | null
          sha256?: string | null
          status?: string
          updated_at?: string
          worker_id?: string | null
        }
        Update: {
          attempts?: number
          available_at?: string
          completed_at?: string | null
          created_at?: string
          detected_mime_type?: string | null
          evidence_id?: string
          id?: string
          last_error_code?: string | null
          lease_expires_at?: string | null
          lease_token?: string | null
          malware_signature?: string | null
          max_attempts?: number
          organization_id?: string
          outcome?: string | null
          scanner_engine?: string | null
          scanner_version?: string | null
          sha256?: string | null
          status?: string
          updated_at?: string
          worker_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "evidence_scan_jobs_evidence_id_fkey"
            columns: ["evidence_id"]
            isOneToOne: true
            referencedRelation: "evidence_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evidence_scan_jobs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      findings: {
        Row: {
          ai_system_id: string | null
          assessment_id: string | null
          control_id: string | null
          created_at: string
          created_by: string
          description: string
          id: string
          legal_review_required: boolean
          legal_review_status: Database["public"]["Enums"]["legal_review_status"]
          organization_id: string
          owner_user_id: string | null
          resolved_at: string | null
          response_id: string | null
          severity: Database["public"]["Enums"]["risk_level"]
          source: string
          status: string
          title: string
          updated_at: string
          vendor_id: string | null
        }
        Insert: {
          ai_system_id?: string | null
          assessment_id?: string | null
          control_id?: string | null
          created_at?: string
          created_by: string
          description: string
          id?: string
          legal_review_required?: boolean
          legal_review_status?: Database["public"]["Enums"]["legal_review_status"]
          organization_id: string
          owner_user_id?: string | null
          resolved_at?: string | null
          response_id?: string | null
          severity: Database["public"]["Enums"]["risk_level"]
          source: string
          status?: string
          title: string
          updated_at?: string
          vendor_id?: string | null
        }
        Update: {
          ai_system_id?: string | null
          assessment_id?: string | null
          control_id?: string | null
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          legal_review_required?: boolean
          legal_review_status?: Database["public"]["Enums"]["legal_review_status"]
          organization_id?: string
          owner_user_id?: string | null
          resolved_at?: string | null
          response_id?: string | null
          severity?: Database["public"]["Enums"]["risk_level"]
          source?: string
          status?: string
          title?: string
          updated_at?: string
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "findings_ai_system_id_fkey"
            columns: ["ai_system_id"]
            isOneToOne: false
            referencedRelation: "ai_systems"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_control_id_fkey"
            columns: ["control_id"]
            isOneToOne: false
            referencedRelation: "controls"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_response_id_fkey"
            columns: ["response_id"]
            isOneToOne: false
            referencedRelation: "assessment_responses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "findings_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendors"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_submissions: {
        Row: {
          company: string | null
          consent: boolean
          correlation_id: string | null
          created_at: string
          form_type: string
          full_name: string
          id: string
          internal_notes: string | null
          ip_address: string | null
          ip_hash: string | null
          lead_status: string
          main_interest: string | null
          message: string | null
          notification_error: string | null
          notification_status: string
          organization_type: string | null
          phone: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          role: string | null
          service_interest: string | null
          source_lang: string | null
          source_url: string | null
          subject: string | null
          updated_at: string
          user_agent: string | null
          user_count: string | null
          work_email: string
        }
        Insert: {
          company?: string | null
          consent?: boolean
          correlation_id?: string | null
          created_at?: string
          form_type: string
          full_name: string
          id?: string
          internal_notes?: string | null
          ip_address?: string | null
          ip_hash?: string | null
          lead_status?: string
          main_interest?: string | null
          message?: string | null
          notification_error?: string | null
          notification_status?: string
          organization_type?: string | null
          phone?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          role?: string | null
          service_interest?: string | null
          source_lang?: string | null
          source_url?: string | null
          subject?: string | null
          updated_at?: string
          user_agent?: string | null
          user_count?: string | null
          work_email: string
        }
        Update: {
          company?: string | null
          consent?: boolean
          correlation_id?: string | null
          created_at?: string
          form_type?: string
          full_name?: string
          id?: string
          internal_notes?: string | null
          ip_address?: string | null
          ip_hash?: string | null
          lead_status?: string
          main_interest?: string | null
          message?: string | null
          notification_error?: string | null
          notification_status?: string
          organization_type?: string | null
          phone?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          role?: string | null
          service_interest?: string | null
          source_lang?: string | null
          source_url?: string | null
          subject?: string | null
          updated_at?: string
          user_agent?: string | null
          user_count?: string | null
          work_email?: string
        }
        Relationships: []
      }
      organization_invitations: {
        Row: {
          accepted_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          organization_id: string
          revoked_at: string | null
          role: Database["public"]["Enums"]["org_role"]
          token_hash: string
        }
        Insert: {
          accepted_at?: string | null
          created_at?: string
          email: string
          expires_at: string
          id?: string
          invited_by: string
          organization_id: string
          revoked_at?: string | null
          role: Database["public"]["Enums"]["org_role"]
          token_hash: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          organization_id?: string
          revoked_at?: string | null
          role?: Database["public"]["Enums"]["org_role"]
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_invitations_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_memberships: {
        Row: {
          created_at: string
          invited_by: string | null
          joined_at: string | null
          organization_id: string
          role: Database["public"]["Enums"]["org_role"]
          status: Database["public"]["Enums"]["membership_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          invited_by?: string | null
          joined_at?: string | null
          organization_id: string
          role: Database["public"]["Enums"]["org_role"]
          status?: Database["public"]["Enums"]["membership_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          invited_by?: string | null
          joined_at?: string | null
          organization_id?: string
          role?: Database["public"]["Enums"]["org_role"]
          status?: Database["public"]["Enums"]["membership_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_memberships_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_onboarding_state: {
        Row: {
          completed_at: string
          completed_by: string | null
          onboarding_version: number
          organization_id: string
        }
        Insert: {
          completed_at?: string
          completed_by?: string | null
          onboarding_version?: number
          organization_id: string
        }
        Update: {
          completed_at?: string
          completed_by?: string | null
          onboarding_version?: number
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_onboarding_state_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_settings: {
        Row: {
          allowed_email_domains: string[]
          evidence_allowed_mime_types: string[]
          evidence_max_file_bytes: number
          organization_id: string
          report_download_ttl_seconds: number
          separation_of_duties: boolean
          settings: Json
          updated_at: string
        }
        Insert: {
          allowed_email_domains?: string[]
          evidence_allowed_mime_types?: string[]
          evidence_max_file_bytes?: number
          organization_id: string
          report_download_ttl_seconds?: number
          separation_of_duties?: boolean
          settings?: Json
          updated_at?: string
        }
        Update: {
          allowed_email_domains?: string[]
          evidence_allowed_mime_types?: string[]
          evidence_max_file_bytes?: number
          organization_id?: string
          report_download_ttl_seconds?: number
          separation_of_duties?: boolean
          settings?: Json
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_settings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          country_code: string | null
          created_at: string
          created_by: string
          data_retention_days: number
          default_locale: string
          deleted_at: string | null
          id: string
          llm_narrative_enabled: boolean
          name: string
          require_mfa_privileged: boolean
          slug: string
          updated_at: string
        }
        Insert: {
          country_code?: string | null
          created_at?: string
          created_by: string
          data_retention_days?: number
          default_locale?: string
          deleted_at?: string | null
          id?: string
          llm_narrative_enabled?: boolean
          name: string
          require_mfa_privileged?: boolean
          slug: string
          updated_at?: string
        }
        Update: {
          country_code?: string | null
          created_at?: string
          created_by?: string
          data_retention_days?: number
          default_locale?: string
          deleted_at?: string | null
          id?: string
          llm_narrative_enabled?: boolean
          name?: string
          require_mfa_privileged?: boolean
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      purchases: {
        Row: {
          amount_formatted: string | null
          amount_minor: string | null
          buyer_notification_error: string | null
          buyer_notification_status: string
          created_at: string
          currency_code: string | null
          customer_email: string | null
          customer_name: string | null
          fulfilled_at: string | null
          fulfilled_by: string | null
          fulfilment_status: string
          id: string
          internal_notes: string | null
          last_event_at: string | null
          last_event_type: string | null
          notification_error: string | null
          notification_status: string
          paddle_customer_id: string | null
          paddle_price_id: string | null
          paddle_product_id: string | null
          paddle_transaction_id: string
          product_sku: string | null
          raw_event: Json | null
          status: string
          updated_at: string
        }
        Insert: {
          amount_formatted?: string | null
          amount_minor?: string | null
          buyer_notification_error?: string | null
          buyer_notification_status?: string
          created_at?: string
          currency_code?: string | null
          customer_email?: string | null
          customer_name?: string | null
          fulfilled_at?: string | null
          fulfilled_by?: string | null
          fulfilment_status?: string
          id?: string
          internal_notes?: string | null
          last_event_at?: string | null
          last_event_type?: string | null
          notification_error?: string | null
          notification_status?: string
          paddle_customer_id?: string | null
          paddle_price_id?: string | null
          paddle_product_id?: string | null
          paddle_transaction_id: string
          product_sku?: string | null
          raw_event?: Json | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount_formatted?: string | null
          amount_minor?: string | null
          buyer_notification_error?: string | null
          buyer_notification_status?: string
          created_at?: string
          currency_code?: string | null
          customer_email?: string | null
          customer_name?: string | null
          fulfilled_at?: string | null
          fulfilled_by?: string | null
          fulfilment_status?: string
          id?: string
          internal_notes?: string | null
          last_event_at?: string | null
          last_event_type?: string | null
          notification_error?: string | null
          notification_status?: string
          paddle_customer_id?: string | null
          paddle_price_id?: string | null
          paddle_product_id?: string | null
          paddle_transaction_id?: string
          product_sku?: string | null
          raw_event?: Json | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          is_seeded: boolean
          must_change_password: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          is_seeded?: boolean
          must_change_password?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          is_seeded?: boolean
          must_change_password?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      regulatory_sources: {
        Row: {
          created_at: string
          effective_from: string | null
          effective_to: string | null
          framework: string
          id: string
          jurisdiction: string
          official_url: string
          review_status: Database["public"]["Enums"]["legal_review_status"]
          reviewed_at: string | null
          reviewed_by: string | null
          source_hash: string | null
          title: string
          version: string
        }
        Insert: {
          created_at?: string
          effective_from?: string | null
          effective_to?: string | null
          framework: string
          id?: string
          jurisdiction: string
          official_url: string
          review_status?: Database["public"]["Enums"]["legal_review_status"]
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_hash?: string | null
          title: string
          version: string
        }
        Update: {
          created_at?: string
          effective_from?: string | null
          effective_to?: string | null
          framework?: string
          id?: string
          jurisdiction?: string
          official_url?: string
          review_status?: Database["public"]["Enums"]["legal_review_status"]
          reviewed_at?: string | null
          reviewed_by?: string | null
          source_hash?: string | null
          title?: string
          version?: string
        }
        Relationships: []
      }
      remediation_actions: {
        Row: {
          approver_user_id: string | null
          assessment_id: string | null
          completed_at: string | null
          completion_note: string | null
          created_at: string
          created_by: string
          description: string
          due_at: string | null
          effort: Database["public"]["Enums"]["effort_level"]
          finding_id: string | null
          id: string
          organization_id: string
          owner_user_id: string | null
          priority: number
          required_evidence: string | null
          risk_acceptance_expires_at: string | null
          risk_acceptance_reason: string | null
          roadmap_phase: number | null
          severity: Database["public"]["Enums"]["risk_level"]
          status: Database["public"]["Enums"]["action_status"]
          title: string
          updated_at: string
        }
        Insert: {
          approver_user_id?: string | null
          assessment_id?: string | null
          completed_at?: string | null
          completion_note?: string | null
          created_at?: string
          created_by: string
          description: string
          due_at?: string | null
          effort?: Database["public"]["Enums"]["effort_level"]
          finding_id?: string | null
          id?: string
          organization_id: string
          owner_user_id?: string | null
          priority?: number
          required_evidence?: string | null
          risk_acceptance_expires_at?: string | null
          risk_acceptance_reason?: string | null
          roadmap_phase?: number | null
          severity: Database["public"]["Enums"]["risk_level"]
          status?: Database["public"]["Enums"]["action_status"]
          title: string
          updated_at?: string
        }
        Update: {
          approver_user_id?: string | null
          assessment_id?: string | null
          completed_at?: string | null
          completion_note?: string | null
          created_at?: string
          created_by?: string
          description?: string
          due_at?: string | null
          effort?: Database["public"]["Enums"]["effort_level"]
          finding_id?: string | null
          id?: string
          organization_id?: string
          owner_user_id?: string | null
          priority?: number
          required_evidence?: string | null
          risk_acceptance_expires_at?: string | null
          risk_acceptance_reason?: string | null
          roadmap_phase?: number | null
          severity?: Database["public"]["Enums"]["risk_level"]
          status?: Database["public"]["Enums"]["action_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "remediation_actions_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remediation_actions_finding_id_fkey"
            columns: ["finding_id"]
            isOneToOne: false
            referencedRelation: "findings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remediation_actions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      report_jobs: {
        Row: {
          assessment_id: string
          attempts: number
          completed_at: string | null
          error_code: string | null
          error_message_safe: string | null
          id: string
          idempotency_key: string
          locale: string
          model_name: string | null
          organization_id: string
          queued_at: string
          report_type: string
          requested_by: string
          snapshot_id: string
          started_at: string | null
          status: Database["public"]["Enums"]["report_job_status"]
          updated_at: string
        }
        Insert: {
          assessment_id: string
          attempts?: number
          completed_at?: string | null
          error_code?: string | null
          error_message_safe?: string | null
          id?: string
          idempotency_key: string
          locale: string
          model_name?: string | null
          organization_id: string
          queued_at?: string
          report_type?: string
          requested_by: string
          snapshot_id: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["report_job_status"]
          updated_at?: string
        }
        Update: {
          assessment_id?: string
          attempts?: number
          completed_at?: string | null
          error_code?: string | null
          error_message_safe?: string | null
          id?: string
          idempotency_key?: string
          locale?: string
          model_name?: string | null
          organization_id?: string
          queued_at?: string
          report_type?: string
          requested_by?: string
          snapshot_id?: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["report_job_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_jobs_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_jobs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_jobs_snapshot_id_fkey"
            columns: ["snapshot_id"]
            isOneToOne: false
            referencedRelation: "assessment_snapshots"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          assessment_id: string
          assessment_label: string
          deleted_at: string | null
          engine_version: string
          generated_at: string
          id: string
          locale: string
          organization_id: string
          regulatory_snapshot: Json
          report_job_id: string
          sha256: string
          snapshot_id: string
          storage_bucket: string
          storage_path: string
          template_version: string
          title: string
        }
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          assessment_id: string
          assessment_label?: string
          deleted_at?: string | null
          engine_version: string
          generated_at?: string
          id?: string
          locale: string
          organization_id: string
          regulatory_snapshot: Json
          report_job_id: string
          sha256: string
          snapshot_id: string
          storage_bucket?: string
          storage_path: string
          template_version: string
          title: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          assessment_id?: string
          assessment_label?: string
          deleted_at?: string | null
          engine_version?: string
          generated_at?: string
          id?: string
          locale?: string
          organization_id?: string
          regulatory_snapshot?: Json
          report_job_id?: string
          sha256?: string
          snapshot_id?: string
          storage_bucket?: string
          storage_path?: string
          template_version?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "reports_assessment_id_fkey"
            columns: ["assessment_id"]
            isOneToOne: false
            referencedRelation: "assessments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_report_job_id_fkey"
            columns: ["report_job_id"]
            isOneToOne: true
            referencedRelation: "report_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reports_snapshot_id_fkey"
            columns: ["snapshot_id"]
            isOneToOne: false
            referencedRelation: "assessment_snapshots"
            referencedColumns: ["id"]
          },
        ]
      }
      response_evidence_links: {
        Row: {
          created_at: string
          evidence_id: string
          linked_by: string
          organization_id: string
          response_id: string
        }
        Insert: {
          created_at?: string
          evidence_id: string
          linked_by: string
          organization_id: string
          response_id: string
        }
        Update: {
          created_at?: string
          evidence_id?: string
          linked_by?: string
          organization_id?: string
          response_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "response_evidence_links_evidence_id_fkey"
            columns: ["evidence_id"]
            isOneToOne: false
            referencedRelation: "evidence_files"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "response_evidence_links_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "response_evidence_links_response_id_fkey"
            columns: ["response_id"]
            isOneToOne: false
            referencedRelation: "assessment_responses"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vendors: {
        Row: {
          contract_owner: string | null
          created_at: string
          created_by: string
          data_regions: string[]
          dpa_status: string
          id: string
          incident_terms: string | null
          last_reviewed_at: string | null
          model_training_terms: string | null
          name: string
          next_review_at: string | null
          organization_id: string
          retention_terms: string | null
          review_status: string
          risk_level: Database["public"]["Enums"]["risk_level"]
          security_certifications: Json
          service_description: string | null
          subprocessors: Json
          updated_at: string
          website: string | null
        }
        Insert: {
          contract_owner?: string | null
          created_at?: string
          created_by: string
          data_regions?: string[]
          dpa_status?: string
          id?: string
          incident_terms?: string | null
          last_reviewed_at?: string | null
          model_training_terms?: string | null
          name: string
          next_review_at?: string | null
          organization_id: string
          retention_terms?: string | null
          review_status?: string
          risk_level?: Database["public"]["Enums"]["risk_level"]
          security_certifications?: Json
          service_description?: string | null
          subprocessors?: Json
          updated_at?: string
          website?: string | null
        }
        Update: {
          contract_owner?: string | null
          created_at?: string
          created_by?: string
          data_regions?: string[]
          dpa_status?: string
          id?: string
          incident_terms?: string | null
          last_reviewed_at?: string | null
          model_training_terms?: string | null
          name?: string
          next_review_at?: string | null
          organization_id?: string
          retention_terms?: string | null
          review_status?: string
          risk_level?: Database["public"]["Enums"]["risk_level"]
          security_certifications?: Json
          service_description?: string | null
          subprocessors?: Json
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vendors_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_assessment_score_for_current_user: {
        Args: { p_assessment_id: string }
        Returns: Json
      }
      calculate_organization_assessment_scores_for_current_user: {
        Args: { p_organization_id: string }
        Returns: Json
      }
      cancel_evidence_upload_for_current_user: {
        Args: { p_evidence_id: string }
        Returns: boolean
      }
      claim_next_evidence_scan_job: {
        Args: { p_lease_seconds?: number; p_worker_id: string }
        Returns: Json
      }
      complete_evidence_scan_job: {
        Args: {
          p_detected_mime_type?: string
          p_error_code?: string
          p_job_id: string
          p_lease_token: string
          p_malware_signature?: string
          p_outcome: string
          p_scanner_engine?: string
          p_scanner_version?: string
          p_sha256?: string
        }
        Returns: Json
      }
      complete_organization_onboarding_for_current_user: {
        Args: { p_organization_id: string }
        Returns: string
      }
      consume_edge_rate_limit: {
        Args: {
          p_limit: number
          p_scope: string
          p_subject_hash: string
          p_window_seconds: number
        }
        Returns: boolean
      }
      create_assessment_for_current_user: {
        Args: {
          p_due_at?: string
          p_locale?: string
          p_name: string
          p_organization_id: string
          p_template_key: string
          p_template_version: string
        }
        Returns: string
      }
      create_evidence_upload_for_current_user: {
        Args: {
          p_assessment_id?: string
          p_confidentiality?: string
          p_declared_mime_type: string
          p_document_type?: string
          p_expires_at?: string
          p_issued_at?: string
          p_organization_id: string
          p_original_name: string
          p_response_id?: string
          p_review_due_at?: string
          p_size_bytes: number
        }
        Returns: Json
      }
      create_organization_for_current_user: {
        Args: {
          p_country_code?: string
          p_default_locale?: string
          p_display_name?: string
          p_name: string
          p_slug: string
        }
        Returns: string
      }
      enqueue_evidence_scan_for_current_user: {
        Args: { p_evidence_id: string }
        Returns: Json
      }
      has_org_role: {
        Args: {
          p_organization_id: string
          p_roles: Database["public"]["Enums"]["org_role"][]
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_org_member: { Args: { p_organization_id: string }; Returns: boolean }
      is_superadmin: { Args: { _user_id: string }; Returns: boolean }
      renew_evidence_scan_job_lease: {
        Args: {
          p_job_id: string
          p_lease_seconds?: number
          p_lease_token: string
        }
        Returns: string
      }
      save_assessment_response_for_current_user: {
        Args: {
          p_assessment_id: string
          p_expected_version?: number
          p_not_applicable_reason?: string
          p_notes?: string
          p_response: Database["public"]["Enums"]["response_value"]
          p_response_id: string
        }
        Returns: {
          current_assessment_status: Database["public"]["Enums"]["assessment_status"]
          response_id: string
          response_updated_at: string
          response_version: number
        }[]
      }
      storage_path_org_id: { Args: { p_name: string }; Returns: string }
      submit_assessment_for_current_user: {
        Args: { p_assessment_id: string; p_expected_lock_version?: number }
        Returns: {
          answered_count: number
          assessment_id: string
          assessment_status: Database["public"]["Enums"]["assessment_status"]
          submitted_at: string
          total_question_count: number
        }[]
      }
    }
    Enums: {
      action_status:
        | "open"
        | "in_progress"
        | "evidence_submitted"
        | "under_review"
        | "completed"
        | "blocked"
        | "deferred"
        | "risk_accepted"
        | "cancelled"
      ai_system_status:
        | "discovered"
        | "pending_review"
        | "approved"
        | "approved_with_restrictions"
        | "rejected"
        | "suspended"
        | "retired"
      app_role: "superadmin" | "admin" | "user"
      assessment_status:
        | "draft"
        | "in_progress"
        | "submitted"
        | "under_review"
        | "approved"
        | "closed"
        | "archived"
      effort_level: "s" | "m" | "l"
      evidence_review_status:
        | "uploaded"
        | "under_review"
        | "verified"
        | "rejected"
        | "expired"
        | "deleted"
      evidence_scan_status:
        | "pending"
        | "quarantined"
        | "scanning"
        | "clean"
        | "infected"
        | "failed"
      legal_review_status:
        | "draft"
        | "internal_review"
        | "counsel_reviewed"
        | "retired"
      membership_status: "invited" | "active" | "suspended" | "removed"
      org_role:
        | "owner"
        | "admin"
        | "auditor"
        | "reviewer"
        | "contributor"
        | "viewer"
      report_job_status:
        | "queued"
        | "snapshotting"
        | "generating"
        | "rendering"
        | "validating"
        | "ready"
        | "failed"
        | "cancelled"
      response_value:
        | "implemented"
        | "partial"
        | "not_implemented"
        | "not_assessed"
        | "not_applicable"
      risk_level:
        | "critical"
        | "high"
        | "medium"
        | "low"
        | "requires_legal_review"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      action_status: [
        "open",
        "in_progress",
        "evidence_submitted",
        "under_review",
        "completed",
        "blocked",
        "deferred",
        "risk_accepted",
        "cancelled",
      ],
      ai_system_status: [
        "discovered",
        "pending_review",
        "approved",
        "approved_with_restrictions",
        "rejected",
        "suspended",
        "retired",
      ],
      app_role: ["superadmin", "admin", "user"],
      assessment_status: [
        "draft",
        "in_progress",
        "submitted",
        "under_review",
        "approved",
        "closed",
        "archived",
      ],
      effort_level: ["s", "m", "l"],
      evidence_review_status: [
        "uploaded",
        "under_review",
        "verified",
        "rejected",
        "expired",
        "deleted",
      ],
      evidence_scan_status: [
        "pending",
        "quarantined",
        "scanning",
        "clean",
        "infected",
        "failed",
      ],
      legal_review_status: [
        "draft",
        "internal_review",
        "counsel_reviewed",
        "retired",
      ],
      membership_status: ["invited", "active", "suspended", "removed"],
      org_role: [
        "owner",
        "admin",
        "auditor",
        "reviewer",
        "contributor",
        "viewer",
      ],
      report_job_status: [
        "queued",
        "snapshotting",
        "generating",
        "rendering",
        "validating",
        "ready",
        "failed",
        "cancelled",
      ],
      response_value: [
        "implemented",
        "partial",
        "not_implemented",
        "not_assessed",
        "not_applicable",
      ],
      risk_level: [
        "critical",
        "high",
        "medium",
        "low",
        "requires_legal_review",
      ],
    },
  },
} as const
