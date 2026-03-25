import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface DailySummary {
    waterCount: bigint;
    journalEntries: bigint;
    workoutCount: bigint;
    moodScore?: bigint;
    workoutMinutes: bigint;
}
export type Time = bigint;
export interface JournalEntry {
    title: string;
    content: string;
    timestamp: Time;
}
export interface WeeklyMoodSummary {
    averageMood: bigint;
    dayTimestamp: Time;
}
export interface WorkoutEntry {
    durationMinutes: bigint;
    timestamp: Time;
    workoutType: string;
}
export interface UserProfile {
    name: string;
}
export interface MoodEntry {
    score: bigint;
    notes: string;
    moodLabel: string;
    timestamp: Time;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createJournalEntry(title: string, content: string): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDailySummary(): Promise<DailySummary>;
    getJournalEntries(): Promise<Array<JournalEntry>>;
    getMoodLogs(): Promise<Array<MoodEntry>>;
    getTodaysJournalEntryCount(): Promise<bigint>;
    getTodaysMood(): Promise<MoodEntry | null>;
    getTodaysWaterCount(): Promise<bigint>;
    getTodaysWorkoutMinutes(): Promise<bigint>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWeeklyMoodSummary(): Promise<Array<WeeklyMoodSummary>>;
    getWorkouts(): Promise<Array<WorkoutEntry>>;
    isCallerAdmin(): Promise<boolean>;
    logMood(score: bigint, notes: string): Promise<void>;
    logWaterIntake(amountGlasses: bigint): Promise<void>;
    logWorkout(workoutType: string, durationMinutes: bigint): Promise<void>;
    resetTodaysWaterCount(): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
