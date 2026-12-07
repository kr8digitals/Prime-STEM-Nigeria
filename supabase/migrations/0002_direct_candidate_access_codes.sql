-- Transition candidate authentication to direct, normalized access-code matching.
-- New application code reads and writes access_code only. The legacy hash
-- column is dropped only when it contains no records; otherwise this migration
-- stops instead of destroying data. Existing exam_system_v2 JSON state migrates
-- on its first application transaction: the DLHS JSS email alias is accepted
-- only when it reconstructs the stored masked hint. This SQL file deliberately
-- does not guess or rewrite candidate JSON payloads.

ALTER TABLE public.exam_candidates
  ADD COLUMN IF NOT EXISTS access_code TEXT;

DO $$
DECLARE
  has_legacy_hashes BOOLEAN;
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'exam_candidates'
      AND column_name = 'access_code_hash'
  ) THEN
    EXECUTE 'SELECT EXISTS (SELECT 1 FROM public.exam_candidates WHERE access_code_hash IS NOT NULL)'
      INTO has_legacy_hashes;
    IF has_legacy_hashes THEN
      RAISE EXCEPTION 'exam_candidates still contains hashed access codes; reconcile and populate access_code before applying this migration';
    END IF;

    DROP INDEX IF EXISTS public.uq_exam_candidates_active_code_hash;
    ALTER TABLE public.exam_candidates DROP COLUMN access_code_hash;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS uq_exam_candidates_access_code
  ON public.exam_candidates (
    UPPER(REGEXP_REPLACE(access_code, '[[:space:]]+', '', 'g'))
  )
  WHERE access_code IS NOT NULL;
