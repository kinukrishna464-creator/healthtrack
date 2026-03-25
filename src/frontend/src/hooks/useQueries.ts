import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  DailySummary,
  JournalEntry,
  MoodEntry,
  WeeklyMoodSummary,
  WorkoutEntry,
} from "../backend.d";
import { useActor } from "./useActor";

export type {
  DailySummary,
  JournalEntry,
  MoodEntry,
  WeeklyMoodSummary,
  WorkoutEntry,
};

export function useDailySummary() {
  const { actor, isFetching } = useActor();
  return useQuery<DailySummary>({
    queryKey: ["dailySummary"],
    queryFn: async () => {
      if (!actor)
        return {
          waterCount: 0n,
          journalEntries: 0n,
          workoutCount: 0n,
          workoutMinutes: 0n,
        };
      return actor.getDailySummary();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useTodayWaterCount() {
  const { actor, isFetching } = useActor();
  return useQuery<bigint>({
    queryKey: ["todayWater"],
    queryFn: async () => {
      if (!actor) return 0n;
      return actor.getTodaysWaterCount();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useWorkouts() {
  const { actor, isFetching } = useActor();
  return useQuery<WorkoutEntry[]>({
    queryKey: ["workouts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getWorkouts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMoodLogs() {
  const { actor, isFetching } = useActor();
  return useQuery<MoodEntry[]>({
    queryKey: ["moodLogs"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMoodLogs();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useWeeklyMoodSummary() {
  const { actor, isFetching } = useActor();
  return useQuery<WeeklyMoodSummary[]>({
    queryKey: ["weeklyMood"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getWeeklyMoodSummary();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useJournalEntries() {
  const { actor, isFetching } = useActor();
  return useQuery<JournalEntry[]>({
    queryKey: ["journalEntries"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getJournalEntries();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<{ name: string } | null>({
    queryKey: ["userProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useLogWater() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (glasses: bigint) => {
      if (!actor) throw new Error("Not connected");
      await actor.logWaterIntake(glasses);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["todayWater"] });
      qc.invalidateQueries({ queryKey: ["dailySummary"] });
    },
  });
}

export function useLogMood() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ score, notes }: { score: bigint; notes: string }) => {
      if (!actor) throw new Error("Not connected");
      await actor.logMood(score, notes);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["moodLogs"] });
      qc.invalidateQueries({ queryKey: ["weeklyMood"] });
      qc.invalidateQueries({ queryKey: ["dailySummary"] });
    },
  });
}

export function useLogWorkout() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      workoutType,
      durationMinutes,
    }: { workoutType: string; durationMinutes: bigint }) => {
      if (!actor) throw new Error("Not connected");
      await actor.logWorkout(workoutType, durationMinutes);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["workouts"] });
      qc.invalidateQueries({ queryKey: ["dailySummary"] });
    },
  });
}

export function useCreateJournal() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      title,
      content,
    }: { title: string; content: string }) => {
      if (!actor) throw new Error("Not connected");
      await actor.createJournalEntry(title, content);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["journalEntries"] });
      qc.invalidateQueries({ queryKey: ["dailySummary"] });
    },
  });
}
