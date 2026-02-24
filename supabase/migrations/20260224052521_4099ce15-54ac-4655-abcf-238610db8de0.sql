CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TYPE public.media_type AS ENUM ('anime', 'manga', 'movie');

-- WATCH HISTORY
CREATE TABLE public.watch_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  media_id TEXT NOT NULL,
  media_type public.media_type NOT NULL,
  episode_number INTEGER,
  progress_seconds INTEGER NOT NULL DEFAULT 0,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_watch_history_user ON public.watch_history(user_id);

CREATE UNIQUE INDEX idx_watch_history_unique_no_episode
ON public.watch_history(user_id, media_id, media_type)
WHERE episode_number IS NULL;

CREATE UNIQUE INDEX idx_watch_history_unique_episode
ON public.watch_history(user_id, media_id, media_type, episode_number)
WHERE episode_number IS NOT NULL;

ALTER TABLE public.watch_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own watch history"
ON public.watch_history FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own watch history"
ON public.watch_history FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own watch history"
ON public.watch_history FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own watch history"
ON public.watch_history FOR DELETE
USING (auth.uid() = user_id);

-- WATCHLIST
CREATE TABLE public.watchlist (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  media_id TEXT NOT NULL,
  media_type public.media_type NOT NULL,
  added_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_watchlist_user ON public.watchlist(user_id);

CREATE UNIQUE INDEX idx_watchlist_unique
ON public.watchlist(user_id, media_id, media_type);

ALTER TABLE public.watchlist ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own watchlist"
ON public.watchlist FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own watchlist"
ON public.watchlist FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own watchlist"
ON public.watchlist FOR DELETE
USING (auth.uid() = user_id);

-- USER PREFERENCES
CREATE TABLE public.user_preferences (
  user_id UUID NOT NULL PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  theme TEXT DEFAULT 'dark',
  autoplay BOOLEAN DEFAULT true,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own preferences"
ON public.user_preferences FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own preferences"
ON public.user_preferences FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own preferences"
ON public.user_preferences FOR UPDATE
USING (auth.uid() = user_id);