CREATE OR REPLACE FUNCTION beront_api.prizes_settings_get(p jsonb)
RETURNS jsonb LANGUAGE sql
SECURITY DEFINER SET search_path = pg_catalog, public, beront_api, pg_temp
AS $function$
SELECT to_jsonb(s) FROM public.prize_settings s WHERE id=1;
$function$;
REVOKE ALL ON FUNCTION beront_api.prizes_settings_get(jsonb) FROM PUBLIC;
