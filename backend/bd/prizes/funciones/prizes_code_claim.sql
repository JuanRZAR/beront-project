CREATE OR REPLACE FUNCTION beront_api.prizes_code_claim(p jsonb)
RETURNS jsonb LANGUAGE plpgsql
SECURITY DEFINER SET search_path = pg_catalog, public, beront_api, pg_temp
AS $function$
DECLARE result jsonb;
BEGIN
 UPDATE public.prize_codes SET claimed_at=now(),claimed_by=(p->>'actor_id')::uuid
 WHERE id=(p->>'id')::uuid AND spun_at IS NOT NULL AND claimed_at IS NULL
 RETURNING to_jsonb(prize_codes) INTO result;
 RETURN result;
END;
$function$;
REVOKE ALL ON FUNCTION beront_api.prizes_code_claim(jsonb) FROM PUBLIC;
