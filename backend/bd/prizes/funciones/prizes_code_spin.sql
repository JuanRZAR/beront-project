CREATE OR REPLACE FUNCTION beront_api.prizes_code_spin(p jsonb)
RETURNS jsonb LANGUAGE plpgsql
SECURITY DEFINER SET search_path = pg_catalog, public, beront_api, pg_temp
AS $function$
DECLARE result jsonb;
BEGIN
 UPDATE public.prize_codes SET spun_at=now(),prize=p->'prize',odds=p->'odds',counts=p->'counts'
 WHERE id=(p->>'id')::uuid AND spun_at IS NULL AND expires_on>=(p->>'today')::date
 RETURNING to_jsonb(prize_codes) INTO result;
 RETURN result;
END;
$function$;
REVOKE ALL ON FUNCTION beront_api.prizes_code_spin(jsonb) FROM PUBLIC;
