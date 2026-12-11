CREATE OR REPLACE FUNCTION beront_api.prizes_code_get(p jsonb)
RETURNS jsonb LANGUAGE sql
SECURITY DEFINER SET search_path = pg_catalog, public, beront_api, pg_temp
AS $function$
SELECT to_jsonb(c) FROM public.prize_codes c WHERE c.id=(p->>'id')::uuid;
$function$;
REVOKE ALL ON FUNCTION beront_api.prizes_code_get(jsonb) FROM PUBLIC;
