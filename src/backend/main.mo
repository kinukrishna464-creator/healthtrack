import Time "mo:core/Time";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Runtime "mo:core/Runtime";
import Migration "migration";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

(with migration = Migration.run) actor {
  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Types
  public type UserProfile = {
    name : Text;
  };

  public type MoodEntry = {
    score : Nat;
    moodLabel : Text;
    notes : Text;
    timestamp : Time.Time;
  };

  public type JournalEntry = {
    title : Text;
    content : Text;
    timestamp : Time.Time;
  };

  public type WorkoutEntry = {
    workoutType : Text;
    durationMinutes : Nat;
    timestamp : Time.Time;
  };

  public type WaterEntry = {
    amountGlasses : Nat;
    timestamp : Time.Time;
  };

  public type DailySummary = {
    workoutMinutes : Nat;
    workoutCount : Nat;
    moodScore : ?Nat;
    waterCount : Nat;
    journalEntries : Nat;
  };

  public type WeeklyMoodSummary = {
    dayTimestamp : Time.Time;
    averageMood : Nat;
  };

  // Data Storage
  let userProfiles = Map.empty<Principal, UserProfile>();
  let moodEntries = Map.empty<Principal, List.List<MoodEntry>>();
  let journalEntries = Map.empty<Principal, List.List<JournalEntry>>();
  let workoutEntries = Map.empty<Principal, List.List<WorkoutEntry>>();
  let waterEntries = Map.empty<Principal, List.List<WaterEntry>>();

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Helper function to get today's timestamp (starts at midnight)
  func getTodayTimestamp() : Time.Time {
    let now = Time.now();
    let oneDayNS = 24 * 60 * 60 * 1000_000_000;
    now - (now % oneDayNS);
  };

  func isToday(ts : Time.Time) : Bool {
    let dayTimestamp = ts - (ts % (24 * 60 * 60 * 1000_000_000));
    dayTimestamp == getTodayTimestamp();
  };

  // Workout Tracking

  public shared ({ caller }) func logWorkout(workoutType : Text, durationMinutes : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can log workouts");
    };
    let entry : WorkoutEntry = {
      workoutType;
      durationMinutes;
      timestamp = Time.now();
    };

    let existingEntries = switch (workoutEntries.get(caller)) {
      case (null) { List.empty<WorkoutEntry>() };
      case (?entries) { entries };
    };
    existingEntries.add(entry);
    workoutEntries.add(caller, existingEntries);
  };

  public query ({ caller }) func getWorkouts() : async [WorkoutEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view workouts");
    };
    switch (workoutEntries.get(caller)) {
      case (null) { [] };
      case (?entries) { entries.toArray() };
    };
  };

  public query ({ caller }) func getTodaysWorkoutMinutes() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view workout minutes");
    };
    switch (workoutEntries.get(caller)) {
      case (null) { 0 };
      case (?entries) {
        let todayEntries = entries.filter(func(entry) { isToday(entry.timestamp) });
        todayEntries.toArray().foldLeft(0, func(acc, entry) { acc + entry.durationMinutes });
      };
    };
  };

  // Mood/Mental Health Logging

  public shared ({ caller }) func logMood(score : Nat, notes : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can log mood");
    };

    if (score < 1 or score > 5) {
      Runtime.trap("Score must be between 1 and 5");
    };

    let moodLabel = switch (score) {
      case (1) { "Terrible" };
      case (2) { "Bad" };
      case (3) { "Okay" };
      case (4) { "Good" };
      case (5) { "Great" };
      case (_) { "Unknown" };
    };

    let entry : MoodEntry = {
      score;
      moodLabel;
      notes;
      timestamp = Time.now();
    };

    let existingEntries = switch (moodEntries.get(caller)) {
      case (null) { List.empty<MoodEntry>() };
      case (?entries) { entries };
    };

    existingEntries.add(entry);
    moodEntries.add(caller, existingEntries);
  };

  public query ({ caller }) func getMoodLogs() : async [MoodEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view mood logs");
    };
    switch (moodEntries.get(caller)) {
      case (null) { [] };
      case (?entries) { entries.toArray() };
    };
  };

  public query ({ caller }) func getTodaysMood() : async ?MoodEntry {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view today's mood");
    };
    switch (moodEntries.get(caller)) {
      case (null) { null };
      case (?entries) {
        let todayEntries = entries.filter(func(entry) { isToday(entry.timestamp) });
        switch (todayEntries.isEmpty()) {
          case (true) { null };
          case (false) {
            let todayArray = todayEntries.toArray();
            if (todayArray.isEmpty()) { null } else {
              ?todayArray[todayArray.size() - 1];
            };
          };
        };
      };
    };
  };

  public query ({ caller }) func getWeeklyMoodSummary() : async [WeeklyMoodSummary] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view weekly mood summary");
    };
    switch (moodEntries.get(caller)) {
      case (null) { [] };
      case (?entries) {
        let todayTs = getTodayTimestamp();
        let summaries = List.empty<WeeklyMoodSummary>();

        for (day in Nat.range(0, 7)) {
          let dayTs = todayTs - (day.toInt() * 24 * 60 * 60 * 1000_000_000);
          let dayEntries = entries.filter(
            func(entry) {
              let dayTimestamp = entry.timestamp - (entry.timestamp % (24 * 60 * 60 * 1000_000_000));
              dayTimestamp == dayTs;
            }
          );
          switch (dayEntries.isEmpty()) {
            case (true) {};
            case (false) {
              let total = dayEntries.toArray().foldLeft(0, func(acc, entry) { acc + entry.score });
              let avg = total / dayEntries.size();
              summaries.add({
                dayTimestamp = dayTs;
                averageMood = avg;
              });
            };
          };
        };

        summaries.reverse().toArray();
      };
    };
  };

  // Water Intake Tracking

  public shared ({ caller }) func logWaterIntake(amountGlasses : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can log water intake");
    };

    let entry : WaterEntry = {
      amountGlasses;
      timestamp = Time.now();
    };

    let existingEntries = switch (waterEntries.get(caller)) {
      case (null) { List.empty<WaterEntry>() };
      case (?entries) { entries };
    };
    existingEntries.add(entry);
    waterEntries.add(caller, existingEntries);
  };

  public query ({ caller }) func getTodaysWaterCount() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view water count");
    };
    switch (waterEntries.get(caller)) {
      case (null) { 0 };
      case (?entries) {
        let todayEntries = entries.filter(func(entry) { isToday(entry.timestamp) });
        todayEntries.toArray().foldLeft(0, func(acc, entry) { acc + entry.amountGlasses });
      };
    };
  };

  public shared ({ caller }) func resetTodaysWaterCount() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can reset water count");
    };
    switch (waterEntries.get(caller)) {
      case (null) {};
      case (?entries) {
        let filtered = entries.filter(
          func(entry) {
            let dayTimestamp = entry.timestamp - (entry.timestamp % (24 * 60 * 60 * 1000_000_000));
            dayTimestamp != getTodayTimestamp();
          }
        );
        waterEntries.add(caller, filtered);
      };
    };
  };

  // Journal Entries

  public shared ({ caller }) func createJournalEntry(title : Text, content : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create journal entries");
    };

    let entry : JournalEntry = {
      title;
      content;
      timestamp = Time.now();
    };

    let existingEntries = switch (journalEntries.get(caller)) {
      case (null) { List.empty<JournalEntry>() };
      case (?entries) { entries };
    };
    existingEntries.add(entry);
    journalEntries.add(caller, existingEntries);
  };

  public query ({ caller }) func getJournalEntries() : async [JournalEntry] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view journal entries");
    };
    switch (journalEntries.get(caller)) {
      case (null) { [] };
      case (?entries) {
        let entriesArray = entries.toArray();
        let reversedEntries = entriesArray.reverse();
        reversedEntries;
      };
    };
  };

  public query ({ caller }) func getTodaysJournalEntryCount() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view journal entry count");
    };
    switch (journalEntries.get(caller)) {
      case (null) { 0 };
      case (?entries) {
        entries.toArray().filter(func(entry) { isToday(entry.timestamp) }).size();
      };
    };
  };

  // Daily Progress Summary

  public query ({ caller }) func getDailySummary() : async DailySummary {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view daily summary");
    };

    // Workouts
    let todayWorkouts = switch (workoutEntries.get(caller)) {
      case (null) { List.empty<WorkoutEntry>() };
      case (?entries) {
        entries.filter(func(entry) { isToday(entry.timestamp) });
      };
    };
    let workoutCount = todayWorkouts.toArray().size();
    let workoutMinutes = todayWorkouts.toArray().foldLeft(0, func(acc, entry) { acc + entry.durationMinutes });

    // Mood
    let todayMood = switch (moodEntries.get(caller)) {
      case (null) { null };
      case (?entries) {
        let todayEntries = entries.filter(func(entry) { isToday(entry.timestamp) });
        switch (todayEntries.isEmpty()) {
          case (true) { null };
          case (false) {
            let todayArray = todayEntries.toArray();
            if (todayArray.isEmpty()) { null } else {
              ?todayArray[todayArray.size() - 1].score;
            };
          };
        };
      };
    };

    // Water
    let todayWater = switch (waterEntries.get(caller)) {
      case (null) { List.empty<WaterEntry>() };
      case (?entries) { entries.filter(func(entry) { isToday(entry.timestamp) }) };
    };
    let waterCount = todayWater.toArray().foldLeft(0, func(acc, entry) { acc + entry.amountGlasses });

    // Journal
    let todayJournalCount = switch (journalEntries.get(caller)) {
      case (null) { 0 };
      case (?entries) {
        let todayEntries = entries.filter(func(entry) { isToday(entry.timestamp) });
        todayEntries.toArray().size();
      };
    };

    {
      workoutMinutes;
      workoutCount;
      moodScore = todayMood;
      waterCount;
      journalEntries = todayJournalCount;
    };
  };
};
