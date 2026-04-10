import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@tanstack/react-router";
import {
  CheckCircle2,
  ChevronLeft,
  Clock,
  Loader2,
  MessageSquarePlus,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { SiDiscord as DiscordIcon } from "react-icons/si";
import { toast } from "sonner";
import { useDiscordAuth } from "../hooks/useDiscordAuth";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetCallerDiscordId,
  useListSuggestions,
  useSubmitSuggestion,
} from "../hooks/useQueries";

// ─── Types ────────────────────────────────────────────────────────────────────

type SuggestionStatus = "pending" | "approved" | "rejected";

interface Suggestion {
  id: bigint;
  title: string;
  description: string;
  status: SuggestionStatus;
  submittedBy?: string;
  createdAt?: bigint;
}

// ─── Status Badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: SuggestionStatus }) {
  if (status === "approved")
    return (
      <Badge className="bg-success/20 text-success border border-success/30 gap-1">
        <CheckCircle2 className="w-3 h-3" /> Approved
      </Badge>
    );
  if (status === "rejected")
    return (
      <Badge className="bg-destructive/20 text-destructive border border-destructive/30 gap-1">
        <XCircle className="w-3 h-3" /> Rejected
      </Badge>
    );
  return (
    <Badge className="bg-warning/20 text-warning border border-warning/30 gap-1">
      <Clock className="w-3 h-3" /> Pending
    </Badge>
  );
}

// ─── Discord Linking Modal ────────────────────────────────────────────────────

function DiscordLinkModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const auth = useDiscordAuth();

  const handleClose = () => {
    auth.reset();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent
        className="bg-card border-border max-w-md"
        data-ocid="discord.link_modal"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-foreground flex items-center gap-2">
            <DiscordIcon className="w-5 h-5 text-info" />
            Link Discord Account
          </DialogTitle>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {/* STEP 1: Enter Discord User ID */}
          {auth.state === "entering-id" && (
            <motion.div
              key="enter-id"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4 py-2"
            >
              <div className="bg-info/10 border border-info/20 rounded-lg p-3 text-sm text-muted-foreground">
                <p className="font-semibold text-foreground mb-1">
                  Step 1 of 2
                </p>
                <p>
                  Enter your Discord User ID. To find it: open Discord →
                  Settings → Advanced → enable Developer Mode, then right-click
                  your username and copy ID.
                </p>
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="discord-id"
                  className="text-sm text-muted-foreground"
                >
                  Discord User ID
                </Label>
                <Input
                  id="discord-id"
                  data-ocid="discord.id_input"
                  value={auth.discordId}
                  onChange={(e) => auth.setDiscordId(e.target.value)}
                  placeholder="e.g. 123456789012345678"
                  className="bg-input border-border font-mono"
                  onKeyDown={(e) => e.key === "Enter" && auth.submitDiscordId()}
                />
              </div>
              {auth.error && (
                <p className="text-sm text-destructive">{auth.error}</p>
              )}
              <div className="flex gap-2 pt-1">
                <Button
                  onClick={auth.submitDiscordId}
                  disabled={!auth.discordId.trim()}
                  data-ocid="discord.submit_id_button"
                  className="flex-1 bg-info text-info-foreground hover:bg-info/80"
                >
                  Send Verification Code
                </Button>
                <Button
                  variant="outline"
                  onClick={handleClose}
                  className="border-border text-muted-foreground"
                >
                  Cancel
                </Button>
              </div>
            </motion.div>
          )}

          {/* STEP 2: Enter Verification Code */}
          {auth.state === "verifying" && (
            <motion.div
              key="verify"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4 py-2"
            >
              <div className="bg-info/10 border border-info/20 rounded-lg p-3 text-sm text-muted-foreground">
                <p className="font-semibold text-foreground mb-1">
                  Step 2 of 2
                </p>
                <p>
                  Check your Discord DMs — our bot sent you a verification code.
                  Paste it below to complete linking. You may also need to post
                  it in the{" "}
                  <span className="text-gold font-semibold">#verify</span>{" "}
                  channel.
                </p>
              </div>
              <div className="space-y-1.5">
                <Label
                  htmlFor="verify-code"
                  className="text-sm text-muted-foreground"
                >
                  Verification Code
                </Label>
                <Input
                  id="verify-code"
                  data-ocid="discord.verify_code_input"
                  value={auth.verificationCode}
                  onChange={(e) => auth.setVerificationCode(e.target.value)}
                  placeholder="Paste your verification code"
                  className="bg-input border-border font-mono tracking-widest"
                  onKeyDown={(e) =>
                    e.key === "Enter" && auth.submitVerification()
                  }
                />
              </div>
              {auth.error && (
                <p className="text-sm text-destructive">{auth.error}</p>
              )}
              <div className="flex gap-2 pt-1">
                <Button
                  onClick={auth.submitVerification}
                  disabled={!auth.verificationCode.trim()}
                  data-ocid="discord.submit_verification_button"
                  className="flex-1 bg-info text-info-foreground hover:bg-info/80"
                >
                  Verify
                </Button>
                <Button
                  variant="outline"
                  onClick={auth.reset}
                  className="border-border text-muted-foreground"
                >
                  Back
                </Button>
              </div>
            </motion.div>
          )}

          {/* STEP 3: Success */}
          {auth.state === "verified" && (
            <motion.div
              key="verified"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4 py-4 text-center"
              data-ocid="discord.verified_state"
            >
              <div className="w-14 h-14 rounded-full bg-success/20 border border-success/30 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7 text-success" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-foreground mb-1">
                  Discord Linked!
                </h3>
                <p className="text-sm text-muted-foreground">
                  Your Discord account has been connected. Your server roles
                  will sync automatically.
                </p>
              </div>
              <Button
                onClick={handleClose}
                data-ocid="discord.done_button"
                className="bg-success/20 text-success border border-success/30 hover:bg-success/30 w-full"
              >
                Done
              </Button>
            </motion.div>
          )}

          {/* Error state */}
          {auth.state === "error" && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4 py-2 text-center"
              data-ocid="discord.error_state"
            >
              <div className="w-14 h-14 rounded-full bg-destructive/20 border border-destructive/30 flex items-center justify-center mx-auto">
                <XCircle className="w-7 h-7 text-destructive" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-foreground mb-1">
                  Something went wrong
                </h3>
                <p className="text-sm text-muted-foreground">{auth.error}</p>
              </div>
              <div className="flex gap-2 justify-center">
                <Button
                  onClick={auth.reset}
                  data-ocid="discord.retry_button"
                  className="bg-info text-info-foreground hover:bg-info/80"
                >
                  Try Again
                </Button>
                <Button
                  variant="outline"
                  onClick={handleClose}
                  className="border-border text-muted-foreground"
                >
                  Close
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}

// ─── Suggestion Form ──────────────────────────────────────────────────────────

function SuggestionForm() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const submitSuggestion = useSubmitSuggestion();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimTitle = title.trim();
    const trimDesc = description.trim();
    if (!trimTitle || !trimDesc) return;

    try {
      await submitSuggestion.mutateAsync({
        title: trimTitle,
        description: trimDesc,
      });
      toast.success("Suggestion submitted! We'll review it shortly.");
      setTitle("");
      setDescription("");
    } catch (_err) {
      toast.error("Failed to submit suggestion. Please try again.");
    }
  };

  const titleLeft = 100 - title.length;
  const descLeft = 500 - description.length;

  return (
    <div
      className="bg-card border border-gold/30 rounded-xl p-6"
      style={{ boxShadow: "0 0 30px oklch(0.70 0.115 75 / 0.08)" }}
    >
      <div className="flex items-center gap-2 mb-5">
        <MessageSquarePlus className="w-5 h-5 text-gold" />
        <h3 className="font-display text-lg font-bold text-foreground">
          New Suggestion
        </h3>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <div className="flex justify-between">
            <Label htmlFor="title" className="text-sm text-muted-foreground">
              Title
            </Label>
            <span
              className={`text-xs ${titleLeft < 10 ? "text-destructive" : "text-muted-foreground"}`}
            >
              {titleLeft} left
            </span>
          </div>
          <Input
            id="title"
            data-ocid="suggestion.title_input"
            value={title}
            onChange={(e) => setTitle(e.target.value.slice(0, 100))}
            required
            placeholder="Brief suggestion title..."
            className="bg-input border-border"
          />
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between">
            <Label
              htmlFor="description"
              className="text-sm text-muted-foreground"
            >
              Description
            </Label>
            <span
              className={`text-xs ${descLeft < 20 ? "text-destructive" : "text-muted-foreground"}`}
            >
              {descLeft} left
            </span>
          </div>
          <Textarea
            id="description"
            data-ocid="suggestion.description_input"
            value={description}
            onChange={(e) => setDescription(e.target.value.slice(0, 500))}
            required
            rows={4}
            placeholder="Describe your suggestion in detail..."
            className="bg-input border-border resize-none"
          />
        </div>
        <Button
          type="submit"
          disabled={
            submitSuggestion.isPending || !title.trim() || !description.trim()
          }
          data-ocid="suggestion.submit_button"
          className="w-full bg-primary text-primary-foreground hover:bg-primary/80 font-semibold"
        >
          {submitSuggestion.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting...
            </>
          ) : (
            "Submit Suggestion"
          )}
        </Button>
      </form>
    </div>
  );
}

// ─── Suggestion Card ──────────────────────────────────────────────────────────

function SuggestionCard({
  suggestion,
  index,
}: {
  suggestion: Suggestion;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
      data-ocid={`suggestion.item.${index + 1}`}
      className="bg-card border border-border rounded-xl p-5 hover:border-gold/30 transition-colors group"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <h4 className="font-display font-semibold text-foreground group-hover:text-gold transition-colors leading-tight line-clamp-2">
          {suggestion.title}
        </h4>
        <StatusBadge status={suggestion.status} />
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
        {suggestion.description}
      </p>
    </motion.div>
  );
}

// ─── Skeleton loader ─────────────────────────────────────────────────────────

function SuggestionsSkeleton() {
  return (
    <div className="space-y-3">
      {(["sk1", "sk2", "sk3", "sk4"] as const).map((key) => (
        <div key={key} className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-start justify-between gap-3 mb-3">
            <Skeleton className="h-5 w-2/3 bg-muted" />
            <Skeleton className="h-5 w-20 bg-muted rounded-full" />
          </div>
          <Skeleton className="h-4 w-full bg-muted mb-1.5" />
          <Skeleton className="h-4 w-4/5 bg-muted" />
        </div>
      ))}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function SuggestionsPage() {
  const { identity, login, isLoggingIn } = useInternetIdentity();
  const [discordModalOpen, setDiscordModalOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | SuggestionStatus>("all");
  const loginInitiated = useRef(false);

  const { data: discordId, isLoading: discordLoading } =
    useGetCallerDiscordId();
  const { data: rawSuggestions, isLoading: suggestionsLoading } =
    useListSuggestions();

  // Redirect if not logged in
  useEffect(() => {
    if (!identity && !isLoggingIn && !loginInitiated.current) {
      loginInitiated.current = true;
      login();
    }
  }, [identity, isLoggingIn, login]);

  if (!identity) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <Loader2 className="w-8 h-8 animate-spin text-gold mx-auto" />
          <p className="text-muted-foreground">
            {isLoggingIn
              ? "Connecting to Internet Identity..."
              : "Please log in to access suggestions."}
          </p>
        </motion.div>
      </div>
    );
  }

  const suggestions: Suggestion[] = Array.isArray(rawSuggestions)
    ? (rawSuggestions as Suggestion[])
    : [];

  const filtered =
    filter === "all"
      ? suggestions
      : suggestions.filter((s) => s.status === filter);

  const counts = {
    all: suggestions.length,
    pending: suggestions.filter((s) => s.status === "pending").length,
    approved: suggestions.filter((s) => s.status === "approved").length,
    rejected: suggestions.filter((s) => s.status === "rejected").length,
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* NAV */}
      <header
        className="sticky top-0 z-40 border-b border-border"
        style={{
          background: "oklch(0.14 0.018 160 / 0.92)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/"
              className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors shrink-0"
              data-ocid="nav.back_button"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="text-sm hidden sm:block">Home</span>
            </Link>
            <Separator
              orientation="vertical"
              className="h-5 bg-border shrink-0"
            />
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-full bg-moss flex items-center justify-center text-sm border border-gold/30 shrink-0">
                🐻
              </div>
              <div className="min-w-0">
                <span className="text-sm font-bold text-foreground font-display truncate block">
                  Suggestions
                </span>
                <span className="text-xs text-gold font-display tracking-widest uppercase hidden sm:block">
                  Bear OWR
                </span>
              </div>
            </div>
          </div>

          {/* Discord connection */}
          <div className="flex items-center gap-2 shrink-0">
            {discordLoading ? (
              <Skeleton className="h-8 w-32 bg-muted rounded-lg" />
            ) : discordId ? (
              <div
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-info/10 border border-info/20 text-xs text-info"
                data-ocid="discord.linked_badge"
              >
                <DiscordIcon className="w-3.5 h-3.5 shrink-0" />
                <span className="font-mono truncate max-w-[100px]">
                  {String(discordId)}
                </span>
              </div>
            ) : (
              <Button
                size="sm"
                onClick={() => setDiscordModalOpen(true)}
                data-ocid="discord.sign_in_button"
                className="bg-info/15 text-info border border-info/30 hover:bg-info/25 transition-colors gap-1.5 text-xs"
              >
                <DiscordIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign in with Discord</span>
                <span className="sm:hidden">Discord</span>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Page heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <p className="text-gold text-xs font-semibold tracking-widest uppercase mb-2">
            Community
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-2">
            Suggestions
          </h1>
          <p className="text-muted-foreground">
            Have ideas to improve Bear Open World Roleplay? Submit them here and
            let the community know.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
          {/* Suggestions list */}
          <div className="space-y-5">
            {/* Filter tabs */}
            <div
              className="flex items-center gap-1.5 flex-wrap"
              data-ocid="suggestions.filter_tabs"
            >
              {(
                [
                  { key: "all", label: "All" },
                  { key: "pending", label: "Pending" },
                  { key: "approved", label: "Approved" },
                  { key: "rejected", label: "Rejected" },
                ] as const
              ).map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  data-ocid={`suggestions.filter.${key}`}
                  className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                    filter === key
                      ? "bg-primary/20 text-primary border-primary/40 font-semibold"
                      : "bg-card text-muted-foreground border-border hover:border-gold/30 hover:text-foreground"
                  }`}
                >
                  {label}
                  <span className="ml-1.5 text-xs opacity-60">
                    {counts[key]}
                  </span>
                </button>
              ))}
            </div>

            {/* Suggestions */}
            {suggestionsLoading ? (
              <SuggestionsSkeleton />
            ) : filtered.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-card border border-dashed border-border rounded-xl p-12 text-center"
                data-ocid="suggestions.empty_state"
              >
                <MessageSquarePlus className="w-10 h-10 text-muted-foreground mx-auto mb-4 opacity-40" />
                <h3 className="font-display text-lg font-semibold text-muted-foreground mb-2">
                  {filter === "all"
                    ? "No suggestions yet"
                    : `No ${filter} suggestions`}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {filter === "all"
                    ? "Be the first to submit a suggestion using the form."
                    : "Try switching to a different filter."}
                </p>
              </motion.div>
            ) : (
              <div className="space-y-3">
                {filtered.map((s, i) => (
                  <SuggestionCard key={String(s.id)} suggestion={s} index={i} />
                ))}
              </div>
            )}
          </div>

          {/* Sidebar: Submit form + Discord info */}
          <div className="space-y-5 lg:sticky lg:top-24">
            <SuggestionForm />

            {/* Discord CTA (if not linked) */}
            {!discordLoading && !discordId && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-card border border-info/20 rounded-xl p-5"
              >
                <div className="flex items-center gap-2 mb-3">
                  <DiscordIcon className="w-4 h-4 text-info" />
                  <h4 className="font-display text-sm font-bold text-foreground">
                    Link Your Discord
                  </h4>
                </div>
                <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
                  Connect your Discord account to sync your server roles and get
                  notified when your suggestions are reviewed.
                </p>
                <Button
                  size="sm"
                  onClick={() => setDiscordModalOpen(true)}
                  data-ocid="discord.sidebar_link_button"
                  className="w-full bg-info/15 text-info border border-info/30 hover:bg-info/25 transition-colors gap-1.5"
                >
                  <DiscordIcon className="w-3.5 h-3.5" />
                  Sign in with Discord
                </Button>
              </motion.div>
            )}

            {/* Discord linked info */}
            {!discordLoading && discordId && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-info/8 border border-info/20 rounded-xl p-5"
                data-ocid="discord.linked_info"
              >
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="w-4 h-4 text-success" />
                  <h4 className="font-display text-sm font-bold text-success">
                    Discord Connected
                  </h4>
                </div>
                <p className="text-xs text-muted-foreground mb-1">
                  Your Discord account is linked.
                </p>
                <p className="text-xs font-mono text-info truncate">
                  ID: {String(discordId)}
                </p>
              </motion.div>
            )}

            {/* Stats card */}
            {!suggestionsLoading && suggestions.length > 0 && (
              <div className="bg-card border border-border rounded-xl p-5">
                <h4 className="font-display text-sm font-bold text-muted-foreground uppercase tracking-wide mb-3">
                  Overview
                </h4>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    {
                      label: "Pending",
                      value: counts.pending,
                      color: "text-warning",
                    },
                    {
                      label: "Approved",
                      value: counts.approved,
                      color: "text-success",
                    },
                    {
                      label: "Rejected",
                      value: counts.rejected,
                      color: "text-destructive",
                    },
                  ].map(({ label, value, color }) => (
                    <div
                      key={label}
                      className="text-center bg-muted/30 rounded-lg py-3"
                    >
                      <div
                        className={`font-display text-2xl font-bold ${color}`}
                      >
                        {value}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer
        className="border-t border-border py-8 px-4 sm:px-6 mt-16"
        style={{ background: "oklch(0.14 0.01 100)" }}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-3xl">🐻</div>
          <p className="text-xs text-muted-foreground text-center">
            © {new Date().getFullYear()} Bear Open World Roleplay — Built with ❤️
            using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noreferrer"
              className="text-gold hover:underline"
            >
              caffeine.ai
            </a>
          </p>
          <div className="flex gap-4 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <Link
              to="/admin"
              className="hover:text-foreground transition-colors"
            >
              Admin
            </Link>
          </div>
        </div>
      </footer>

      {/* Discord Modal */}
      <DiscordLinkModal
        open={discordModalOpen}
        onClose={() => setDiscordModalOpen(false)}
      />
    </div>
  );
}
