ALTER TABLE "appointments" ADD COLUMN "service_price" numeric(10, 2);--> statement-breakpoint
ALTER TABLE "appointments" ADD COLUMN "service_duration_minutes" integer;--> statement-breakpoint
ALTER TABLE "appointments" ADD COLUMN "completed_at" timestamp with time zone;--> statement-breakpoint
-- O backfill atualiza todas as linhas de appointments. Em bancos que já têm o
-- trigger de conflito, esse UPDATE dispararia a checagem de sobreposição em dados
-- históricos e poderia abortar a migration. Desativamos o trigger apenas durante o
-- backfill, dentro da mesma transação, e o reativamos em seguida.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'trg_appointment_conflict'
      AND tgrelid = 'public.appointments'::regclass
      AND NOT tgisinternal
  ) THEN
    EXECUTE 'ALTER TABLE public.appointments DISABLE TRIGGER trg_appointment_conflict';
  END IF;
END $$;--> statement-breakpoint
-- completed_at fica NULL nos agendamentos concluídos antes desta migration:
-- o momento real da conclusão não foi registrado historicamente.
UPDATE "appointments" AS a
SET "service_price" = s."price",
    "service_duration_minutes" = s."duration_minutes"
FROM "services" AS s
WHERE a."service_id" = s."id"
  AND (a."service_price" IS NULL OR a."service_duration_minutes" IS NULL);--> statement-breakpoint
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'trg_appointment_conflict'
      AND tgrelid = 'public.appointments'::regclass
      AND NOT tgisinternal
  ) THEN
    EXECUTE 'ALTER TABLE public.appointments ENABLE TRIGGER trg_appointment_conflict';
  END IF;
END $$;--> statement-breakpoint
CREATE INDEX "idx_appointments_tenant_professional_time" ON "appointments" USING btree ("tenant_id","professional_id","start_time");