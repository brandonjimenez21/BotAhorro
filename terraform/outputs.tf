# ─────────────────────────────────────────────────────────────────────────────
# OUTPUTS
#
# Los outputs muestran información útil al final de "terraform apply".
# También los pueden leer otros módulos de Terraform (si escalas el proyecto).
#
# "sensitive = true" evita que Terraform imprima el valor en la terminal,
# pero puedes consultarlo con: terraform output -raw supabase_url
# ─────────────────────────────────────────────────────────────────────────────

output "supabase_project_id" {
  description = "ID (ref) del proyecto de Supabase"
  value       = supabase_project.main.id
}

output "supabase_url" {
  description = "URL de la API de Supabase"
  value       = local.supabase_url
}

output "backend_url" {
  description = "URL pública del backend en Render"
  value       = render_web_service.backend.url
}

output "webhook_url" {
  description = "URL completa del webhook para configurar en Meta"
  value       = "${render_web_service.backend.url}/webhook"
}
