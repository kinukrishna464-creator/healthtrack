import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookOpen,
  Brain,
  ChevronRight,
  Droplets,
  Dumbbell,
  Footprints,
  MapPin,
  Plus,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import type { Page } from "../App";
import LogMoodModal from "../components/modals/LogMoodModal";
import NewJournalModal from "../components/modals/NewJournalModal";
import TrackWorkoutModal from "../components/modals/TrackWorkoutModal";
import {
  useDailySummary,
  useJournalEntries,
  useLogWater,
  useMoodLogs,
  useTodayWaterCount,
  useUserProfile,
  useWeeklyMoodSummary,
  useWorkouts,
} from "../hooks/useQueries";

const WATER_GOAL = 8;
const WORKOUT_GOAL = 50;

const moodEmojis: Record<number, string> = {
  1: "😢",
  2: "😟",
  3: "😐",
  4: "😊",
  5: "😄",
};
const moodLabels: Record<number, string> = {
  1: "Sad",
  2: "Anxious",
  3: "Neutral",
  4: "Happy",
  5: "Energetic",
};

function CircularRing({
  value,
  max,
  color,
  icon,
  stat,
  sublabel,
}: {
  value: number;
  max: number;
  color: string;
  icon: React.ReactNode;
  stat: string;
  sublabel: string;
}) {
  const pct = Math.min(value / max, 1);
  const r = 38;
  const circ = 2 * Math.PI * r;
  const dash = circ * pct;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-24 h-24">
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full -rotate-90"
          aria-hidden="true"
        >
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke="#E5E7EB"
            strokeWidth="10"
          />
          <circle
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeDasharray={`${dash} ${circ}`}
            strokeLinecap="round"
            style={{ transition: "stroke-dasharray 0.7s ease" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span style={{ color }}>{icon}</span>
        </div>
      </div>
      <p className="text-sm font-bold text-foreground leading-none">{stat}</p>
      <p className="text-xs text-muted-foreground">{sublabel}</p>
    </div>
  );
}

function WaterBottle({ filled, total }: { filled: number; total: number }) {
  const pct = Math.min(filled / total, 1);
  const bottleH = 140;
  const waterH = bottleH * pct;
  const waterY = bottleH - waterH + 20;
  return (
    <svg
      width="80"
      height="180"
      viewBox="0 0 80 180"
      fill="none"
      role="img"
      aria-labelledby="bottle-title"
    >
      <title id="bottle-title">
        {filled} of {total} glasses
      </title>
      {/* Bottle neck */}
      <rect
        x="28"
        y="4"
        width="24"
        height="20"
        rx="4"
        fill="none"
        stroke="#9CA3AF"
        strokeWidth="2"
      />
      {/* Bottle body */}
      <rect
        x="8"
        y="22"
        width="64"
        height="140"
        rx="16"
        fill="none"
        stroke="#9CA3AF"
        strokeWidth="2"
      />
      {/* Water fill */}
      <clipPath id="bottleClip">
        <rect x="10" y="24" width="60" height="136" rx="14" />
      </clipPath>
      <rect
        x="10"
        y={waterY}
        width="60"
        height={waterH}
        rx="0"
        fill="#4A90B8"
        fillOpacity="0.45"
        clipPath="url(#bottleClip)"
        style={{ transition: "all 0.6s ease" }}
      />
      {/* Wave highlight */}
      {pct > 0 && (
        <ellipse
          cx="40"
          cy={waterY + 2}
          rx="26"
          ry="5"
          fill="#4A90B8"
          fillOpacity="0.35"
          clipPath="url(#bottleClip)"
        />
      )}
    </svg>
  );
}

interface DashboardProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export default function Dashboard({ currentPage, onNavigate }: DashboardProps) {
  const [moodOpen, setMoodOpen] = useState(false);
  const [workoutOpen, setWorkoutOpen] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);

  const { data: summary, isLoading } = useDailySummary();
  const { data: waterCount = 0n } = useTodayWaterCount();
  const { data: workouts = [] } = useWorkouts();
  const { data: moodLogs = [] } = useMoodLogs();
  const { data: weeklyMood = [] } = useWeeklyMoodSummary();
  const { data: journalEntries = [] } = useJournalEntries();
  const { data: profile } = useUserProfile();
  const logWater = useLogWater();

  const userName = profile?.name || "there";
  const todayDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const workoutMinutes = Number(summary?.workoutMinutes ?? 0n);
  const glasses = Number(waterCount);
  const latestMood = moodLogs.length > 0 ? moodLogs[moodLogs.length - 1] : null;
  const moodScore = latestMood ? Number(latestMood.score) : 0;
  const journalCount = Number(summary?.journalEntries ?? 0n);

  // Last 7 workouts for activity bar chart
  const last7Days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const workoutChartData = last7Days.map((day, i) => ({
    day,
    mins: workouts[workouts.length - 7 + i]
      ? Number(workouts[workouts.length - 7 + i].durationMinutes)
      : 0,
  }));

  // Weekly mood chart
  const moodChartData =
    weeklyMood.length > 0
      ? weeklyMood.map((entry, i) => ({
          day: last7Days[i % 7],
          score: Number(entry.averageMood),
        }))
      : last7Days.map((day) => ({ day, score: 0 }));

  const handleAddGlass = async () => {
    try {
      await logWater.mutateAsync(1n);
      toast.success("Glass of water logged! 💧");
    } catch {
      toast.error("Failed to log water.");
    }
  };

  // Render sections based on current page
  const showDashboard = currentPage === "dashboard";

  return (
    <div className="max-w-[1040px] mx-auto px-6 py-8">
      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-[30px] font-bold text-foreground tracking-tight">
          Welcome back, {userName}!
        </h1>
        <p className="text-muted-foreground text-sm mt-1">{todayDate}</p>
      </motion.div>

      {showDashboard && (
        <>
          {/* Row 1: Daily Progress + Daily Goals */}
          <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-5 mb-5">
            {/* Daily Progress Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
            >
              <Card className="shadow-card border-border bg-white">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold text-foreground">
                      Daily Progress
                    </CardTitle>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="flex gap-8 justify-around py-2">
                      {[0, 1, 2, 3].map((i) => (
                        <Skeleton key={i} className="w-24 h-28 rounded-xl" />
                      ))}
                    </div>
                  ) : (
                    <div className="flex gap-2 justify-around">
                      <CircularRing
                        value={workoutMinutes}
                        max={WORKOUT_GOAL}
                        color="#2FB7A6"
                        icon={<Dumbbell className="w-5 h-5" />}
                        stat={`${workoutMinutes}/${WORKOUT_GOAL}`}
                        sublabel="mins"
                      />
                      <CircularRing
                        value={glasses}
                        max={WATER_GOAL}
                        color="#4A90B8"
                        icon={<Droplets className="w-5 h-5" />}
                        stat={`${glasses}/${WATER_GOAL}`}
                        sublabel="glasses"
                      />
                      <CircularRing
                        value={moodScore}
                        max={5}
                        color="#9B72CF"
                        icon={
                          <span className="text-lg">
                            {moodEmojis[moodScore] ?? "😐"}
                          </span>
                        }
                        stat={`${moodScore}/5`}
                        sublabel="mood"
                      />
                      <CircularRing
                        value={journalCount > 0 ? 1 : 0}
                        max={1}
                        color="#E8824A"
                        icon={<BookOpen className="w-5 h-5" />}
                        stat={journalCount > 0 ? "Done" : "0/1"}
                        sublabel="journal"
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Daily Goals Card */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="shadow-card border-border bg-white h-full">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold text-foreground">
                      Daily Goals
                    </CardTitle>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    {
                      label: "Workout",
                      value: workoutMinutes,
                      max: WORKOUT_GOAL,
                      unit: "min",
                      color: "#2FB7A6",
                    },
                    {
                      label: "Water",
                      value: glasses,
                      max: WATER_GOAL,
                      unit: "glasses",
                      color: "#4A90B8",
                    },
                    {
                      label: "Mood",
                      value: moodScore,
                      max: 5,
                      unit: "/5",
                      color: "#9B72CF",
                    },
                    {
                      label: "Journal",
                      value: journalCount > 0 ? 1 : 0,
                      max: 1,
                      unit: "entry",
                      color: "#E8824A",
                    },
                  ].map((goal) => {
                    const pct = Math.min(
                      Math.round((goal.value / goal.max) * 100),
                      100,
                    );
                    return (
                      <div key={goal.label}>
                        <div className="flex justify-between mb-1">
                          <span className="text-xs font-medium text-foreground">
                            {goal.label}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {pct}%
                          </span>
                        </div>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: goal.color,
                            }}
                          />
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {goal.value} / {goal.max} {goal.unit}
                        </p>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Row 2: 4 equal columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Activity Tracking */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <Card className="shadow-card border-border bg-white h-full">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                      <Dumbbell className="w-3.5 h-3.5 text-teal" /> Activity
                    </CardTitle>
                    <button
                      type="button"
                      data-ocid="activity.open_modal_button"
                      onClick={() => setWorkoutOpen(true)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={90}>
                    <BarChart data={workoutChartData} barSize={8}>
                      <XAxis
                        dataKey="day"
                        tick={{ fontSize: 9 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        formatter={(v: number) => [`${v} min`, "Duration"]}
                      />
                      <Bar dataKey="mins" radius={[3, 3, 0, 0]}>
                        {workoutChartData.map((entry, idx) => (
                          <Cell
                            key={entry.day + String(idx)}
                            fill={entry.mins > 0 ? "#2FB7A6" : "#E5E7EB"}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Footprints className="w-3 h-3 text-teal" />
                        <span className="text-sm font-bold text-foreground">
                          12,450
                        </span>
                      </div>
                      <p className="text-[10px] text-muted-foreground">steps</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <MapPin className="w-3 h-3 text-blue-accent" />
                        <span className="text-sm font-bold text-foreground">
                          5.2
                        </span>
                      </div>
                      <p className="text-[10px] text-muted-foreground">km</p>
                    </div>
                  </div>
                  <Button
                    data-ocid="activity.log_workout_button"
                    size="sm"
                    onClick={() => setWorkoutOpen(true)}
                    className="w-full mt-3 text-xs h-8 bg-teal text-white hover:bg-teal/90 rounded-lg"
                  >
                    <Plus className="w-3 h-3 mr-1" /> Log Workout
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Mental Health */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="shadow-card border-border bg-white h-full">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                      <Brain className="w-3.5 h-3.5 text-purple" /> Mental
                      Health
                    </CardTitle>
                    <button
                      type="button"
                      data-ocid="mental.open_section_button"
                      onClick={() => onNavigate("mental")}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={90}>
                    <BarChart data={moodChartData} barSize={8}>
                      <XAxis
                        dataKey="day"
                        tick={{ fontSize: 9 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis domain={[0, 5]} hide />
                      <Tooltip
                        formatter={(v: number) => [
                          `${moodEmojis[v] ?? ""} ${v}/5`,
                          "Mood",
                        ]}
                      />
                      <Bar dataKey="score" radius={[3, 3, 0, 0]}>
                        {moodChartData.map((entry, idx) => (
                          <Cell
                            key={entry.day + String(idx)}
                            fill={entry.score > 0 ? "#9B72CF" : "#E5E7EB"}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex items-center gap-1.5 flex-1">
                      {[1, 2, 3, 4, 5].map((score) => (
                        <button
                          type="button"
                          key={score}
                          data-ocid={`mood.score_${score}.button`}
                          className={`text-lg transition-transform hover:scale-110 ${
                            moodScore === score ? "scale-110" : "opacity-60"
                          }`}
                          onClick={() => setMoodOpen(true)}
                          title={moodLabels[score]}
                        >
                          {moodEmojis[score]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <Button
                    data-ocid="mental.log_mood_button"
                    size="sm"
                    onClick={() => setMoodOpen(true)}
                    className="w-full mt-3 text-xs h-8 bg-purple text-white hover:bg-purple/90 rounded-lg"
                  >
                    <Plus className="w-3 h-3 mr-1" /> Log Mood
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Water Tracker */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              <Card className="shadow-card border-border bg-white h-full">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                      <Droplets className="w-3.5 h-3.5 text-blue-accent" />{" "}
                      Water
                    </CardTitle>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-3">
                  <WaterBottle filled={glasses} total={WATER_GOAL} />
                  <p className="text-sm font-semibold text-foreground">
                    {glasses} of {WATER_GOAL} glasses
                  </p>
                  <p className="text-xs text-muted-foreground -mt-2">
                    {glasses >= WATER_GOAL
                      ? "Goal reached! 🎉"
                      : `${WATER_GOAL - glasses} more to go`}
                  </p>
                  <Button
                    data-ocid="water.add_glass_button"
                    size="sm"
                    onClick={handleAddGlass}
                    disabled={logWater.isPending}
                    className="w-full text-xs h-8 bg-primary text-white hover:bg-primary/90 rounded-lg"
                  >
                    <Plus className="w-3 h-3 mr-1" /> Add Glass
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Journal */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="shadow-card border-border bg-white h-full">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-orange" /> Journal
                    </CardTitle>
                    <button
                      type="button"
                      data-ocid="journal.open_page_button"
                      onClick={() => onNavigate("journal")}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <Button
                    data-ocid="journal.new_entry_button"
                    size="sm"
                    variant="outline"
                    onClick={() => setJournalOpen(true)}
                    className="w-full text-xs h-8 rounded-full border-orange/40 text-orange hover:bg-orange/5"
                  >
                    <Plus className="w-3 h-3 mr-1" /> New Entry
                  </Button>
                  {journalEntries.length === 0 ? (
                    <div
                      data-ocid="journal.empty_state"
                      className="text-center py-4 text-muted-foreground text-xs"
                    >
                      <BookOpen className="w-6 h-6 mx-auto mb-1 opacity-30" />
                      No entries yet
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {journalEntries.slice(0, 3).map((entry, i) => (
                        <div
                          key={String(entry.timestamp)}
                          data-ocid={`journal.item.${i + 1}`}
                          className="border-b border-border/50 pb-2 last:border-0"
                        >
                          <p className="text-xs font-medium text-foreground truncate">
                            {entry.title}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            {new Date(
                              Number(entry.timestamp / 1_000_000n),
                            ).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </>
      )}

      {/* Activity section view */}
      {currentPage === "activity" && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Card className="shadow-card border-border bg-white">
              <CardHeader>
                <CardTitle className="text-base font-semibold">
                  Workout History (7 days)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={workoutChartData}>
                    <XAxis
                      dataKey="day"
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(v: number) => [`${v} min`, "Duration"]}
                    />
                    <Bar dataKey="mins" radius={[4, 4, 0, 0]}>
                      {workoutChartData.map((entry, idx) => (
                        <Cell
                          key={entry.day + String(idx)}
                          fill={entry.mins > 0 ? "#2FB7A6" : "#E5E7EB"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-border">
                  <div className="text-center">
                    <p className="text-xl font-bold text-foreground">
                      {workoutMinutes}
                    </p>
                    <p className="text-xs text-muted-foreground">mins today</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-foreground">12,450</p>
                    <p className="text-xs text-muted-foreground">steps</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-foreground">5.2 km</p>
                    <p className="text-xs text-muted-foreground">distance</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-card border-border bg-white">
              <CardHeader>
                <CardTitle className="text-base font-semibold">
                  Recent Workouts
                </CardTitle>
              </CardHeader>
              <CardContent>
                {workouts.length === 0 ? (
                  <div
                    data-ocid="workout.empty_state"
                    className="text-center py-8 text-muted-foreground text-sm"
                  >
                    <Dumbbell className="w-10 h-10 mx-auto mb-3 opacity-25" />
                    No workouts logged yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {workouts
                      .slice(-6)
                      .reverse()
                      .map((w, i) => (
                        <div
                          key={String(w.timestamp)}
                          data-ocid={`workout.item.${i + 1}`}
                          className="flex items-center justify-between py-2 border-b border-border/50 last:border-0"
                        >
                          <div>
                            <p className="text-sm font-medium text-foreground">
                              {w.workoutType}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(
                                Number(w.timestamp / 1_000_000n),
                              ).toLocaleDateString()}
                            </p>
                          </div>
                          <span className="text-sm font-semibold text-teal">
                            {String(w.durationMinutes)} min
                          </span>
                        </div>
                      ))}
                  </div>
                )}
                <Button
                  data-ocid="activity.log_workout_button"
                  onClick={() => setWorkoutOpen(true)}
                  className="w-full mt-4 bg-teal text-white hover:bg-teal/90 rounded-xl"
                >
                  <Plus className="w-4 h-4 mr-2" /> Log Workout
                </Button>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      )}

      {/* Mental Health section view */}
      {currentPage === "mental" && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Card className="shadow-card border-border bg-white">
              <CardHeader>
                <CardTitle className="text-base font-semibold">
                  Weekly Mood Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={moodChartData}>
                    <XAxis
                      dataKey="day"
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 5]}
                      tick={{ fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(v: number) => [
                        `${moodEmojis[v] ?? ""} ${v}/5`,
                        "Mood",
                      ]}
                    />
                    <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                      {moodChartData.map((entry, idx) => (
                        <Cell
                          key={entry.day + String(idx)}
                          fill={entry.score > 0 ? "#9B72CF" : "#E5E7EB"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="shadow-card border-border bg-white">
              <CardHeader>
                <CardTitle className="text-base font-semibold">
                  Log Your Mood
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-around mb-6">
                  {[1, 2, 3, 4, 5].map((score) => (
                    <button
                      type="button"
                      key={score}
                      data-ocid={`mood.score_${score}.button`}
                      onClick={() => setMoodOpen(true)}
                      className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-all hover:bg-purple-light ${
                        moodScore === score ? "bg-purple-light scale-110" : ""
                      }`}
                    >
                      <span className="text-3xl">{moodEmojis[score]}</span>
                      <span className="text-xs text-muted-foreground">
                        {moodLabels[score]}
                      </span>
                    </button>
                  ))}
                </div>
                {latestMood && (
                  <div className="bg-purple-light rounded-xl p-4 mb-4">
                    <p className="text-sm font-medium text-foreground">
                      Latest entry
                    </p>
                    <p className="text-lg">
                      {moodEmojis[Number(latestMood.score)]}{" "}
                      {moodLabels[Number(latestMood.score)]} —{" "}
                      {Number(latestMood.score)}/5
                    </p>
                    {latestMood.notes && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {latestMood.notes}
                      </p>
                    )}
                  </div>
                )}
                <Button
                  data-ocid="mental.log_mood_button"
                  onClick={() => setMoodOpen(true)}
                  className="w-full bg-purple text-white hover:bg-purple/90 rounded-xl"
                >
                  <Plus className="w-4 h-4 mr-2" /> Log Mood
                </Button>
              </CardContent>
            </Card>

            <Card className="shadow-card border-border bg-white md:col-span-2">
              <CardHeader>
                <CardTitle className="text-base font-semibold">
                  Mood History
                </CardTitle>
              </CardHeader>
              <CardContent>
                {moodLogs.length === 0 ? (
                  <div
                    data-ocid="mood.empty_state"
                    className="text-center py-8 text-muted-foreground text-sm"
                  >
                    <Brain className="w-10 h-10 mx-auto mb-3 opacity-25" />
                    No mood entries yet. Log your first mood!
                  </div>
                ) : (
                  <div className="space-y-2">
                    {moodLogs
                      .slice(-8)
                      .reverse()
                      .map((entry, i) => (
                        <div
                          key={String(entry.timestamp)}
                          data-ocid={`mood.item.${i + 1}`}
                          className="flex items-center gap-3 py-2 border-b border-border/50 last:border-0"
                        >
                          <span className="text-2xl">
                            {moodEmojis[Number(entry.score)]}
                          </span>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-foreground">
                              {entry.moodLabel} — {String(entry.score)}/5
                            </p>
                            {entry.notes && (
                              <p className="text-xs text-muted-foreground truncate">
                                {entry.notes}
                              </p>
                            )}
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {new Date(
                              Number(entry.timestamp / 1_000_000n),
                            ).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </motion.div>
      )}

      <LogMoodModal open={moodOpen} onClose={() => setMoodOpen(false)} />
      <TrackWorkoutModal
        open={workoutOpen}
        onClose={() => setWorkoutOpen(false)}
      />
      <NewJournalModal
        open={journalOpen}
        onClose={() => setJournalOpen(false)}
      />
    </div>
  );
}
