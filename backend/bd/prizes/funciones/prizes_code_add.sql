CREATE OR REPLACE FUNCTION beront_api.prizes_code_add(p jsonb)
RETURNS jsonb LANGUAGE plpgsql
SECURITY DEFINER SET search_path = pg_catalog, public, beront_api, pg_temp
AS $function$
DECLARE result jsonb;
BEGIN
 INSERT INTO public.prize_codes(id,code,note,size_ml,expires_on,created_at,created_by)
 VALUES((p->>'id')::uuid,p->>'code',p->>'note',(p->>'size_ml')::numeric,(p->>'expires_on')::date,
  now(),(p->>'created_by')::uuid)
 RETURNING to_jsonb(prize_codes) INTO result;
 RETURN result;
END;
$function$;
REVOKE ALL ON FUNCTION beront_api.prizes_code_add(jsonb) FROM PUBLIC;
