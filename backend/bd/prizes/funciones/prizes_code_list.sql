CREATE OR REPLACE FUNCTION beront_api.prizes_code_list(p jsonb)
RETURNS jsonb LANGUAGE sql
SECURITY DEFINER SET search_path = pg_catalog, public, beront_api, pg_temp
AS $function$
WITH coded AS (
 SELECT c.*,CASE WHEN c.claimed_at IS NOT NULL THEN 'claimed' WHEN c.spun_at IS NOT NULL THEN 'used'
  WHEN c.expires_on<(p->>'today')::date THEN 'expired' ELSE 'unused' END AS status
 FROM public.prize_codes c
), matched AS (
 SELECT * FROM coded
 WHERE (COALESCE(p->>'status','')='' OR status=p->>'status')
 AND (COALESCE(p->>'q','')='' OR concat_ws(' ',code,note,prize->>'brand',prize->>'name')
  ILIKE '%'||replace(replace(replace(p->>'q','\','\\'),'%','\%'),'_','\_')||'%')
)
SELECT jsonb_build_object(
 'items',COALESCE((SELECT jsonb_agg(to_jsonb(m)-'status' ORDER BY m.created_at DESC,m.id)
  FROM (SELECT * FROM matched ORDER BY created_at DESC,id
   OFFSET (p->>'offset')::integer LIMIT (p->>'limit')::integer) m),'[]'::jsonb),
 'total',(SELECT count(*) FROM matched),
 'stats',(SELECT jsonb_build_object(
  'unused',count(*) FILTER (WHERE status='unused'),'used',count(*) FILTER (WHERE status='used'),
  'claimed',count(*) FILTER (WHERE status='claimed'),'expired',count(*) FILTER (WHERE status='expired'))
  FROM coded));
$function$;
REVOKE ALL ON FUNCTION beront_api.prizes_code_list(jsonb) FROM PUBLIC;
