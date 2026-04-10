import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Eye,
  KeyRound,
  Lightbulb,
  Loader2,
  LogOut,
  ShieldAlert,
  ShieldX,
  Users,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { Application } from "../backend.d";
import { UserRole } from "../backend.d";
import { useAdminAuth } from "../hooks/useAdminAuth";
import { useDiscordAuth } from "../hooks/useDiscordAuth";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useApproveApplication,
  useApproveSuggestion,
  useCallerRole,
  useGetAccessViolations,
  useInitializeAccessControl,
  useIsAdmin,
  useListSuggestions,
  useLogAccessViolation,
  usePendingApplications,
  useRejectApplication,
  useRejectSuggestion,
} from "../hooks/useQueries";
import ManageUsersPage from "./ManageUsersPage";

// ─── Types ────────────────────────────────────────────────────────────────────

type AdminTab = "applications" | "users" | "suggestions" | "violations";

interface Suggestion {
  id: bigint;
  title: string;
  description: string;
  status: "pending" | "approved" | "rejected";
  submittedBy?: string;
  createdAt?: bigint;
}

interface AccessViolation {
  principal: string;
  details: string;
  timestamp?: bigint;
}

// ─── Role display ─────────────────────────────────────────────────────────────

const ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.superAdmin]: "Super Admin",
  [UserRole.admin]: "Admin",
  [UserRole.moderator]: "Moderator",
  [UserRole.member]: "Member",
  [UserRole.recruit]: "Recruit",
};

const ROLE_BADGE_COLORS: Record<UserRole, string> = {
  [UserRole.superAdmin]: "bg-gold/20 text-gold border-gold/40",
  [UserRole.admin]: "bg-moss/30 text-foreground border-moss/50",
  [UserRole.moderator]: "bg-secondary/60 text-foreground border-border",
  [UserRole.member]: "bg-muted text-muted-foreground border-border",
  [UserRole.recruit]: "bg-muted/50 text-muted-foreground border-border",
};

// ─── Discord linking panel ────────────────────────────────────────────────────

function DiscordLinkingPanel() {
  const discord = useDiscordAuth();

  if (discord.state === "idle") {
    return (
      <button
        type="button"
        onClick={discord.startLinking}
        data-ocid="admin.discord_signin_button"
        className="flex items-center justify-center gap-2.5 w-full py-2.5 px-4 rounded-lg border border-[#5865F2]/40 bg-[#5865F2]/10 hover:bg-[#5865F2]/20 text-foreground text-sm font-medium transition-colors"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="text-[#5865F2]"
          aria-hidden="true"
        >
          <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057.102 18.079.114 18.1.135 18.115a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z" />
        </svg>
        Sign in with Discord
      </button>
    );
  }

  if (discord.state === "verified") {
    return (
      <div className="flex items-center gap-2 text-sm text-moss py-2 justify-center">
        <CheckCircle2 className="w-4 h-4" />
        Discord account linked!
      </div>
    );
  }

  if (discord.state === "entering-id") {
    return (
      <div className="space-y-3">
        <Label className="text-xs text-muted-foreground">
          Your Discord User ID
        </Label>
        <Input
          value={discord.discordId}
          onChange={(e) => discord.setDiscordId(e.target.value)}
          placeholder="e.g. 123456789012345678"
          className="bg-background border-border text-foreground text-sm h-9"
          data-ocid="admin.discord_id_input"
        />
        {discord.error && (
          <p className="text-xs text-destructive">{discord.error}</p>
        )}
        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={discord.submitDiscordId}
            data-ocid="admin.discord_submit_button"
            className="flex-1 bg-[#5865F2] hover:bg-[#5865F2]/80 text-white h-8 text-xs"
          >
            Send Code
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={discord.reset}
            className="h-8 text-xs text-muted-foreground"
          >
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  if (discord.state === "verifying" || discord.state === "error") {
    return (
      <div className="space-y-3">
        <Label className="text-xs text-muted-foreground">
          Verification code from Discord DM
        </Label>
        <Input
          value={discord.verificationCode}
          onChange={(e) => discord.setVerificationCode(e.target.value)}
          placeholder="Paste code here…"
          className="bg-background border-border text-foreground text-sm h-9"
          data-ocid="admin.discord_code_input"
        />
        {discord.error && (
          <p className="text-xs text-destructive">{discord.error}</p>
        )}
        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={discord.submitVerification}
            data-ocid="admin.discord_verify_button"
            className="flex-1 bg-[#5865F2] hover:bg-[#5865F2]/80 text-white h-8 text-xs"
          >
            Verify
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={discord.reset}
            className="h-8 text-xs text-muted-foreground"
          >
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return null;
}

// ─── Password gate ─────────────────────────────────────────────────────────────

function PasswordGate({
  onVerified,
  onLogout,
}: {
  onVerified: () => void;
  onLogout: () => void;
}) {
  const auth = useAdminAuth();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (auth.state === "verified") onVerified();
  }, [auth.state, onVerified]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") auth.verify();
  };

  if (!auth.isPasswordRequired && auth.state !== "verified") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-gold" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full bg-card border border-border rounded-xl p-10 text-center"
        data-ocid="admin.password_gate"
      >
        <div className="w-14 h-14 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center mx-auto mb-5">
          <KeyRound className="w-6 h-6 text-gold" />
        </div>
        <h1 className="font-display text-2xl font-bold text-foreground mb-2">
          Admin Panel
        </h1>
        <p className="text-muted-foreground text-sm mb-7">
          Enter the admin password to continue.
        </p>

        <div className="space-y-4 text-left">
          <div className="space-y-1.5">
            <Label htmlFor="admin-password" className="text-sm text-foreground">
              Admin Password
            </Label>
            <Input
              id="admin-password"
              ref={inputRef}
              type="password"
              value={auth.password}
              onChange={(e) => auth.setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter admin password…"
              className="bg-background border-border text-foreground"
              data-ocid="admin.password_input"
            />
          </div>

          {auth.error && (
            <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">
              {auth.error}
            </p>
          )}

          <Button
            size="lg"
            className="w-full bg-primary text-primary-foreground hover:bg-primary/80 font-semibold"
            onClick={auth.verify}
            disabled={auth.state === "checking"}
            data-ocid="admin.password_submit_button"
          >
            {auth.state === "checking" ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Verifying…
              </>
            ) : (
              "Enter Panel"
            )}
          </Button>

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-card px-3 text-muted-foreground">or</span>
            </div>
          </div>

          <DiscordLinkingPanel />
        </div>

        <div className="mt-6 flex flex-col gap-2">
          <Button
            variant="outline"
            onClick={onLogout}
            data-ocid="admin.logout_button"
            className="w-full border-border text-muted-foreground"
          >
            <LogOut className="w-4 h-4 mr-2" /> Logout
          </Button>
          <Link to="/" data-ocid="admin.link">
            <Button
              variant="ghost"
              className="w-full text-muted-foreground text-sm"
            >
              <ArrowLeft className="w-3 h-3 mr-1" /> Back to Home
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Application row ───────────────────────────────────────────────────────────

function ApplicationRow({
  app,
  index,
  readOnly,
}: {
  app: Application;
  index: number;
  readOnly: boolean;
}) {
  const approve = useApproveApplication();
  const reject = useRejectApplication();
  const [confirmAction, setConfirmAction] = useState<
    "approve" | "reject" | null
  >(null);

  const handleConfirm = async () => {
    try {
      if (confirmAction === "approve") {
        await approve.mutateAsync(app.id);
        toast.success(`Approved ${app.name}`);
      } else {
        await reject.mutateAsync(app.id);
        toast.success(`Rejected ${app.name}`);
      }
    } catch {
      toast.error("Action failed. Please try again.");
    } finally {
      setConfirmAction(null);
    }
  };

  const isPending = approve.isPending || reject.isPending;

  return (
    <>
      <TableRow
        data-ocid={`applications.row.${index}`}
        className="border-border hover:bg-muted/50"
      >
        <TableCell className="font-medium text-foreground">
          {app.name}
        </TableCell>
        <TableCell className="text-muted-foreground">
          {app.inGameName}
        </TableCell>
        <TableCell className="text-muted-foreground max-w-[180px] truncate">
          {app.roleplayExperience}
        </TableCell>
        <TableCell className="text-muted-foreground max-w-[180px] truncate">
          {app.reasonForJoining}
        </TableCell>
        <TableCell>
          {readOnly ? (
            <Badge className="bg-muted/50 text-muted-foreground border-border text-xs">
              Pending
            </Badge>
          ) : (
            <div className="flex gap-2">
              <Button
                size="sm"
                disabled={isPending}
                data-ocid={`applications.confirm_button.${index}`}
                className="bg-moss hover:bg-moss/80 text-foreground border border-moss/50 h-7 text-xs"
                onClick={() => setConfirmAction("approve")}
              >
                {approve.isPending ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3 h-3" />
                )}
                Approve
              </Button>
              <Button
                size="sm"
                variant="destructive"
                disabled={isPending}
                data-ocid={`applications.delete_button.${index}`}
                className="h-7 text-xs"
                onClick={() => setConfirmAction("reject")}
              >
                {reject.isPending ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <XCircle className="w-3 h-3" />
                )}
                Reject
              </Button>
            </div>
          )}
        </TableCell>
      </TableRow>

      {!readOnly && (
        <AlertDialog
          open={!!confirmAction}
          onOpenChange={() => setConfirmAction(null)}
        >
          <AlertDialogContent
            className="bg-card border-border"
            data-ocid="applications.dialog"
          >
            <AlertDialogHeader>
              <AlertDialogTitle className="text-foreground">
                {confirmAction === "approve"
                  ? "Approve Application"
                  : "Reject Application"}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-muted-foreground">
                Are you sure you want to {confirmAction}{" "}
                <strong className="text-foreground">{app.name}</strong>'s
                application?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel
                className="border-border text-foreground"
                data-ocid="applications.cancel_button"
              >
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleConfirm}
                data-ocid="applications.confirm_button"
                className={
                  confirmAction === "approve"
                    ? "bg-moss text-foreground"
                    : "bg-destructive text-destructive-foreground"
                }
              >
                {confirmAction === "approve" ? "Approve" : "Reject"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </>
  );
}

// ─── Applications tab ─────────────────────────────────────────────────────────

function ApplicationsTab({ readOnly }: { readOnly: boolean }) {
  const { data: pendingApps, isLoading: appsLoading } =
    usePendingApplications();

  return (
    <div>
      <div className="flex items-center gap-3 mb-5">
        <ClipboardList className="w-5 h-5 text-gold" />
        <h2 className="font-display text-xl font-bold text-foreground">
          Pending Applications
        </h2>
        {pendingApps && pendingApps.length > 0 && (
          <Badge className="bg-gold/20 text-gold border-gold/30">
            {pendingApps.length}
          </Badge>
        )}
        {readOnly && (
          <Badge className="bg-muted text-muted-foreground border-border text-xs ml-auto">
            Read Only
          </Badge>
        )}
      </div>

      <div
        className="bg-card border border-border rounded-xl overflow-hidden"
        data-ocid="applications.table"
      >
        {appsLoading ? (
          <div
            className="flex items-center gap-3 p-8"
            data-ocid="applications.loading_state"
          >
            <Loader2 className="w-5 h-5 animate-spin text-gold" />
            <span className="text-muted-foreground">Loading applications…</span>
          </div>
        ) : !pendingApps || pendingApps.length === 0 ? (
          <div
            className="p-12 text-center"
            data-ocid="applications.empty_state"
          >
            <div className="text-4xl mb-4">📭</div>
            <p className="text-muted-foreground font-medium">
              No pending applications
            </p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              New member applications will appear here for review.
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Name</TableHead>
                <TableHead className="text-muted-foreground">
                  In-Game Name
                </TableHead>
                <TableHead className="text-muted-foreground">
                  Experience
                </TableHead>
                <TableHead className="text-muted-foreground">Reason</TableHead>
                <TableHead className="text-muted-foreground">
                  {readOnly ? "Status" : "Actions"}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pendingApps.map((app, i) => (
                <ApplicationRow
                  key={app.id.toString()}
                  app={app}
                  index={i + 1}
                  readOnly={readOnly}
                />
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}

// ─── Suggestion row ────────────────────────────────────────────────────────────

function SuggestionRow({
  suggestion,
  index,
  readOnly,
}: {
  suggestion: Suggestion;
  index: number;
  readOnly: boolean;
}) {
  const approve = useApproveSuggestion();
  const reject = useRejectSuggestion();
  const [confirmAction, setConfirmAction] = useState<
    "approve" | "reject" | null
  >(null);
  const [adminNote, setAdminNote] = useState("");

  const handleConfirm = async () => {
    try {
      if (confirmAction === "approve") {
        await approve.mutateAsync(suggestion.id);
        toast.success(
          `Suggestion approved${adminNote ? ` — Note: ${adminNote}` : ""}`,
        );
      } else {
        await reject.mutateAsync(suggestion.id);
        toast.success(
          `Suggestion rejected${adminNote ? ` — Note: ${adminNote}` : ""}`,
        );
      }
    } catch {
      toast.error("Action failed. Please try again.");
    } finally {
      setConfirmAction(null);
      setAdminNote("");
    }
  };

  const statusBadge = {
    pending: (
      <Badge className="bg-gold/20 text-gold border-gold/40 text-xs">
        Pending
      </Badge>
    ),
    approved: (
      <Badge className="bg-moss/30 text-foreground border-moss/50 text-xs">
        Approved
      </Badge>
    ),
    rejected: (
      <Badge className="bg-destructive/20 text-destructive border-destructive/40 text-xs">
        Rejected
      </Badge>
    ),
  }[suggestion.status];

  const isPending = approve.isPending || reject.isPending;

  return (
    <>
      <TableRow
        data-ocid={`suggestions.row.${index}`}
        className="border-border hover:bg-muted/50"
      >
        <TableCell className="font-medium text-foreground max-w-[160px] truncate">
          {suggestion.title}
        </TableCell>
        <TableCell className="text-muted-foreground max-w-[280px]">
          <span className="line-clamp-2">{suggestion.description}</span>
        </TableCell>
        <TableCell>{statusBadge}</TableCell>
        <TableCell>
          {!readOnly && suggestion.status === "pending" ? (
            <div className="flex gap-2">
              <Button
                size="sm"
                disabled={isPending}
                data-ocid={`suggestions.approve_button.${index}`}
                className="bg-moss hover:bg-moss/80 text-foreground border border-moss/50 h-7 text-xs"
                onClick={() => setConfirmAction("approve")}
              >
                {approve.isPending ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3 h-3" />
                )}
                Approve
              </Button>
              <Button
                size="sm"
                variant="destructive"
                disabled={isPending}
                data-ocid={`suggestions.reject_button.${index}`}
                className="h-7 text-xs"
                onClick={() => setConfirmAction("reject")}
              >
                {reject.isPending ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <XCircle className="w-3 h-3" />
                )}
                Reject
              </Button>
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">
              {readOnly ? "View only" : "Resolved"}
            </span>
          )}
        </TableCell>
      </TableRow>

      <AlertDialog
        open={!!confirmAction}
        onOpenChange={() => setConfirmAction(null)}
      >
        <AlertDialogContent
          className="bg-card border-border"
          data-ocid="suggestions.dialog"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">
              {confirmAction === "approve"
                ? "Approve Suggestion"
                : "Reject Suggestion"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              You are about to {confirmAction} the suggestion:{" "}
              <strong className="text-foreground">"{suggestion.title}"</strong>
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="px-1 pb-1 space-y-1.5">
            <Label
              htmlFor={`note-${suggestion.id}`}
              className="text-sm text-foreground"
            >
              Admin Note{" "}
              <span className="text-muted-foreground font-normal">
                (optional)
              </span>
            </Label>
            <Textarea
              id={`note-${suggestion.id}`}
              value={adminNote}
              onChange={(e) => setAdminNote(e.target.value)}
              placeholder="Add a note about this decision…"
              className="bg-background border-border text-foreground text-sm resize-none h-20"
              data-ocid="suggestions.admin_note_input"
            />
          </div>

          <AlertDialogFooter>
            <AlertDialogCancel
              className="border-border text-foreground"
              data-ocid="suggestions.cancel_button"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirm}
              data-ocid="suggestions.confirm_button"
              className={
                confirmAction === "approve"
                  ? "bg-moss text-foreground"
                  : "bg-destructive text-destructive-foreground"
              }
            >
              {confirmAction === "approve" ? "Approve" : "Reject"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

// ─── Suggestions tab ───────────────────────────────────────────────────────────

function SuggestionsTab({ readOnly }: { readOnly: boolean }) {
  const { data: rawSuggestions, isLoading } = useListSuggestions();

  const suggestions: Suggestion[] = (rawSuggestions ?? []).map((s) => {
    const raw = s as Record<string, unknown>;
    return {
      id: typeof raw.id === "bigint" ? raw.id : BigInt(0),
      title: typeof raw.title === "string" ? raw.title : "Untitled",
      description: typeof raw.description === "string" ? raw.description : "",
      status: (raw.status as "pending" | "approved" | "rejected") ?? "pending",
      submittedBy:
        typeof raw.submittedBy === "string" ? raw.submittedBy : undefined,
    };
  });

  // Pending first
  const sorted = [
    ...suggestions.filter((s) => s.status === "pending"),
    ...suggestions.filter((s) => s.status !== "pending"),
  ];

  const pendingCount = suggestions.filter((s) => s.status === "pending").length;

  return (
    <div>
      <div className="flex items-center gap-3 mb-5">
        <Lightbulb className="w-5 h-5 text-gold" />
        <h2 className="font-display text-xl font-bold text-foreground">
          Suggestions
        </h2>
        {pendingCount > 0 && (
          <Badge className="bg-gold/20 text-gold border-gold/30">
            {pendingCount} pending
          </Badge>
        )}
        {readOnly && (
          <Badge className="bg-muted text-muted-foreground border-border text-xs ml-auto">
            Read Only
          </Badge>
        )}
      </div>

      <div
        className="bg-card border border-border rounded-xl overflow-hidden"
        data-ocid="suggestions.table"
      >
        {isLoading ? (
          <div
            className="flex items-center gap-3 p-8"
            data-ocid="suggestions.loading_state"
          >
            <Loader2 className="w-5 h-5 animate-spin text-gold" />
            <span className="text-muted-foreground">Loading suggestions…</span>
          </div>
        ) : sorted.length === 0 ? (
          <div className="p-12 text-center" data-ocid="suggestions.empty_state">
            <div className="text-4xl mb-4">💡</div>
            <p className="text-muted-foreground font-medium">
              No suggestions yet
            </p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              Member suggestions will appear here for review.
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Title</TableHead>
                <TableHead className="text-muted-foreground">
                  Description
                </TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground">
                  {readOnly ? "Access" : "Actions"}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((s, i) => (
                <SuggestionRow
                  key={s.id.toString()}
                  suggestion={s}
                  index={i + 1}
                  readOnly={readOnly}
                />
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}

// ─── Access Violations tab (Super Admin only) ─────────────────────────────────

function AccessViolationsTab() {
  const { data: rawViolations, isLoading } = useGetAccessViolations();

  const violations: AccessViolation[] = (rawViolations ?? []).map((v) => {
    const raw = v as Record<string, unknown>;
    return {
      principal: typeof raw.principal === "string" ? raw.principal : "Unknown",
      details: typeof raw.details === "string" ? raw.details : "",
      timestamp: typeof raw.timestamp === "bigint" ? raw.timestamp : undefined,
    };
  });

  const formatTime = (ts?: bigint) => {
    if (!ts) return "—";
    // ICP timestamps are in nanoseconds
    return new Date(Number(ts / BigInt(1_000_000))).toLocaleString();
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-5">
        <ShieldX className="w-5 h-5 text-destructive" />
        <h2 className="font-display text-xl font-bold text-foreground">
          Access Violations
        </h2>
        {violations.length > 0 && (
          <Badge className="bg-destructive/20 text-destructive border-destructive/40">
            {violations.length}
          </Badge>
        )}
      </div>

      <div className="mb-4 p-4 rounded-xl bg-destructive/5 border border-destructive/20 flex items-start gap-3">
        <AlertTriangle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
        <p className="text-sm text-muted-foreground">
          These entries record unauthorized access attempts to the Admin Panel
          by users without sufficient privileges.
        </p>
      </div>

      <div
        className="bg-card border border-border rounded-xl overflow-hidden"
        data-ocid="violations.table"
      >
        {isLoading ? (
          <div
            className="flex items-center gap-3 p-8"
            data-ocid="violations.loading_state"
          >
            <Loader2 className="w-5 h-5 animate-spin text-destructive" />
            <span className="text-muted-foreground">
              Loading violation log…
            </span>
          </div>
        ) : violations.length === 0 ? (
          <div className="p-12 text-center" data-ocid="violations.empty_state">
            <div className="text-4xl mb-4">🛡️</div>
            <p className="text-muted-foreground font-medium">
              No violations recorded
            </p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              Unauthorized access attempts will be logged here automatically.
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">
                  Principal
                </TableHead>
                <TableHead className="text-muted-foreground">Details</TableHead>
                <TableHead className="text-muted-foreground">Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {violations.map((v, i) => (
                <TableRow
                  key={`${v.principal}-${i}`}
                  data-ocid={`violations.row.${i + 1}`}
                  className="border-border hover:bg-muted/50"
                >
                  <TableCell className="font-mono text-xs text-foreground max-w-[160px] truncate">
                    {v.principal}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {v.details}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
                    {formatTime(v.timestamp)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}

// ─── Main AdminPage ────────────────────────────────────────────────────────────

export default function AdminPage() {
  const {
    identity,
    login,
    clear,
    isLoggingIn,
    isInitializing,
    isLoginError,
    loginError,
  } = useInternetIdentity();

  const { data: isAdmin, isLoading: adminLoading } = useIsAdmin();
  const { data: callerRole, isLoading: roleLoading } = useCallerRole();
  const { isInitializing: accessControlInitializing } =
    useInitializeAccessControl();
  const logViolation = useLogAccessViolation();

  const [activeTab, setActiveTab] = useState<AdminTab>("applications");
  const [loginAttempted, setLoginAttempted] = useState(false);
  const [passwordVerified, setPasswordVerified] = useState(false);
  const [violationLogged, setViolationLogged] = useState(false);

  const isLoggedIn = !!identity;

  // Determine access level after all checks resolved
  const checksComplete =
    !adminLoading && !roleLoading && !accessControlInitializing;
  const isModerator = callerRole === UserRole.moderator;
  const hasAccess = isAdmin || isModerator;
  const isSuperAdmin = callerRole === UserRole.superAdmin;
  const canManageUsers =
    callerRole === UserRole.superAdmin || callerRole === UserRole.admin;

  // Log access violation for non-admins who are logged in once checks are done
  useEffect(() => {
    if (!isLoggedIn || !checksComplete || hasAccess || violationLogged) return;
    setViolationLogged(true);
    const principal = identity?.getPrincipal().toString() ?? "unknown";
    logViolation.mutate(
      `Unauthorized admin panel access attempt by principal: ${principal}`,
    );
  }, [
    isLoggedIn,
    checksComplete,
    hasAccess,
    violationLogged,
    identity,
    logViolation,
  ]);

  const handleLogin = () => {
    setLoginAttempted(true);
    login();
  };

  // ── Loading states ─────────────────────────────────────────────────────────

  if (isInitializing || (!isLoggedIn && isLoggingIn)) {
    return (
      <div
        className="min-h-screen bg-background flex items-center justify-center"
        data-ocid="admin.loading_state"
      >
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
          <p className="text-muted-foreground">
            {isLoggingIn ? "Opening Internet Identity…" : "Initializing…"}
          </p>
        </div>
      </div>
    );
  }

  if (isLoginError && loginAttempted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-card border border-destructive/40 rounded-xl p-10 text-center"
          data-ocid="admin.error_state"
        >
          <ShieldAlert className="w-12 h-12 text-destructive mx-auto mb-5" />
          <h1 className="font-display text-2xl font-bold text-foreground mb-3">
            Login Failed
          </h1>
          <p className="text-muted-foreground mb-3">
            Internet Identity could not be reached. Please try again.
          </p>
          {loginError && (
            <p className="text-xs text-destructive/80 bg-destructive/10 rounded-lg px-4 py-2 mb-6 font-mono break-words">
              {loginError.message}
            </p>
          )}
          <div className="flex flex-col gap-3">
            <Button
              size="lg"
              onClick={handleLogin}
              data-ocid="admin.primary_button"
              className="bg-primary text-primary-foreground hover:bg-primary/80 w-full font-semibold"
            >
              Try Again
            </Button>
            <Link to="/" data-ocid="admin.link">
              <Button variant="ghost" className="w-full text-muted-foreground">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // Not logged in
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full bg-card border border-border rounded-xl p-10 text-center"
          data-ocid="admin.panel"
        >
          <div className="text-5xl mb-5">🛡️</div>
          <h1 className="font-display text-3xl font-bold text-foreground mb-3">
            Admin Panel
          </h1>
          <p className="text-muted-foreground mb-8">
            Login with Internet Identity to access the admin dashboard.
          </p>
          {isLoginError && (
            <div className="mb-5 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-sm text-destructive">
              {loginError?.message ?? "Login failed. Please try again."}
            </div>
          )}
          <Button
            size="lg"
            onClick={handleLogin}
            disabled={isLoggingIn}
            data-ocid="admin.primary_button"
            className="bg-primary text-primary-foreground hover:bg-primary/80 w-full font-semibold"
          >
            {isLoggingIn ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Connecting…
              </>
            ) : (
              "Login with Internet Identity"
            )}
          </Button>

          <div className="mt-4 relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs py-3">
              <span className="bg-card px-3 text-muted-foreground">or</span>
            </div>
          </div>

          <DiscordLinkingPanel />

          <div className="mt-6">
            <Link
              to="/"
              data-ocid="admin.link"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3 h-3" /> Back to Home
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // Verifying permissions
  if (adminLoading || roleLoading || accessControlInitializing) {
    return (
      <div
        className="min-h-screen bg-background flex items-center justify-center"
        data-ocid="admin.loading_state"
      >
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
          <p className="text-muted-foreground">Verifying permissions…</p>
        </div>
      </div>
    );
  }

  // Access denied
  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-card border border-destructive/40 rounded-xl p-10 text-center"
          data-ocid="admin.error_state"
        >
          <ShieldAlert className="w-12 h-12 text-destructive mx-auto mb-5" />
          <h1 className="font-display text-2xl font-bold text-foreground mb-3">
            Access Denied
          </h1>
          <p className="text-muted-foreground mb-8">
            Your account does not have admin privileges. Contact a server owner
            if you believe this is a mistake.
          </p>
          <div className="flex flex-col gap-3">
            <Button
              variant="outline"
              onClick={() => clear()}
              data-ocid="admin.secondary_button"
              className="border-border text-foreground"
            >
              Logout
            </Button>
            <Link to="/" data-ocid="admin.link">
              <Button variant="ghost" className="w-full text-muted-foreground">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // Secondary password gate (shown after identity verified + access confirmed)
  if (!passwordVerified) {
    return (
      <PasswordGate
        onVerified={() => setPasswordVerified(true)}
        onLogout={() => clear()}
      />
    );
  }

  // ── Admin dashboard ─────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-background">
      {/* Admin header */}
      <header
        className="sticky top-0 z-40 border-b border-border px-4 sm:px-6"
        style={{
          background: "oklch(0.14 0.018 160 / 0.95)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="max-w-7xl mx-auto h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-moss flex items-center justify-center text-lg border border-gold/30">
              🐻
            </div>
            <div>
              <span className="font-display font-bold text-foreground text-sm">
                Admin Panel
              </span>
              <span className="hidden sm:inline text-muted-foreground text-sm">
                {" "}
                — Bear Open World Roleplay
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {callerRole && (
              <Badge
                className={`hidden sm:inline-flex text-xs border ${ROLE_BADGE_COLORS[callerRole]}`}
                data-ocid="admin.role_badge"
              >
                {ROLE_LABELS[callerRole]}
              </Badge>
            )}
            <span className="hidden sm:block text-xs text-muted-foreground font-mono">
              {identity.getPrincipal().toString().slice(0, 12)}…
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => clear()}
              data-ocid="admin.secondary_button"
              className="border-border text-muted-foreground hover:text-foreground gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </Button>
            <Link to="/" data-ocid="admin.link">
              <Button
                size="sm"
                variant="ghost"
                className="text-muted-foreground gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Home
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Stats */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          {[
            {
              icon: "🛡️",
              label: "Your Role",
              value: callerRole ? ROLE_LABELS[callerRole] : "—",
              color: callerRole
                ? ROLE_BADGE_COLORS[callerRole].split(" ")[1]
                : "text-foreground",
            },
            {
              icon: "✅",
              label: "Admin Status",
              value: isModerator ? "Moderator" : "Active",
              color: "text-moss",
            },
            {
              icon: "📋",
              label: "Session",
              value: "Live",
              color: "text-gold",
            },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              data-ocid={`admin.card.${i + 1}`}
              className="bg-card border border-border rounded-xl p-5"
            >
              <div className="text-2xl mb-2">{stat.icon}</div>
              <div className={`text-xl font-display font-bold ${stat.color}`}>
                {stat.value}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Tab navigation */}
        <div
          className="flex items-center gap-1 mb-6 border-b border-border pb-0 overflow-x-auto"
          data-ocid="admin.tabs"
        >
          <TabButton
            active={activeTab === "applications"}
            onClick={() => setActiveTab("applications")}
            icon={<ClipboardList className="w-4 h-4" />}
            label="Applications"
            ocid="admin.tab.applications"
          />

          <TabButton
            active={activeTab === "suggestions"}
            onClick={() => setActiveTab("suggestions")}
            icon={<Lightbulb className="w-4 h-4" />}
            label="Suggestions"
            ocid="admin.tab.suggestions"
          />

          {(canManageUsers || isModerator) && (
            <TabButton
              active={activeTab === "users"}
              onClick={() => setActiveTab("users")}
              icon={<Users className="w-4 h-4" />}
              label="Manage Users"
              ocid="admin.tab.users"
            />
          )}

          {isSuperAdmin && (
            <TabButton
              active={activeTab === "violations"}
              onClick={() => setActiveTab("violations")}
              icon={<Eye className="w-4 h-4" />}
              label="Violations"
              ocid="admin.tab.violations"
            />
          )}
        </div>

        {/* Tab content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          {activeTab === "applications" && (
            <ApplicationsTab readOnly={isModerator} />
          )}
          {activeTab === "suggestions" && (
            <SuggestionsTab readOnly={isModerator} />
          )}
          {activeTab === "users" && (canManageUsers || isModerator) && (
            <ManageUsersPage />
          )}
          {activeTab === "violations" && isSuperAdmin && (
            <AccessViolationsTab />
          )}
        </motion.div>
      </main>
    </div>
  );
}

// ─── Tab button helper ─────────────────────────────────────────────────────────

function TabButton({
  active,
  onClick,
  icon,
  label,
  ocid,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  ocid: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-ocid={ocid}
      className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors rounded-t-lg border-b-2 -mb-px whitespace-nowrap ${
        active
          ? "border-gold text-foreground"
          : "border-transparent text-muted-foreground hover:text-foreground"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
