import { Button } from "@/components/ui/button";
import { Activity, Brain, Droplets, Heart } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background:
          "linear-gradient(160deg, oklch(0.93 0.025 205) 0%, oklch(0.95 0.015 210) 40%, oklch(0.97 0.008 220) 100%)",
      }}
    >
      <div className="flex-1 flex items-center justify-center px-4">
        <div className="max-w-4xl w-full grid md:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center gap-2 mb-7">
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-xs">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl text-foreground tracking-tight">
                HealthTrack
              </span>
            </div>
            <h1 className="text-4xl font-bold text-foreground leading-tight mb-4">
              Monitor Your <br />
              <span className="text-primary">Mind & Body</span>
            </h1>
            <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
              Track mental health, workouts, daily water intake, and journal
              entries — all in one beautiful dashboard.
            </p>
            <Button
              data-ocid="login.primary_button"
              onClick={login}
              disabled={isLoggingIn}
              size="lg"
              className="bg-primary text-white hover:bg-primary/90 rounded-xl px-8 shadow-xs"
            >
              {isLoggingIn ? "Connecting..." : "Get Started — Log In"}
            </Button>
          </motion.div>

          {/* Right feature cards */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="grid grid-cols-2 gap-4"
          >
            {[
              {
                icon: Brain,
                label: "Mental Health",
                desc: "Track mood & stress levels",
                bg: "bg-purple-light",
                fg: "text-purple",
              },
              {
                icon: Activity,
                label: "Workouts",
                desc: "Log runs, gym & more",
                bg: "bg-teal-light",
                fg: "text-teal",
              },
              {
                icon: Droplets,
                label: "Water Intake",
                desc: "Hit your daily 8-glass goal",
                bg: "bg-blue-accent/10",
                fg: "text-blue-accent",
              },
              {
                icon: Heart,
                label: "Journal",
                desc: "Reflect on your day",
                bg: "bg-orange-light",
                fg: "text-orange",
              },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.08 }}
                className="bg-white rounded-2xl p-5 shadow-card border border-border"
              >
                <div
                  className={`w-10 h-10 rounded-xl ${item.bg} ${item.fg} flex items-center justify-center mb-3`}
                >
                  <item.icon className="w-5 h-5" />
                </div>
                <p className="font-semibold text-foreground text-sm">
                  {item.label}
                </p>
                <p className="text-muted-foreground text-xs mt-0.5">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
      <footer className="py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()}. Built with ♥ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noreferrer"
          className="underline hover:text-foreground"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
