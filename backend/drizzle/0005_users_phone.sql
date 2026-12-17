ALTER TABLE "users" ADD COLUMN "phone" varchar(20);

-- Usuários existentes recebem o telefone da loja como ponto de partida.
-- O número fica normalizado em dígitos locais quando vier com o prefixo 55.
UPDATE "users" AS u
SET "phone" = CASE
  WHEN length(regexp_replace(t."phone", '[^0-9]', '', 'g')) BETWEEN 12 AND 13
    AND left(regexp_replace(t."phone", '[^0-9]', '', 'g'), 2) = '55'
    THEN substring(regexp_replace(t."phone", '[^0-9]', '', 'g') FROM 3)
  ELSE regexp_replace(t."phone", '[^0-9]', '', 'g')
END
FROM "tenants" AS t
WHERE u."tenant_id" = t."id"
  AND u."phone" IS NULL;
