# ─────────────────────────────────────────────────────────────────────────────
# SUPABASE
#
# Concepto clave: un "resource" crea infraestructura real.
# Cuando hagas "terraform apply", Supabase creará el proyecto.
# Cuando hagas "terraform destroy", lo eliminará.
# ─────────────────────────────────────────────────────────────────────────────

resource "supabase_project" "main" {
  organization_id   = var.supabase_org_id
  name              = var.project_name
  database_password = var.db_password
  region            = var.supabase_region
}

# ─────────────────────────────────────────────────────────────────────────────
# SCHEMA MIGRATION
#
# null_resource no crea infraestructura en ningún proveedor externo.
# Se usa para ejecutar comandos locales como parte del flujo de Terraform.
#
# "depends_on" le dice a Terraform: primero crea supabase_project.main,
# luego ejecuta esto. Así Terraform construye el grafo de dependencias.
#
# "triggers" re-ejecuta el provisioner si el archivo SQL cambia
# (usando el hash MD5 del archivo como señal de cambio).
#
# REQUISITO: necesitas psql instalado en tu máquina local.
# En Mac: brew install libpq
# En Ubuntu: apt install postgresql-client
# ─────────────────────────────────────────────────────────────────────────────
resource "null_resource" "schema" {
  depends_on = [supabase_project.main]

  triggers = {
    schema_hash = filemd5("../supabase/schema.sql")
  }

  provisioner "local-exec" {
    # Construye la URL de conexión con los datos del proyecto recién creado
    command = <<-EOT
      psql \
        "postgresql://postgres:${var.db_password}@db.${supabase_project.main.id}.supabase.co:5432/postgres" \
        -f ../supabase/schema.sql
    EOT
  }
}
