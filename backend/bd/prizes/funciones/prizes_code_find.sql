CREATE OR REPLACE FUNCTION beront_api.prizes_code_find(p jsonb)
RETURNS jsonb LANGUAGE plpgsql
SECURITY DEFINER SET search_path = pg_catalog, public, beront_api, pg_temp
AS $function$
DECLARE result jsonb;
BEGIN
 IF COALESCE((p->>'lock')::boolean,false) THEN
  SELECT to_jsonb(c) INTO result FROM public.prize_codes c WHERE c.code=p->>'code' FOR UPDATE;
 ELSE
  SELECT to_jsonb(c) INTO result FROM public.prize_codes c WHERE c.code=p->>'code';
 END IF;
 RETURN result;
END;
$function$;
REVOKE ALL ON FUNCTION beront_api.prizes_code_find(jsonb) FROM PUBLIC;
