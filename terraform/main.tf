# ─────────────────────────────────────────────────────────────────────────────
# TERRAFORM BLOCK
# Define la versión mínima de Terraform y declara los providers que se usan.
# "source" es el registro público (registry.terraform.io/supabase/supabase).
# "version" usa ~> (pessimistic constraint): acepta 1.x pero no 2.x.
# ─────────────────────────────────────────────────────────────────────────────
terraform {
  required_version = ">= 1.8"

  required_providers {
    supabase = {
      source  = "supabase/supabase"
      version = "~> 1.0"
    }
    render = {
      source  = "render-oss/render"
      version = "~> 1.0"
    }
    null = {
      source  = "hashicorp/null"
      version = "~> 3.0"
    }
  }
}

# ─────────────────────────────────────────────────────────────────────────────
# PROVIDERS
# Cada provider recibe sus credenciales. Las credenciales vienen de variables
# (nunca hardcodeadas aquí). Terraform las leerá de terraform.tfvars.
# ─────────────────────────────────────────────────────────────────────────────
provider "supabase" {
  # Personal Access Token: supabase.com → Account → Access Tokens
  access_token = var.supabase_access_token
}

provider "render" {
  # API Key: dashboard.render.com → Account → API Keys
  api_key  = var.render_api_key
  owner_id = var.render_owner_id
}
