import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Array "mo:core/Array";
import List "mo:core/List";
import Time "mo:core/Time";

module {
  type UserProfile = {
    name : Text;
  };

  type MoodEntry = {
    score : Nat;
    moodLabel : Text;
    notes : Text;
    timestamp : Time.Time;
  };

  type JournalEntry = {
    title : Text;
    content : Text;
    timestamp : Time.Time;
  };

  type WorkoutEntryOld = {
    workoutType : Text;
    durationMinutes : Nat;
    calories : Nat;
    timestamp : Time.Time;
  };

  type WorkoutEntryNew = {
    workoutType : Text;
    durationMinutes : Nat;
    timestamp : Time.Time;
  };

  type WaterEntryOld = {
    amountML : Nat;
    timestamp : Time.Time;
  };

  type WaterEntryNew = {
    amountGlasses : Nat;
    timestamp : Time.Time;
  };

  type OldActor = {
    userProfiles : Map.Map<Principal, UserProfile>;
    moodEntries : Map.Map<Principal, List.List<MoodEntry>>;
    journalEntries : Map.Map<Principal, List.List<JournalEntry>>;
    workoutEntries : Map.Map<Principal, List.List<WorkoutEntryOld>>;
    waterEntries : Map.Map<Principal, List.List<WaterEntryOld>>;
  };

  type NewActor = {
    userProfiles : Map.Map<Principal, UserProfile>;
    moodEntries : Map.Map<Principal, List.List<MoodEntry>>;
    journalEntries : Map.Map<Principal, List.List<JournalEntry>>;
    workoutEntries : Map.Map<Principal, List.List<WorkoutEntryNew>>;
    waterEntries : Map.Map<Principal, List.List<WaterEntryNew>>;
  };

  public func run(old : OldActor) : NewActor {
    let newWorkoutEntries = old.workoutEntries.map<Principal, List.List<WorkoutEntryOld>, List.List<WorkoutEntryNew>>(
      func(_k, oldList) {
        // convert individual entries to new format
        let entriesArray = oldList.toArray();
        let newEntries = entriesArray.map(
          func(e) { { workoutType = e.workoutType; durationMinutes = e.durationMinutes; timestamp = e.timestamp } },
        );
        List.fromArray(newEntries);
      }
    );
    let newWaterEntries = old.waterEntries.map<Principal, List.List<WaterEntryOld>, List.List<WaterEntryNew>>(
      func(_k, oldList) {
        let entriesArray = oldList.toArray();
        let newEntries = entriesArray.map(
          func(e) { { amountGlasses = e.amountML / 250; timestamp = e.timestamp } },
        );
        List.fromArray(newEntries);
      }
    );
    {
      old with
      workoutEntries = newWorkoutEntries;
      waterEntries = newWaterEntries;
    };
  };
};
