import { create } from "zustand";
import { persist } from "zustand/middleware";
import { supabase } from "@/integrations/supabase/client";

type MediaType = "anime" | "manga" | "movie";

interface WatchState {
  mediaId: string | null;
  mediaType: MediaType | null;
  episodeNumber: number | null;
  progressSeconds: number;
  durationSeconds: number;

  setMedia: (
    mediaId: string,
    mediaType: MediaType,
    episodeNumber?: number
  ) => void;

  setDuration: (duration: number) => void;
  updateProgress: (seconds: number) => void;
  reset: () => void;

  syncToDatabase: () => Promise<void>;
}

export const useWatchStore = create<WatchState>()(
  persist(
    (set, get) => ({
      mediaId: null,
      mediaType: null,
      episodeNumber: null,
      progressSeconds: 0,
      durationSeconds: 0,

      setMedia: (mediaId, mediaType, episodeNumber = null) =>
        set({
          mediaId,
          mediaType,
          episodeNumber,
          progressSeconds: 0,
          durationSeconds: 0,
        }),

      setDuration: (duration) =>
        set({
          durationSeconds: duration,
        }),

      updateProgress: (seconds) =>
        set({
          progressSeconds: seconds,
        }),

      reset: () =>
        set({
          mediaId: null,
          mediaType: null,
          episodeNumber: null,
          progressSeconds: 0,
          durationSeconds: 0,
        }),

      syncToDatabase: async () => {
        const {
          mediaId,
          mediaType,
          episodeNumber,
          progressSeconds,
          durationSeconds,
        } = get();

        if (!mediaId || !mediaType) return;

        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) return;

        await supabase.from("watch_history").upsert(
          {
            user_id: user.id,
            media_id: mediaId,
            media_type: mediaType,
            episode_number: episodeNumber,
            progress_seconds: progressSeconds,
            duration_seconds: durationSeconds,
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: "user_id,media_id,episode_number",
          }
        );
      },
    }),
    {
      name: "watch-progress-storage",
    }
  )
);