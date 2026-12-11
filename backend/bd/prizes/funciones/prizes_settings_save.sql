CREATE OR REPLACE FUNCTION beront_api.prizes_settings_save(p jsonb)
RETURNS jsonb LANGUAGE plpgsql
SECURITY DEFINER SET search_path = pg_catalog, public, beront_api, pg_temp
AS $function$
DECLARE result jsonb;
BEGIN
 UPDATE public.prize_settings
 SET odds_arabic=(p->>'arabic')::numeric,odds_designer=(p->>'designer')::numeric,
  odds_niche=(p->>'niche')::numeric,version=version+1,updated_at=now()
 WHERE id=1 AND version=(p->>'version')::integer RETURNING to_jsonb(prize_settings) INTO result;
 IF result IS NULL THEN RAISE EXCEPTION USING MESSAGE='VERSION_CONFLICT'; END IF;
 RETURN result;
END;
$function$;
REVOKE ALL ON FUNCTION beront_api.prizes_settings_save(jsonb) FROM PUBLIC;
