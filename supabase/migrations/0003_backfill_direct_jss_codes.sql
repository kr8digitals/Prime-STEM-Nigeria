-- Backfill each active Deeper Life High School Uyo JSS code directly into the
-- exam_system_v2 candidate record. The verified login alias encodes the code;
-- accept it only when its derived masked hint equals the existing hint.
-- Keep accessCodeHash for the old live application during rollout. The new
-- application migration deletes that field on its first database transaction.
DO $$
DECLARE
  needs_migration INTEGER;
  safely_recoverable INTEGER;
  has_code_collisions BOOLEAN;
  remaining_active_candidates INTEGER;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.site_content_store WHERE key = 'exam_system_v2'
  ) THEN
    RAISE EXCEPTION 'exam_system_v2 is missing; refusing direct-code backfill';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.site_content_store
    WHERE key = 'exam_system_v2'
      AND jsonb_typeof(payload->'candidates') IS DISTINCT FROM 'array'
  ) THEN
    RAISE EXCEPTION 'exam_system_v2 candidates payload is not an array';
  END IF;

  WITH candidates AS (
    SELECT candidate AS c,
      (regexp_match(
        lower(COALESCE(candidate->>'email', '')),
        '^skc2026([a-z0-9]+)@dlhsuyo\.primestem\.ng$'
      ))[1] AS alias_code
    FROM public.site_content_store AS store
    CROSS JOIN LATERAL jsonb_array_elements(store.payload->'candidates') AS elements(candidate)
    WHERE store.key = 'exam_system_v2'
      AND candidate->>'examId' = '11111111-1111-4111-8111-111111111101'
      AND candidate->>'accessCodeActive' = 'true'
      AND NULLIF(candidate->>'accessCode', '') IS NULL
  ), derived AS (
    SELECT c,
      CASE WHEN alias_code IS NOT NULL
        THEN 'SKC2026/' || upper(alias_code)
        ELSE NULL
      END AS recovered_code
    FROM candidates
  )
  SELECT
    COUNT(*),
    COUNT(*) FILTER (
      WHERE recovered_code IS NOT NULL
        AND c->>'accessCodeHint' = left(recovered_code, 4) || '••••' || right(recovered_code, 3)
    )
  INTO needs_migration, safely_recoverable
  FROM derived;

  IF needs_migration <> safely_recoverable THEN
    RAISE EXCEPTION 'Some active JSS codes do not match both the email alias and stored hint; no codes were changed';
  END IF;

  WITH all_active AS (
    SELECT candidate AS c,
      COALESCE(
        NULLIF(upper(regexp_replace(COALESCE(candidate->>'accessCode', ''), '[[:space:]]+', '', 'g')), ''),
        CASE
          WHEN (regexp_match(
            lower(COALESCE(candidate->>'email', '')),
            '^skc2026([a-z0-9]+)@dlhsuyo\.primestem\.ng$'
          ))[1] IS NOT NULL
          THEN 'SKC2026/' || upper((regexp_match(
            lower(COALESCE(candidate->>'email', '')),
            '^skc2026([a-z0-9]+)@dlhsuyo\.primestem\.ng$'
          ))[1])
          ELSE NULL
        END
      ) AS normalized_code
    FROM public.site_content_store AS store
    CROSS JOIN LATERAL jsonb_array_elements(store.payload->'candidates') AS elements(candidate)
    WHERE store.key = 'exam_system_v2'
      AND candidate->>'examId' = '11111111-1111-4111-8111-111111111101'
      AND candidate->>'accessCodeActive' = 'true'
  )
  SELECT EXISTS (
    SELECT 1
    FROM all_active
    WHERE normalized_code IS NOT NULL
    GROUP BY normalized_code
    HAVING COUNT(*) > 1
  )
  INTO has_code_collisions;

  IF has_code_collisions THEN
    RAISE EXCEPTION 'Active JSS access codes collide after normalization; no codes were changed';
  END IF;

  UPDATE public.site_content_store AS store
  SET payload = jsonb_set(
    store.payload,
    '{candidates}',
    (
      SELECT jsonb_agg(
        CASE
          WHEN candidate->>'examId' = '11111111-1111-4111-8111-111111111101'
            AND candidate->>'accessCodeActive' = 'true'
            AND NULLIF(candidate->>'accessCode', '') IS NULL
          THEN jsonb_set(
            candidate,
            '{accessCode}',
            to_jsonb(
              'SKC2026/' || upper((regexp_match(
                lower(COALESCE(candidate->>'email', '')),
                '^skc2026([a-z0-9]+)@dlhsuyo\.primestem\.ng$'
              ))[1])
            ),
            true
          )
          ELSE candidate
        END
        ORDER BY ordinal
      )
      FROM jsonb_array_elements(store.payload->'candidates') WITH ORDINALITY AS rows(candidate, ordinal)
    ),
    true
  ),
  updated_at = NOW()
  WHERE store.key = 'exam_system_v2';

  SELECT COUNT(*)
  INTO remaining_active_candidates
  FROM public.site_content_store AS store
  CROSS JOIN LATERAL jsonb_array_elements(store.payload->'candidates') AS elements(candidate)
  WHERE store.key = 'exam_system_v2'
    AND candidate->>'examId' = '11111111-1111-4111-8111-111111111101'
    AND candidate->>'accessCodeActive' = 'true'
    AND NULLIF(candidate->>'accessCode', '') IS NULL;

  IF remaining_active_candidates > 0 THEN
    RAISE EXCEPTION 'Direct-code backfill left active JSS candidates without a direct code';
  END IF;
END $$;
