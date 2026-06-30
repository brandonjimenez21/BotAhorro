# ─────────────────────────────────────────────────────────────────────────────
# VARIABLES
# Todas las entradas del módulo. Los valores reales van en terraform.tfvars
# (que está en .gitignore). Nunca pongas secretos en este archivo.
#
# Concepto clave: "sensitive = true" oculta el valor en los logs de Terraform.
# ─────────────────────────────────────────────────────────────────────────────

# ── Supabase ──────────────────────────────────────────────────────────────────
variable "supabase_access_token" {
  description = "Personal Access Token de Supabase (Account → Access Tokens)"
  type        = string
  sensitive   = true
}

variable "supabase_org_id" {
  description = "Organization ID de Supabase (aparece en la URL del dashboard)"
  type        = string
}

variable "db_password" {
  description = "Contraseña para la base de datos de Supabase"
  type        = string
  sensitive   = true
}

variable "supabase_service_role_key" {
  description = "Service Role Key de Supabase (Project Settings → API → service_role)"
  type        = string
  sensitive   = true
}

# ── Render ────────────────────────────────────────────────────────────────────
variable "render_api_key" {
  description = "API Key de Render (Account Settings → API Keys)"
  type        = string
  sensitive   = true
}

variable "render_owner_id" {
  description = "Owner ID de Render (tu user ID o team ID)"
  type        = string
}

variable "github_repo_url" {
  description = "URL del repositorio en GitHub (https://github.com/usuario/ahorrobot)"
  type        = string
}

# ── WhatsApp Meta Cloud API ────────────────────────────────────────────────────
variable "whatsapp_token" {
  description = "Token de acceso de Meta WhatsApp Cloud API"
  type        = string
  sensitive   = true
}

variable "whatsapp_phone_number_id" {
  description = "Phone Number ID de Meta WhatsApp Cloud API"
  type        = string
}

variable "whatsapp_verify_token" {
  description = "Token de verificación del webhook (lo inventas tú, cualquier string)"
  type        = string
  sensitive   = true
}

# ── Anthropic ─────────────────────────────────────────────────────────────────
variable "anthropic_api_key" {
  description = "API Key de Anthropic para Claude Haiku"
  type        = string
  sensitive   = true
}

# ── App ───────────────────────────────────────────────────────────────────────
variable "admin_token" {
  description = "Token interno para el endpoint /admin/activate"
  type        = string
  sensitive   = true
}

variable "nequi_number" {
  description = "Número de Nequi para contribuciones voluntarias"
  type        = string
  default     = ""
}

variable "paypal_link" {
  description = "Link de PayPal para contribuciones voluntarias"
  type        = string
  default     = ""
}

# ── Configuración general ──────────────────────────────────────────────────────
variable "project_name" {
  description = "Nombre base del proyecto (se usa en Supabase y Render)"
  type        = string
  default     = "ahorrobot"
}

variable "supabase_region" {
  description = "Región de Supabase. sa-east-1 = São Paulo (más cercana a Colombia)"
  type        = string
  default     = "sa-east-1"
}

variable "render_region" {
  description = "Región de Render para el servidor"
  type        = string
  default     = "ohio"
}
