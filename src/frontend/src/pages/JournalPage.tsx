import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Calendar, Plus } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import NewJournalModal from "../components/modals/NewJournalModal";
import { useJournalEntries } from "../hooks/useQueries";

export default function JournalPage() {
  const [newOpen, setNewOpen] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const { data: entries = [], isLoading } = useJournalEntries();

  const selectedEntry = selected !== null ? entries[selected] : null;

  return (
    <div className="max-w-[1040px] mx-auto px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8"
      >
        <div>
          <h1 className="text-[30px] font-bold text-foreground tracking-tight">
            Journal
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Capture your thoughts and reflections
          </p>
        </div>
        <Button
          data-ocid="journal.new_entry_button"
          onClick={() => setNewOpen(true)}
          className="bg-primary text-white hover:bg-primary/90 rounded-xl"
        >
          <Plus className="w-4 h-4 mr-2" /> New Entry
        </Button>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-5">
        {/* Entry list */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.05 }}
        >
          <Card className="shadow-card border-border bg-white">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">
                Recent Entries
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[520px]">
                {isLoading ? (
                  <div className="p-4 space-y-3">
                    {[0, 1, 2, 3].map((i) => (
                      <Skeleton key={i} className="h-14 w-full rounded-lg" />
                    ))}
                  </div>
                ) : entries.length === 0 ? (
                  <div
                    data-ocid="journal.empty_state"
                    className="text-center py-12 text-muted-foreground text-sm px-4"
                  >
                    <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-25" />
                    No journal entries yet. Start writing!
                  </div>
                ) : (
                  <div className="divide-y divide-border/50">
                    {entries.map((entry, i) => (
                      <button
                        type="button"
                        key={String(entry.timestamp)}
                        data-ocid={`journal.item.${i + 1}`}
                        onClick={() => setSelected(i)}
                        className={`w-full text-left px-4 py-3 transition-colors hover:bg-muted/40 ${
                          selected === i
                            ? "bg-primary/5 border-l-2 border-primary"
                            : ""
                        }`}
                      >
                        <p className="text-sm font-medium text-foreground truncate">
                          {entry.title}
                        </p>
                        <div className="flex items-center gap-1 mt-0.5">
                          <Calendar className="w-3 h-3 text-muted-foreground" />
                          <p className="text-[11px] text-muted-foreground">
                            {new Date(
                              Number(entry.timestamp / 1_000_000n),
                            ).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                          {entry.content}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </motion.div>

        {/* Entry detail */}
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="shadow-card border-border bg-white min-h-[560px]">
            {selectedEntry ? (
              <>
                <CardHeader className="border-b border-border/50">
                  <CardTitle className="text-lg font-bold">
                    {selectedEntry.title}
                  </CardTitle>
                  <div className="flex items-center gap-1 mt-1">
                    <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">
                      {new Date(
                        Number(selectedEntry.timestamp / 1_000_000n),
                      ).toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                    {selectedEntry.content}
                  </p>
                </CardContent>
              </>
            ) : (
              <CardContent className="flex flex-col items-center justify-center h-[520px] text-center">
                <BookOpen className="w-12 h-12 text-muted-foreground/30 mb-4" />
                <p className="text-muted-foreground text-sm font-medium">
                  Select an entry to read it
                </p>
                <p className="text-muted-foreground text-xs mt-1">
                  Or create a new entry to get started
                </p>
                <Button
                  data-ocid="journal.new_entry_button"
                  onClick={() => setNewOpen(true)}
                  variant="outline"
                  className="mt-4 rounded-xl"
                >
                  <Plus className="w-4 h-4 mr-2" /> New Entry
                </Button>
              </CardContent>
            )}
          </Card>
        </motion.div>
      </div>

      <NewJournalModal open={newOpen} onClose={() => setNewOpen(false)} />
    </div>
  );
}
