import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Loader2, Search, Shield, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UserRole } from "../backend.d";
import {
  useAllUsers,
  useCallerRole,
  useSetUserRole,
} from "../hooks/useQueries";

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

const FILTER_OPTIONS = [
  { value: "all", label: "All Roles" },
  { value: UserRole.superAdmin, label: "Super Admin" },
  { value: UserRole.admin, label: "Admin" },
  { value: UserRole.moderator, label: "Moderator" },
  { value: UserRole.member, label: "Member" },
  { value: UserRole.recruit, label: "Recruit" },
];

function truncatePrincipal(p: Principal): string {
  const s = p.toString();
  if (s.length <= 16) return s;
  return `${s.slice(0, 8)}...${s.slice(-6)}`;
}

function UserRow({
  userInfo,
  callerRole,
  index,
}: {
  userInfo: {
    principal: Principal;
    role: UserRole;
    profile?: { name: string; inGameName: string };
  };
  callerRole: UserRole | null | undefined;
  index: number;
}) {
  const setRole = useSetUserRole();
  const [selectedRole, setSelectedRole] = useState<UserRole>(userInfo.role);
  const [changed, setChanged] = useState(false);

  const isReadOnly =
    callerRole !== UserRole.superAdmin && callerRole !== UserRole.admin;

  const canAssignRole = (role: UserRole): boolean => {
    if (callerRole === UserRole.superAdmin) return true;
    if (callerRole === UserRole.admin) {
      return role !== UserRole.superAdmin && role !== UserRole.admin;
    }
    return false;
  };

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
      data-ocid={`users.row.${index}`}
      className="border-border hover:bg-muted/40 transition-colors"
    >
      <TableCell className="font-mono text-xs text-muted-foreground">
        <span title={userInfo.principal.toString()}>
          {truncatePrincipal(userInfo.principal)}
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
        {isReadOnly ? (
          <Badge className={`text-xs border ${ROLE_COLORS[userInfo.role]}`}>
            {ROLE_LABELS[userInfo.role]}
          </Badge>
        ) : (
          <div className="flex items-center gap-2">
            <Select value={selectedRole} onValueChange={handleRoleChange}>
              <SelectTrigger
                className="h-8 w-36 text-xs bg-input border-border"
                data-ocid={`users.role_select.${index}`}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                {ALL_ROLES.filter(canAssignRole).map((role) => (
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
                data-ocid={`users.save_button.${index}`}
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
        )}
      </TableCell>
    </TableRow>
  );
}

export default function ManageUsersPage() {
  const { data: users, isLoading } = useAllUsers();
  const { data: callerRole } = useCallerRole();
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
    <div data-ocid="users.panel">
      {/* Section header */}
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

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Search by name or principal…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-ocid="users.search_input"
            className="pl-9 h-9 bg-input border-border text-sm"
          />
        </div>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger
            className="h-9 w-44 bg-input border-border text-sm"
            data-ocid="users.role_filter"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-card border-border">
            {FILTER_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value} className="text-sm">
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div
        className="bg-card border border-border rounded-xl overflow-hidden"
        data-ocid="users.table"
      >
        {isLoading ? (
          <div
            className="flex items-center gap-3 p-8"
            data-ocid="users.loading_state"
          >
            <Loader2 className="w-5 h-5 animate-spin text-gold" />
            <span className="text-muted-foreground">Loading users…</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center" data-ocid="users.empty_state">
            <Users className="w-10 h-10 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground font-medium">No users found</p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              Users appear here once they submit an application or are added to
              the system.
            </p>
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
                  callerRole={callerRole}
                  index={i + 1}
                />
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {callerRole !== UserRole.superAdmin && callerRole !== UserRole.admin && (
        <p className="text-xs text-muted-foreground mt-4 text-center">
          You have read-only access. Only Admins and Super Admins can change
          roles.
        </p>
      )}
    </div>
  );
}
