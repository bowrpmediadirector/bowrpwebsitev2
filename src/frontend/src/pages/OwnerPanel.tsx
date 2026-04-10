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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Principal } from "@icp-sdk/core/principal";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  Bot,
  CheckCircle2,
  ClipboardList,
  Crown,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  ShieldOff,
  Users,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Application } from "../backend.d";
import { UserRole } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAdminPasswordSet,
  useAllUsers,
  useApproveApplication,
  useApproveSuggestion,
  useCallerRole,
  useGetAccessViolations,
  useGetAuditLog,
  useGetDiscordConfig,
  useInitializeAccessControl,
  useIsAdmin,
  useListSuggestions,
  useLogAccessViolation,
  usePendingApplications,
  useRejectApplication,
  useRejectSuggestion,
  useSetAdminPassword,
  useSetDiscordConfig,
  useSetUserRole,
} from "../hooks/useQueries";

// ─── Shared constants ─────────────────────────────────────────────────────────

const ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.superAdmin]: "Super Admin",
  [UserRole.admin]: "Admin",
  [UserRole.moderator]: "Moderator",
  [UserRole.member]: "Member",
  [UserRole.recruit]: "Recruit",
};

const ROLE_COLORS: Record<UserRole, string> = {
  [UserRole.superAdmin]: "bg-gold/20 text-gold border-gold/40",
  [UserRole.admin]: "bg-moss/30 text-foreground border-moss/50",
  [UserRole.moderator]: "bg-secondary/60 text-foreground border-border",
  [UserRole.member]: "bg-muted text-muted-foreground border-border",
  [UserRole.recruit]: "bg-muted/50 text-muted-foreground border-border",
};

const ALL_ROLES = [
  UserRole.superAdmin,
  UserRole.admin,
  UserRole.moderator,
  UserRole.member,
  UserRole.recruit,
] as const;

type OwnerTab =
  | "applications"
  | "suggestions"
  | "users"
  | "discord"
  | "password"
  | "violations"
  | "audit";

function truncatePrincipal(p: string): string {
  if (p.length <= 16) return p;
  return `${p.slice(0, 8)}…${p.slice(-6)}`;
}

function formatTimestamp(ts: bigint | number): string {
  const ms = typeof ts === "bigint" ? Number(ts / 1_000_000n) : ts;
  return new Date(ms).toLocaleString();
}

// ─── Applications tab ─────────────────────────────────────────────────────────

function OwnerApplicationRow({
  app,
  index,
}: { app: Application; index: number }) {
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
        data-ocid={`owner.applications.row.${index}`}
        className="border-border hover:bg-muted/50"
      >
        <TableCell className="font-medium text-foreground">
          {app.name}
        </TableCell>
        <TableCell className="text-muted-foreground">
          {app.inGameName}
        </TableCell>
        <TableCell className="text-muted-foreground max-w-[160px] truncate">
          {app.roleplayExperience}
        </TableCell>
        <TableCell className="text-muted-foreground max-w-[160px] truncate">
          {app.reasonForJoining}
        </TableCell>
        <TableCell>
          <div className="flex gap-2">
            <Button
              size="sm"
              disabled={isPending}
              data-ocid={`owner.applications.approve_button.${index}`}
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
              data-ocid={`owner.applications.reject_button.${index}`}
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
        </TableCell>
      </TableRow>
      <AlertDialog
        open={!!confirmAction}
        onOpenChange={() => setConfirmAction(null)}
      >
        <AlertDialogContent
          className="bg-card border-border"
          data-ocid="owner.applications.dialog"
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
              data-ocid="owner.applications.cancel_button"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirm}
              data-ocid="owner.applications.confirm_button"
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

function ApplicationsTab() {
  const { data: pendingApps, isLoading } = usePendingApplications();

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
      </div>
      <div
        className="bg-card border border-border rounded-xl overflow-hidden"
        data-ocid="owner.applications.table"
      >
        {isLoading ? (
          <div
            className="flex items-center gap-3 p-8"
            data-ocid="owner.applications.loading_state"
          >
            <Loader2 className="w-5 h-5 animate-spin text-gold" />
            <span className="text-muted-foreground">Loading applications…</span>
          </div>
        ) : !pendingApps || pendingApps.length === 0 ? (
          <div
            className="p-12 text-center"
            data-ocid="owner.applications.empty_state"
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
                <TableHead className="text-muted-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pendingApps.map((app, i) => (
                <OwnerApplicationRow
                  key={app.id.toString()}
                  app={app}
                  index={i + 1}
                />
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}

// ─── Suggestions tab ──────────────────────────────────────────────────────────

type SuggestionItem = {
  id: bigint;
  title: string;
  description: string;
  status: string;
  submitterPrincipal?: { toString: () => string };
  createdAt?: bigint;
};

function SuggestionsTab() {
  const { data: suggestions, isLoading } = useListSuggestions();
  const approveSuggestion = useApproveSuggestion();
  const rejectSuggestion = useRejectSuggestion();

  const items = (suggestions ?? []) as SuggestionItem[];

  const handleApprove = async (id: bigint) => {
    try {
      await approveSuggestion.mutateAsync(id);
      toast.success("Suggestion approved");
    } catch {
      toast.error("Failed to approve suggestion");
    }
  };

  const handleReject = async (id: bigint) => {
    try {
      await rejectSuggestion.mutateAsync(id);
      toast.success("Suggestion rejected");
    } catch {
      toast.error("Failed to reject suggestion");
    }
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-5">
        <FileText className="w-5 h-5 text-gold" />
        <h2 className="font-display text-xl font-bold text-foreground">
          Suggestions
        </h2>
        {items.length > 0 && (
          <Badge className="bg-gold/20 text-gold border-gold/30">
            {items.length}
          </Badge>
        )}
      </div>
      <div
        className="bg-card border border-border rounded-xl overflow-hidden"
        data-ocid="owner.suggestions.table"
      >
        {isLoading ? (
          <div
            className="flex items-center gap-3 p-8"
            data-ocid="owner.suggestions.loading_state"
          >
            <Loader2 className="w-5 h-5 animate-spin text-gold" />
            <span className="text-muted-foreground">Loading suggestions…</span>
          </div>
        ) : items.length === 0 ? (
          <div
            className="p-12 text-center"
            data-ocid="owner.suggestions.empty_state"
          >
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
                <TableHead className="text-muted-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((s, i) => (
                <TableRow
                  key={s.id.toString()}
                  data-ocid={`owner.suggestions.row.${i + 1}`}
                  className="border-border hover:bg-muted/50"
                >
                  <TableCell className="font-medium text-foreground max-w-[160px] truncate">
                    {s.title}
                  </TableCell>
                  <TableCell className="text-muted-foreground max-w-[200px] truncate">
                    {s.description}
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={
                        s.status === "approved"
                          ? "bg-moss/30 text-foreground border-moss/50 text-xs"
                          : s.status === "rejected"
                            ? "bg-destructive/20 text-destructive border-destructive/30 text-xs"
                            : "bg-gold/20 text-gold border-gold/30 text-xs"
                      }
                    >
                      {s.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {s.status === "pending" && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          data-ocid={`owner.suggestions.approve_button.${i + 1}`}
                          className="bg-moss hover:bg-moss/80 text-foreground border border-moss/50 h-7 text-xs"
                          disabled={
                            approveSuggestion.isPending ||
                            rejectSuggestion.isPending
                          }
                          onClick={() => handleApprove(s.id)}
                        >
                          <CheckCircle2 className="w-3 h-3" /> Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          data-ocid={`owner.suggestions.reject_button.${i + 1}`}
                          className="h-7 text-xs"
                          disabled={
                            approveSuggestion.isPending ||
                            rejectSuggestion.isPending
                          }
                          onClick={() => handleReject(s.id)}
                        >
                          <XCircle className="w-3 h-3" /> Reject
                        </Button>
                      </div>
                    )}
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

// ─── Users tab ────────────────────────────────────────────────────────────────

function UserRow({
  userInfo,
  index,
}: {
  userInfo: {
    principal: Principal;
    role: UserRole;
    profile?: { name: string; inGameName: string };
  };
  index: number;
}) {
  const setRole = useSetUserRole();
  const [selectedRole, setSelectedRole] = useState<UserRole>(userInfo.role);
  const [changed, setChanged] = useState(false);

  const handleRoleChange = (value: string) => {
    setSelectedRole(value as UserRole);
    setChanged(value !== userInfo.role);
  };

  const handleSave = async () => {
    try {
      await setRole.mutateAsync({
        principal: userInfo.principal,
        role: selectedRole,
      });
      toast.success(`Role updated to ${ROLE_LABELS[selectedRole]}`);
      setChanged(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to update role";
      toast.error(
        msg.includes("Unauthorized")
          ? "You don't have permission to assign that role."
          : "Failed to update role.",
      );
      setSelectedRole(userInfo.role);
      setChanged(false);
    }
  };

  return (
    <TableRow
      data-ocid={`owner.users.row.${index}`}
      className="border-border hover:bg-muted/40 transition-colors"
    >
      <TableCell className="font-mono text-xs text-muted-foreground">
        <span title={userInfo.principal.toString()}>
          {truncatePrincipal(userInfo.principal.toString())}
        </span>
      </TableCell>
      <TableCell className="text-foreground">
        {userInfo.profile?.name ? (
          <div>
            <div className="font-medium text-sm">{userInfo.profile.name}</div>
            {userInfo.profile.inGameName && (
              <div className="text-xs text-muted-foreground">
                {userInfo.profile.inGameName}
              </div>
            )}
          </div>
        ) : (
          <span className="text-muted-foreground text-sm italic">
            No profile
          </span>
        )}
      </TableCell>
      <TableCell>
        <Badge className={`text-xs border ${ROLE_COLORS[userInfo.role]}`}>
          {ROLE_LABELS[userInfo.role]}
        </Badge>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <Select value={selectedRole} onValueChange={handleRoleChange}>
            <SelectTrigger
              className="h-8 w-36 text-xs bg-input border-border"
              data-ocid={`owner.users.role_select.${index}`}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-card border-border">
              {ALL_ROLES.map((role) => (
                <SelectItem key={role} value={role} className="text-xs">
                  {ROLE_LABELS[role]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {changed && (
            <Button
              size="sm"
              onClick={handleSave}
              disabled={setRole.isPending}
              data-ocid={`owner.users.save_button.${index}`}
              className="h-8 text-xs bg-moss hover:bg-moss/80 text-foreground border border-moss/50"
            >
              {setRole.isPending ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                "Save"
              )}
            </Button>
          )}
        </div>
      </TableCell>
    </TableRow>
  );
}

function UsersTab() {
  const { data: users, isLoading } = useAllUsers();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const filtered = (users ?? []).filter((u) => {
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    const searchLower = search.toLowerCase();
    const matchesSearch =
      !search ||
      u.principal.toString().toLowerCase().includes(searchLower) ||
      (u.profile?.name ?? "").toLowerCase().includes(searchLower) ||
      (u.profile?.inGameName ?? "").toLowerCase().includes(searchLower);
    return matchesRole && matchesSearch;
  });

  return (
    <div data-ocid="owner.users.panel">
      <div className="flex items-center gap-3 mb-6">
        <Shield className="w-5 h-5 text-gold" />
        <h2 className="font-display text-xl font-bold text-foreground">
          Manage Users
        </h2>
        {users && (
          <Badge className="bg-gold/20 text-gold border-gold/30">
            {users.length}
          </Badge>
        )}
      </div>
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search by name or principal…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-ocid="owner.users.search_input"
            className="pl-9 h-9 bg-input border-border text-sm"
          />
        </div>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger
            className="h-9 w-44 bg-input border-border text-sm"
            data-ocid="owner.users.role_filter"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-card border-border">
            {[
              { value: "all", label: "All Roles" },
              ...ALL_ROLES.map((r) => ({ value: r, label: ROLE_LABELS[r] })),
            ].map((o) => (
              <SelectItem key={o.value} value={o.value} className="text-sm">
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div
        className="bg-card border border-border rounded-xl overflow-hidden"
        data-ocid="owner.users.table"
      >
        {isLoading ? (
          <div
            className="flex items-center gap-3 p-8"
            data-ocid="owner.users.loading_state"
          >
            <Loader2 className="w-5 h-5 animate-spin text-gold" />
            <span className="text-muted-foreground">Loading users…</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center" data-ocid="owner.users.empty_state">
            <Users className="w-10 h-10 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground font-medium">No users found</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground text-xs">
                  Principal
                </TableHead>
                <TableHead className="text-muted-foreground text-xs">
                  Name / Username
                </TableHead>
                <TableHead className="text-muted-foreground text-xs">
                  Current Role
                </TableHead>
                <TableHead className="text-muted-foreground text-xs">
                  Change Role
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((u, i) => (
                <UserRow
                  key={u.principal.toString()}
                  userInfo={u}
                  index={i + 1}
                />
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}

// ─── Discord Bot Config tab ───────────────────────────────────────────────────

function DiscordTab() {
  const { data: config, isLoading } = useGetDiscordConfig();
  const setConfig = useSetDiscordConfig();
  const [botToken, setBotToken] = useState("");
  const [serverId, setServerId] = useState("");
  const [notificationWebhookUrl, setNotificationWebhookUrl] = useState("");
  const [alertWebhookUrl, setAlertWebhookUrl] = useState("");
  const [showToken, setShowToken] = useState(false);

  useEffect(() => {
    if (config) {
      setBotToken(config.botToken ?? "");
      setServerId(config.serverId ?? "");
      setNotificationWebhookUrl(config.notificationWebhookUrl ?? "");
      setAlertWebhookUrl(config.alertWebhookUrl ?? "");
    }
  }, [config]);

  const handleSave = async () => {
    try {
      await setConfig.mutateAsync({
        botToken,
        serverId,
        notificationWebhookUrl,
        alertWebhookUrl,
      });
      toast.success("Discord configuration saved");
    } catch {
      toast.error("Failed to save Discord configuration");
    }
  };

  const roleMappings = [
    { discord: "Superintendent / Chief", site: "Super Admin" },
    { discord: "Deputy Chief / Captain", site: "Admin" },
    { discord: "Lieutenant / Sergeant", site: "Moderator" },
    { discord: "Officer / Trooper", site: "Member" },
    { discord: "Cadet / Recruit", site: "Recruit" },
  ];

  return (
    <div data-ocid="owner.discord.panel">
      <div className="flex items-center gap-3 mb-6">
        <Bot className="w-5 h-5 text-gold" />
        <h2 className="font-display text-xl font-bold text-foreground">
          Discord Bot Configuration
        </h2>
      </div>

      {isLoading ? (
        <div
          className="flex items-center gap-3 p-8 bg-card border border-border rounded-xl"
          data-ocid="owner.discord.loading_state"
        >
          <Loader2 className="w-5 h-5 animate-spin text-gold" />
          <span className="text-muted-foreground">Loading configuration…</span>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Bot credentials */}
          <div className="bg-card border border-border rounded-xl p-6 space-y-4">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <Bot className="w-4 h-4 text-gold" /> Bot Settings
            </h3>
            <div className="space-y-2">
              <Label
                htmlFor="bot-token"
                className="text-sm text-muted-foreground"
              >
                Bot Token
              </Label>
              <div className="relative">
                <Input
                  id="bot-token"
                  type={showToken ? "text" : "password"}
                  value={botToken}
                  onChange={(e) => setBotToken(e.target.value)}
                  placeholder="Discord bot token…"
                  data-ocid="owner.discord.bot_token_input"
                  className="pr-10 bg-input border-border text-sm font-mono"
                />
                <button
                  type="button"
                  aria-label={showToken ? "Hide token" : "Show token"}
                  onClick={() => setShowToken((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showToken ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="guild-id"
                className="text-sm text-muted-foreground"
              >
                Server ID (Guild ID)
              </Label>
              <Input
                id="guild-id"
                value={serverId}
                onChange={(e) => setServerId(e.target.value)}
                placeholder="Discord server ID…"
                data-ocid="owner.discord.guild_id_input"
                className="bg-input border-border text-sm font-mono"
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="notification-webhook"
                className="text-sm text-muted-foreground"
              >
                Notification Webhook URL
              </Label>
              <Input
                id="notification-webhook"
                value={notificationWebhookUrl}
                onChange={(e) => setNotificationWebhookUrl(e.target.value)}
                placeholder="Webhook URL for notifications…"
                data-ocid="owner.discord.notification_webhook_input"
                className="bg-input border-border text-sm font-mono"
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="alert-webhook"
                className="text-sm text-muted-foreground"
              >
                Alert Webhook URL
              </Label>
              <Input
                id="alert-webhook"
                value={alertWebhookUrl}
                onChange={(e) => setAlertWebhookUrl(e.target.value)}
                placeholder="Webhook URL for alerts…"
                data-ocid="owner.discord.alert_webhook_input"
                className="bg-input border-border text-sm font-mono"
              />
            </div>
            <Button
              onClick={handleSave}
              disabled={setConfig.isPending || !botToken || !serverId}
              data-ocid="owner.discord.save_button"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/80 font-semibold"
            >
              {setConfig.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving…
                </>
              ) : (
                "Save Configuration"
              )}
            </Button>
          </div>

          {/* Role mappings */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Shield className="w-4 h-4 text-gold" /> Discord Role → Site Role
              Mapping
            </h3>
            <p className="text-xs text-muted-foreground mb-4">
              When a member signs in via Discord, their role is mapped to a site
              role automatically.
            </p>
            <div className="space-y-2">
              {roleMappings.map((m) => (
                <div
                  key={m.discord}
                  className="flex items-center justify-between py-2 border-b border-border last:border-0"
                >
                  <span className="text-sm text-muted-foreground">
                    {m.discord}
                  </span>
                  <Badge
                    className={`text-xs border ${
                      ROLE_COLORS[
                        m.site === "Super Admin"
                          ? UserRole.superAdmin
                          : m.site === "Admin"
                            ? UserRole.admin
                            : m.site === "Moderator"
                              ? UserRole.moderator
                              : m.site === "Member"
                                ? UserRole.member
                                : UserRole.recruit
                      ]
                    }`}
                  >
                    {m.site}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Admin Password tab ───────────────────────────────────────────────────────

function PasswordTab() {
  const { data: isSet, isLoading } = useAdminPasswordSet();
  const setPassword = useSetAdminPassword();
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const isValid = newPass.length >= 8 && newPass === confirmPass;

  const handleChange = async () => {
    if (!isValid) return;
    try {
      await setPassword.mutateAsync(newPass);
      toast.success("Admin password updated successfully");
      setNewPass("");
      setConfirmPass("");
    } catch {
      toast.error("Failed to update password. Please try again.");
    }
  };

  return (
    <div data-ocid="owner.password.panel">
      <div className="flex items-center gap-3 mb-6">
        <KeyRound className="w-5 h-5 text-gold" />
        <h2 className="font-display text-xl font-bold text-foreground">
          Admin Password
        </h2>
      </div>

      <div className="max-w-md">
        <div className="bg-card border border-border rounded-xl p-6 space-y-5">
          {/* Status */}
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-border">
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
            ) : isSet ? (
              <CheckCircle2 className="w-4 h-4 text-moss" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-warning" />
            )}
            <span className="text-sm text-muted-foreground">
              Password status:{" "}
              <span
                className={
                  isSet ? "text-moss font-medium" : "text-warning font-medium"
                }
              >
                {isLoading ? "Checking…" : isSet ? "Set" : "Not set"}
              </span>
            </span>
          </div>

          <div className="space-y-2">
            <Label htmlFor="new-pass" className="text-sm text-muted-foreground">
              New Password (min 8 characters)
            </Label>
            <div className="relative">
              <Input
                id="new-pass"
                type={showNew ? "text" : "password"}
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="Enter new password…"
                data-ocid="owner.password.new_input"
                className="pr-10 bg-input border-border"
              />
              <button
                type="button"
                aria-label={showNew ? "Hide password" : "Show password"}
                onClick={() => setShowNew((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showNew ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {newPass.length > 0 && newPass.length < 8 && (
              <p className="text-xs text-destructive">
                Password must be at least 8 characters
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="confirm-pass"
              className="text-sm text-muted-foreground"
            >
              Confirm Password
            </Label>
            <div className="relative">
              <Input
                id="confirm-pass"
                type={showConfirm ? "text" : "password"}
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                placeholder="Confirm new password…"
                data-ocid="owner.password.confirm_input"
                className="pr-10 bg-input border-border"
              />
              <button
                type="button"
                aria-label={showConfirm ? "Hide password" : "Show password"}
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showConfirm ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {confirmPass.length > 0 && newPass !== confirmPass && (
              <p className="text-xs text-destructive">Passwords do not match</p>
            )}
          </div>

          <Button
            onClick={handleChange}
            disabled={!isValid || setPassword.isPending}
            data-ocid="owner.password.change_button"
            className="w-full bg-primary text-primary-foreground hover:bg-primary/80 font-semibold"
          >
            {setPassword.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" /> Updating…
              </>
            ) : isSet ? (
              "Change Password"
            ) : (
              "Set Password"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── Access Violations tab ────────────────────────────────────────────────────

type ViolationEntry = {
  timestamp?: bigint | number;
  principal?: { toString: () => string } | string;
  page?: string;
  details?: string;
};

function ViolationsTab() {
  const {
    data: violations,
    isLoading,
    refetch,
    isFetching,
  } = useGetAccessViolations();
  const items = (violations ?? []) as ViolationEntry[];

  return (
    <div data-ocid="owner.violations.panel">
      <div className="flex items-center gap-3 mb-5">
        <ShieldOff className="w-5 h-5 text-warning" />
        <h2 className="font-display text-xl font-bold text-foreground">
          Access Violation Log
        </h2>
        {items.length > 0 && (
          <Badge className="bg-warning/20 text-warning border-warning/30">
            {items.length}
          </Badge>
        )}
        <Button
          size="sm"
          variant="outline"
          onClick={() => refetch()}
          disabled={isFetching}
          data-ocid="owner.violations.refresh_button"
          className="ml-auto border-border text-muted-foreground hover:text-foreground gap-1.5"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      <div
        className="bg-card border border-warning/20 rounded-xl overflow-hidden"
        data-ocid="owner.violations.table"
      >
        {isLoading ? (
          <div
            className="flex items-center gap-3 p-8"
            data-ocid="owner.violations.loading_state"
          >
            <Loader2 className="w-5 h-5 animate-spin text-warning" />
            <span className="text-muted-foreground">Loading violations…</span>
          </div>
        ) : items.length === 0 ? (
          <div
            className="p-12 text-center"
            data-ocid="owner.violations.empty_state"
          >
            <Shield className="w-10 h-10 text-moss mx-auto mb-4 opacity-60" />
            <p className="text-muted-foreground font-medium">
              No access violations recorded
            </p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              Unauthorized access attempts will appear here.
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-warning/20 hover:bg-transparent">
                <TableHead className="text-muted-foreground text-xs">
                  Timestamp
                </TableHead>
                <TableHead className="text-muted-foreground text-xs">
                  Principal
                </TableHead>
                <TableHead className="text-muted-foreground text-xs">
                  Details / Page Attempted
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((v, i) => {
                const principalStr = v.principal
                  ? typeof v.principal === "string"
                    ? v.principal
                    : v.principal.toString()
                  : "Unknown";
                const ts =
                  v.timestamp != null ? formatTimestamp(v.timestamp) : "—";
                const detail = v.details ?? v.page ?? "—";
                const rowKey = `${principalStr}-${String(v.timestamp ?? i)}-${i}`;

                return (
                  <TableRow
                    key={rowKey}
                    data-ocid={`owner.violations.row.${i + 1}`}
                    className="border-warning/10 hover:bg-warning/5"
                  >
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      {ts}
                    </TableCell>
                    <TableCell>
                      <span
                        className="font-mono text-xs text-warning/80 bg-warning/10 rounded px-1.5 py-0.5"
                        title={principalStr}
                      >
                        {truncatePrincipal(principalStr)}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[300px] truncate">
                      {detail}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}

// ─── Audit Log tab ────────────────────────────────────────────────────────────

type AuditEntry = {
  timestamp?: bigint | number;
  actor?: { toString: () => string } | string;
  action?: string;
  details?: string;
};

const AUDIT_PAGE_SIZE = 50;

function AuditLogTab() {
  const { data: auditLog, isLoading, refetch, isFetching } = useGetAuditLog();
  const [page, setPage] = useState(0);

  const entries = ((auditLog ?? []) as AuditEntry[]).slice().reverse();
  const totalPages = Math.ceil(entries.length / AUDIT_PAGE_SIZE);
  const paged = entries.slice(
    page * AUDIT_PAGE_SIZE,
    (page + 1) * AUDIT_PAGE_SIZE,
  );

  return (
    <div data-ocid="owner.audit.panel">
      <div className="flex items-center gap-3 mb-5">
        <FileText className="w-5 h-5 text-gold" />
        <h2 className="font-display text-xl font-bold text-foreground">
          Audit Log
        </h2>
        {entries.length > 0 && (
          <Badge className="bg-gold/20 text-gold border-gold/30">
            {entries.length}
          </Badge>
        )}
        <Button
          size="sm"
          variant="outline"
          onClick={() => refetch()}
          disabled={isFetching}
          data-ocid="owner.audit.refresh_button"
          className="ml-auto border-border text-muted-foreground hover:text-foreground gap-1.5"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      <div
        className="bg-card border border-border rounded-xl overflow-hidden"
        data-ocid="owner.audit.table"
      >
        {isLoading ? (
          <div
            className="flex items-center gap-3 p-8"
            data-ocid="owner.audit.loading_state"
          >
            <Loader2 className="w-5 h-5 animate-spin text-gold" />
            <span className="text-muted-foreground">Loading audit log…</span>
          </div>
        ) : entries.length === 0 ? (
          <div className="p-12 text-center" data-ocid="owner.audit.empty_state">
            <FileText className="w-10 h-10 text-muted-foreground mx-auto mb-4 opacity-40" />
            <p className="text-muted-foreground font-medium">
              No audit entries yet
            </p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              Admin actions will be recorded here.
            </p>
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="text-muted-foreground text-xs">
                    Timestamp
                  </TableHead>
                  <TableHead className="text-muted-foreground text-xs">
                    Actor Principal
                  </TableHead>
                  <TableHead className="text-muted-foreground text-xs">
                    Action
                  </TableHead>
                  <TableHead className="text-muted-foreground text-xs">
                    Details
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paged.map((e, i) => {
                  const actorStr = e.actor
                    ? typeof e.actor === "string"
                      ? e.actor
                      : e.actor.toString()
                    : "System";
                  const ts =
                    e.timestamp != null ? formatTimestamp(e.timestamp) : "—";
                  const rowKey = `${actorStr}-${String(e.timestamp ?? i)}-${String(e.action ?? i)}-${i}`;
                  return (
                    <TableRow
                      key={rowKey}
                      data-ocid={`owner.audit.row.${i + 1}`}
                      className="border-border hover:bg-muted/40"
                    >
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {ts}
                      </TableCell>
                      <TableCell>
                        <span
                          className="font-mono text-xs text-muted-foreground"
                          title={actorStr}
                        >
                          {truncatePrincipal(actorStr)}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm font-medium text-foreground">
                        {e.action ?? "—"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground max-w-[220px] truncate">
                        {e.details ?? "—"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-border">
                <span className="text-xs text-muted-foreground">
                  Page {page + 1} of {totalPages} · {entries.length} total
                  entries
                </span>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    disabled={page === 0}
                    data-ocid="owner.audit.prev_button"
                    className="h-7 text-xs border-border text-muted-foreground"
                  >
                    Previous
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setPage((p) => Math.min(totalPages - 1, p + 1))
                    }
                    disabled={page >= totalPages - 1}
                    data-ocid="owner.audit.next_button"
                    className="h-7 text-xs border-border text-muted-foreground"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ─── Main OwnerPanel ───────────────────────────────────────────────────────────

const TABS: { id: OwnerTab; label: string; icon: React.ReactNode }[] = [
  {
    id: "applications",
    label: "Applications",
    icon: <ClipboardList className="w-4 h-4" />,
  },
  {
    id: "suggestions",
    label: "Suggestions",
    icon: <FileText className="w-4 h-4" />,
  },
  { id: "users", label: "Users", icon: <Users className="w-4 h-4" /> },
  { id: "discord", label: "Discord Bot", icon: <Bot className="w-4 h-4" /> },
  {
    id: "password",
    label: "Admin Password",
    icon: <KeyRound className="w-4 h-4" />,
  },
  {
    id: "violations",
    label: "Violations",
    icon: <ShieldOff className="w-4 h-4" />,
  },
  { id: "audit", label: "Audit Log", icon: <FileText className="w-4 h-4" /> },
];

export default function OwnerPanel() {
  const {
    identity,
    login,
    clear,
    isLoggingIn,
    isInitializing,
    isLoginError,
    loginError,
  } = useInternetIdentity();
  const { data: callerRole, isLoading: roleLoading } = useCallerRole();
  const { isLoading: adminLoading } = useIsAdmin();
  const { isInitializing: accessControlInitializing } =
    useInitializeAccessControl();
  const logViolation = useLogAccessViolation();
  const [activeTab, setActiveTab] = useState<OwnerTab>("applications");
  const [loginAttempted, setLoginAttempted] = useState(false);
  const [violationLogged, setViolationLogged] = useState(false);

  const isLoggedIn = !!identity;
  const isSuperAdmin = callerRole === UserRole.superAdmin;

  // Log violation if non-super-admin visits this page
  useEffect(() => {
    if (
      !roleLoading &&
      !adminLoading &&
      !accessControlInitializing &&
      isLoggedIn &&
      !isSuperAdmin &&
      callerRole !== null &&
      callerRole !== undefined &&
      !violationLogged
    ) {
      setViolationLogged(true);
      logViolation.mutate(
        `Unauthorized access attempt to /owner — role: ${callerRole ?? "none"}`,
      );
    }
  }, [
    roleLoading,
    adminLoading,
    accessControlInitializing,
    isLoggedIn,
    isSuperAdmin,
    callerRole,
    violationLogged,
    logViolation,
  ]);

  const handleLogin = () => {
    setLoginAttempted(true);
    login();
  };

  // Initializing
  if (isInitializing || (!isLoggedIn && isLoggingIn)) {
    return (
      <div
        className="min-h-screen bg-background flex items-center justify-center"
        data-ocid="owner.loading_state"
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

  // Login error
  if (isLoginError && loginAttempted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-card border border-destructive/40 rounded-xl p-10 text-center"
          data-ocid="owner.error_state"
        >
          <ShieldAlert className="w-12 h-12 text-destructive mx-auto mb-5" />
          <h1 className="font-display text-2xl font-bold text-foreground mb-3">
            Login Failed
          </h1>
          <p className="text-muted-foreground mb-3">
            Internet Identity could not be reached.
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
              data-ocid="owner.primary_button"
              className="bg-primary text-primary-foreground hover:bg-primary/80 w-full font-semibold"
            >
              Try Again
            </Button>
            <Link to="/admin" data-ocid="owner.link">
              <Button variant="ghost" className="w-full text-muted-foreground">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Admin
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
          className="max-w-md w-full bg-card border border-gold/30 rounded-xl p-10 text-center"
          data-ocid="owner.panel"
        >
          <Crown className="w-12 h-12 text-gold mx-auto mb-5" />
          <h1 className="font-display text-3xl font-bold text-foreground mb-3">
            Owner Panel
          </h1>
          <p className="text-muted-foreground mb-8">
            Super Admin access only. Login with Internet Identity to continue.
          </p>
          <Button
            size="lg"
            onClick={handleLogin}
            disabled={isLoggingIn}
            data-ocid="owner.primary_button"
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
          <div className="mt-6">
            <Link
              to="/"
              data-ocid="owner.link"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3 h-3" /> Back to Home
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // Role check loading
  if (roleLoading || adminLoading || accessControlInitializing) {
    return (
      <div
        className="min-h-screen bg-background flex items-center justify-center"
        data-ocid="owner.loading_state"
      >
        <div className="flex flex-col items-center gap-4">
          <Crown className="w-8 h-8 text-gold animate-pulse" />
          <p className="text-muted-foreground">Verifying owner permissions…</p>
        </div>
      </div>
    );
  }

  // Access denied — not Super Admin
  if (!isSuperAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-card border border-destructive/40 rounded-xl p-10 text-center"
          data-ocid="owner.error_state"
        >
          <ShieldAlert className="w-12 h-12 text-destructive mx-auto mb-5" />
          <h1 className="font-display text-2xl font-bold text-foreground mb-3">
            Access Denied
          </h1>
          <p className="text-muted-foreground mb-2">
            The Owner Panel is restricted to Super Admins only.
          </p>
          <p className="text-xs text-destructive/70 bg-destructive/10 rounded px-3 py-2 mb-8">
            This access attempt has been logged.
          </p>
          <div className="flex flex-col gap-3">
            <Link to="/admin" data-ocid="owner.link">
              <Button
                className="w-full bg-primary text-primary-foreground hover:bg-primary/80 font-semibold"
                data-ocid="owner.primary_button"
              >
                Go to Admin Panel
              </Button>
            </Link>
            <Button
              variant="outline"
              onClick={() => clear()}
              data-ocid="owner.secondary_button"
              className="border-border text-foreground"
            >
              Logout
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ─── Full Owner Panel ──────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-background">
      {/* Owner Panel header — gold crown treatment */}
      <header
        className="sticky top-0 z-40 border-b px-4 sm:px-6"
        style={{
          background: "oklch(0.12 0.025 75 / 0.97)",
          borderColor: "oklch(0.7 0.115 75 / 0.3)",
          backdropFilter: "blur(14px)",
        }}
        data-ocid="owner.header"
      >
        <div className="max-w-7xl mx-auto h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center border"
              style={{
                background: "oklch(0.7 0.115 75 / 0.15)",
                borderColor: "oklch(0.7 0.115 75 / 0.5)",
              }}
            >
              <Crown className="w-5 h-5 text-gold" />
            </div>
            <div>
              <span className="font-display font-bold text-gold text-sm tracking-wide">
                Owner Panel
              </span>
              <span className="hidden sm:inline text-muted-foreground text-sm">
                {" "}
                — Bear Open World Roleplay
              </span>
            </div>
            <Badge className="hidden sm:inline-flex bg-gold/20 text-gold border-gold/40 text-xs ml-1">
              Super Admin
            </Badge>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-xs text-muted-foreground font-mono">
              {identity.getPrincipal().toString().slice(0, 12)}…
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => clear()}
              data-ocid="owner.logout_button"
              className="border-gold/30 text-muted-foreground hover:text-foreground gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </Button>
            <Link to="/admin" data-ocid="owner.admin_link">
              <Button
                size="sm"
                variant="ghost"
                className="text-muted-foreground gap-1.5"
              >
                <Shield className="w-3.5 h-3.5" /> Admin
              </Button>
            </Link>
            <Link to="/" data-ocid="owner.home_link">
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

      {/* Subtle gold top accent stripe */}
      <div
        className="h-0.5 w-full"
        style={{
          background:
            "linear-gradient(90deg, oklch(0.7 0.115 75 / 0.6), oklch(0.7 0.115 75 / 0.1) 80%)",
        }}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Page title */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-1">
            <Crown className="w-6 h-6 text-gold" />
            <h1 className="font-display text-2xl font-bold text-foreground">
              Owner Control Panel
            </h1>
          </div>
          <p className="text-muted-foreground text-sm pl-9">
            Full Super Admin access — manage all aspects of Bear Open World
            Roleplay
          </p>
        </motion.div>

        {/* Tab navigation */}
        <div
          className="flex flex-wrap items-center gap-1 mb-6 border-b border-border pb-0"
          data-ocid="owner.tabs"
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              data-ocid={`owner.tab.${tab.id}`}
              className={`flex items-center gap-2 px-3 py-2.5 text-sm font-medium transition-colors rounded-t-lg border-b-2 -mb-px ${
                activeTab === tab.id
                  ? "border-gold text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === "applications" && <ApplicationsTab />}
          {activeTab === "suggestions" && <SuggestionsTab />}
          {activeTab === "users" && <UsersTab />}
          {activeTab === "discord" && <DiscordTab />}
          {activeTab === "password" && <PasswordTab />}
          {activeTab === "violations" && <ViolationsTab />}
          {activeTab === "audit" && <AuditLogTab />}
        </motion.div>
      </main>
    </div>
  );
}
