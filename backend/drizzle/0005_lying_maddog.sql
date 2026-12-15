ALTER TABLE "appointments" ADD COLUMN "service_price" numeric(10, 2);--> statement-breakpoint
ALTER TABLE "appointments" ADD COLUMN "service_duration_minutes" integer;--> statement-breakpoint
ALTER TABLE "appointments" ADD COLUMN "completed_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "idx_appointments_tenant_professional_time" ON "appointments" USING btree ("tenant_id","professional_id","start_time");--> statement-breakpoint
-- completed_at fica NULL nos agendamentos concluídos antes desta migration:
-- o momento real da conclusão não foi registrado historicamente.
UPDATE "appointments" AS a
SET "service_price" = s."price",
    "service_duration_minutes" = s."duration_minutes"
FROM "services" AS s
WHERE a."service_id" = s."id"
  AND (a."service_price" IS NULL OR a."service_duration_minutes" IS NULL);
