-- ==============================================================================
-- Migration 007: Đồng bộ parity Frontend/Backend cho profiles.privacy_mode & transactions.sentiment_rating (Quyết định 282)
-- ==============================================================================

-- 1. Thêm cột privacy_mode vào public.profiles để khớp với Profile.privacy_mode & SettingsView
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS privacy_mode BOOLEAN DEFAULT FALSE;

-- 2. Chuyển sentiment_rating về TEXT để khớp SentimentRating = 'WORTH_IT' | 'REGRET' | 'NORMAL'
ALTER TABLE public.transactions
  DROP CONSTRAINT IF EXISTS transactions_sentiment_rating_check;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'transactions'
      AND column_name = 'sentiment_rating'
      AND data_type IN ('integer', 'smallint', 'bigint')
  ) THEN
    ALTER TABLE public.transactions
      ALTER COLUMN sentiment_rating TYPE TEXT
      USING (
        CASE sentiment_rating
          WHEN 1 THEN 'WORTH_IT'
          WHEN -1 THEN 'REGRET'
          WHEN 0 THEN 'NORMAL'
          ELSE NULL
        END
      );
  END IF;
END $$;

ALTER TABLE public.transactions
  ADD CONSTRAINT transactions_sentiment_rating_check
  CHECK (sentiment_rating IS NULL OR sentiment_rating IN ('WORTH_IT', 'REGRET', 'NORMAL'));
