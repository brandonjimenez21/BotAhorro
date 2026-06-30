# ─────────────────────────────────────────────────────────────────────────────
# RENDER — Web Service
#
# Concepto clave: este resource referencia valores de supabase_project.main
# usando la sintaxis resource_type.name.attribute.
# Terraform detecta esa dependencia automáticamente y garantiza el orden:
# primero Supabase, luego Render.
#
# "local" es un bloque de valores intermedios que evita repetir expresiones.
# ─────────────────────────────────────────────────────────────────────────────
locals {
  supabase_url = "https://${supabase_project.main.id}.supabase.co"
}

resource "render_web_service" "backend" {
  name   = "${var.project_name}-backend"
  plan   = "free"
  region = var.render_region

  # Render clona tu repo de GitHub y construye el Dockerfile
  runtime_source = {
    docker = {
      repo_url        = var.github_repo_url
      branch          = "main"
      context         = "./backend"
      dockerfile_path = "./backend/Dockerfile"
      auto_deploy     = false  # el deploy lo dispara GitHub Actions solo si los tests pasan
    }
  }

  # Variables de entorno: Terraform las inyecta en el contenedor.
  # Las marcadas "generate_value = true" las genera Render (no usamos eso aquí).
  # Nótese que SUPABASE_URL se construye desde el output de supabase_project.
  env_vars = {
    NODE_ENV = { value = "production" }
    PORT     = { value = "3000" }

    WHATSAPP_TOKEN           = { value = var.whatsapp_token }
    WHATSAPP_PHONE_NUMBER_ID = { value = var.whatsapp_phone_number_id }
    WHATSAPP_VERIFY_TOKEN    = { value = var.whatsapp_verify_token }

    SUPABASE_URL              = { value = local.supabase_url }
    SUPABASE_SERVICE_ROLE_KEY = { value = var.supabase_service_role_key }

    ANTHROPIC_API_KEY = { value = var.anthropic_api_key }

    NEQUI_NUMBER = { value = var.nequi_number }
    PAYPAL_LINK  = { value = var.paypal_link }
    ADMIN_TOKEN  = { value = var.admin_token }
  }
}
