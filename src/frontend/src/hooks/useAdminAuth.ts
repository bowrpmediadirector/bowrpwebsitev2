import { useCallback, useEffect, useState } from "react";
import { useAdminPasswordSet, useVerifyAdminPassword } from "./useQueries";

export type AdminAuthState = "unchecked" | "checking" | "verified" | "failed";

export interface UseAdminAuthReturn {
  state: AdminAuthState;
  password: string;
  error: string | null;
  isPasswordRequired: boolean;
  setPassword: (pw: string) => void;
  verify: () => Promise<void>;
  reset: () => void;
}

/**
 * Manages the secondary admin password gate.
 *
 * Flow:
 *   unchecked → checking → verified
 *                     ↘ failed
 *
 * - "unchecked": initial state; UI should prompt for password if
 *   isPasswordRequired is true, or skip straight to verified if not set.
 * - "checking": async verification in progress.
 * - "verified": password accepted; caller may render protected content.
 * - "failed": wrong password; caller should display error and allow retry.
 *
 * isPasswordRequired reflects whether the backend has a password set.
 * If no password is configured, state auto-advances to "verified".
 */
export function useAdminAuth(): UseAdminAuthReturn {
  const [state, setState] = useState<AdminAuthState>("unchecked");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const { data: passwordSet, isLoading: passwordSetLoading } =
    useAdminPasswordSet();
  const verifyMutation = useVerifyAdminPassword();

  // Auto-advance to verified when no password is required
  useEffect(() => {
    if (!passwordSetLoading && passwordSet === false && state === "unchecked") {
      setState("verified");
    }
  }, [passwordSet, passwordSetLoading, state]);

  const isPasswordRequired = passwordSet === true;

  const verify = useCallback(async () => {
    const trimmed = password.trim();
    if (!trimmed) {
      setError("Please enter the admin password.");
      return;
    }
    setError(null);
    setState("checking");
    try {
      const success = await verifyMutation.mutateAsync(trimmed);
      if (success) {
        setState("verified");
        setError(null);
      } else {
        setState("failed");
        setError("Incorrect password. Please try again.");
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Verification failed.";
      setState("failed");
      setError(message);
    }
  }, [password, verifyMutation]);

  const reset = useCallback(() => {
    setState("unchecked");
    setPassword("");
    setError(null);
  }, []);

  return {
    state,
    password,
    error,
    isPasswordRequired,
    setPassword,
    verify,
    reset,
  };
}
