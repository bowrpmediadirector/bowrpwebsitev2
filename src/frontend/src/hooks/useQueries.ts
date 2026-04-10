import type { Principal } from "@icp-sdk/core/principal";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import type { UserRole } from "../backend.d";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";

// ─── Auth / role hooks ────────────────────────────────────────────────────────

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["isAdmin", identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useCallerRole() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["callerRole", identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerRole();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

/**
 * Calls _initializeAccessControl() once when the actor and a non-anonymous
 * identity are both available. The backend no-ops if already initialized, so
 * calling it on every login is safe. The FIRST caller ever to hit this
 * becomes the Super Admin / library-level admin.
 *
 * Returns `{ isInitializing: boolean }` so callers can gate access checks
 * until after the initialization call completes — preventing the race where
 * isCallerAdmin() returns false before the first-run setup finishes.
 */
export function useInitializeAccessControl(): { isInitializing: boolean } {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  const qc = useQueryClient();
  // Start true — stays true until _initializeAccessControl() completes.
  // This prevents the access-denied flash that occurs when isCallerAdmin()
  // returns false before the first-login setup finishes.
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    if (!actor || isFetching || !identity) {
      setIsInitializing(true);
      return;
    }
    // Cast to access the method — it exists in the .did but bindgen omits it
    const raw = actor as unknown as {
      _initializeAccessControl: () => Promise<void>;
    };
    if (typeof raw._initializeAccessControl !== "function") {
      setIsInitializing(false);
      return;
    }
    setIsInitializing(true);
    raw
      ._initializeAccessControl()
      .then(() => {
        // Refresh role + admin status so the access-denied screen clears
        qc.invalidateQueries({ queryKey: ["isAdmin"] });
        qc.invalidateQueries({ queryKey: ["callerRole"] });
      })
      .catch(() => {
        // Silently ignore — subsequent calls are no-ops; errors don't matter
      })
      .finally(() => {
        setIsInitializing(false);
      });
  }, [actor, isFetching, identity, qc]);

  return { isInitializing };
}

// ─── Application hooks ────────────────────────────────────────────────────────

export function usePendingApplications() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["pendingApplications"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPendingApplications();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useOwnApplicationStatus() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["ownApplication", identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getOwnApplicationStatus();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useSubmitApplication() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: {
      name: string;
      inGameName: string;
      experience: string;
      reason: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.submitApplication(
        params.name,
        params.inGameName,
        params.experience,
        params.reason,
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["ownApplication"] }),
  });
}

export function useApproveApplication() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.approveApplication(id);
    },
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["pendingApplications"] }),
  });
}

export function useRejectApplication() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return actor.rejectApplication(id);
    },
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["pendingApplications"] }),
  });
}

// ─── User management hooks ────────────────────────────────────────────────────

export function useAllUsers() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["allUsers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUsers();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useSetUserRole() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      principal,
      role,
    }: { principal: Principal; role: UserRole }) => {
      if (!actor) throw new Error("Not connected");
      return actor.setUserRole(principal, role);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allUsers"] });
      qc.invalidateQueries({ queryKey: ["callerRole"] });
    },
  });
}

// ─── Suggestion hooks ─────────────────────────────────────────────────────────

export function useSubmitSuggestion() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: { title: string; description: string }) => {
      if (!actor) throw new Error("Not connected");
      const raw = actor as unknown as {
        submitSuggestion: (title: string, description: string) => Promise<void>;
      };
      return raw.submitSuggestion(params.title, params.description);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["suggestions"] }),
  });
}

export function useListSuggestions() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["suggestions"],
    queryFn: async () => {
      if (!actor) return [];
      const raw = actor as unknown as {
        listSuggestions: () => Promise<unknown[]>;
      };
      return raw.listSuggestions();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useApproveSuggestion() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      const raw = actor as unknown as {
        approveSuggestion: (id: bigint) => Promise<void>;
      };
      return raw.approveSuggestion(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["suggestions"] }),
  });
}

export function useRejectSuggestion() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      const raw = actor as unknown as {
        rejectSuggestion: (id: bigint) => Promise<void>;
      };
      return raw.rejectSuggestion(id);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["suggestions"] }),
  });
}

// ─── Discord integration hooks ────────────────────────────────────────────────

export function useLinkDiscordAccount() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (discordId: string) => {
      if (!actor) throw new Error("Not connected");
      const raw = actor as unknown as {
        linkDiscordAccount: (discordId: string) => Promise<void>;
      };
      return raw.linkDiscordAccount(discordId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["callerDiscordId"] });
    },
  });
}

export function useVerifyDiscordLink() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (verificationCode: string) => {
      if (!actor) throw new Error("Not connected");
      const raw = actor as unknown as {
        verifyDiscordLink: (code: string) => Promise<boolean>;
      };
      return raw.verifyDiscordLink(verificationCode);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["callerDiscordId"] });
    },
  });
}

export function useGetCallerDiscordId() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["callerDiscordId", identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor) return null;
      const raw = actor as unknown as {
        getCallerDiscordId: () => Promise<string | null>;
      };
      return raw.getCallerDiscordId();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useSetDiscordConfig() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (params: {
      botToken: string;
      serverId: string;
      notificationWebhookUrl: string;
      alertWebhookUrl: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      const raw = actor as unknown as {
        setDiscordConfig: (config: {
          botToken: string;
          serverId: string;
          notificationWebhookUrl: string;
          alertWebhookUrl: string;
        }) => Promise<void>;
      };
      return raw.setDiscordConfig(params);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["discordConfig"] }),
  });
}

export function useGetDiscordConfig() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["discordConfig"],
    queryFn: async () => {
      if (!actor) return null;
      const raw = actor as unknown as {
        getDiscordConfig: () => Promise<{
          botToken: string;
          serverId: string;
          notificationWebhookUrl: string;
          alertWebhookUrl: string;
        } | null>;
      };
      return raw.getDiscordConfig();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

// ─── Admin password hooks ─────────────────────────────────────────────────────

export function useSetAdminPassword() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: (password: string) => {
      if (!actor) throw new Error("Not connected");
      const raw = actor as unknown as {
        setAdminPassword: (password: string) => Promise<void>;
      };
      return raw.setAdminPassword(password);
    },
  });
}

export function useVerifyAdminPassword() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: (password: string) => {
      if (!actor) throw new Error("Not connected");
      const raw = actor as unknown as {
        verifyAdminPassword: (password: string) => Promise<boolean>;
      };
      return raw.verifyAdminPassword(password);
    },
  });
}

export function useAdminPasswordSet() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["adminPasswordSet"],
    queryFn: async () => {
      if (!actor) return false;
      const raw = actor as unknown as {
        adminPasswordSet: () => Promise<boolean>;
      };
      return raw.adminPasswordSet();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Access violation / audit log hooks ──────────────────────────────────────

export function useLogAccessViolation() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (details: string) => {
      if (!actor) throw new Error("Not connected");
      const raw = actor as unknown as {
        logAccessViolation: (details: string) => Promise<void>;
      };
      return raw.logAccessViolation(details);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["accessViolations"] }),
  });
}

export function useGetAccessViolations() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["accessViolations"],
    queryFn: async () => {
      if (!actor) return [];
      const raw = actor as unknown as {
        getAccessViolations: () => Promise<unknown[]>;
      };
      return raw.getAccessViolations();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useGetAuditLog() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery({
    queryKey: ["auditLog"],
    queryFn: async () => {
      if (!actor) return [];
      const raw = actor as unknown as {
        getAuditLog: () => Promise<unknown[]>;
      };
      return raw.getAuditLog();
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}
