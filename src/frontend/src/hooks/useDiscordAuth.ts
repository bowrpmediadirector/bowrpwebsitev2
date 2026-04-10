import { useCallback, useState } from "react";
import { useLinkDiscordAccount, useVerifyDiscordLink } from "./useQueries";

export type DiscordAuthState =
  | "idle"
  | "entering-id"
  | "verifying"
  | "verified"
  | "error";

export interface UseDiscordAuthReturn {
  state: DiscordAuthState;
  discordId: string;
  verificationCode: string;
  error: string | null;
  setDiscordId: (id: string) => void;
  setVerificationCode: (code: string) => void;
  startLinking: () => void;
  submitDiscordId: () => Promise<void>;
  submitVerification: () => Promise<void>;
  reset: () => void;
}

/**
 * Manages the multi-step Discord account linking flow:
 *
 *   idle → entering-id → verifying → verified
 *                              ↘ error
 *
 * Step 1 (entering-id): user types their Discord user ID and submits.
 *   The backend calls linkDiscordAccount(), which sends a DM with a code.
 * Step 2 (verifying): user pastes the DM code and submits.
 *   The backend calls verifyDiscordLink(); on success, state becomes "verified".
 */
export function useDiscordAuth(): UseDiscordAuthReturn {
  const [state, setState] = useState<DiscordAuthState>("idle");
  const [discordId, setDiscordId] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  const linkMutation = useLinkDiscordAccount();
  const verifyMutation = useVerifyDiscordLink();

  const startLinking = useCallback(() => {
    setError(null);
    setState("entering-id");
  }, []);

  const submitDiscordId = useCallback(async () => {
    const trimmed = discordId.trim();
    if (!trimmed) {
      setError("Please enter your Discord user ID.");
      return;
    }
    setError(null);
    try {
      await linkMutation.mutateAsync(trimmed);
      setState("verifying");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to initiate Discord link.";
      setError(message);
      setState("error");
    }
  }, [discordId, linkMutation]);

  const submitVerification = useCallback(async () => {
    const trimmed = verificationCode.trim();
    if (!trimmed) {
      setError("Please enter the verification code from your Discord DM.");
      return;
    }
    setError(null);
    try {
      const success = await verifyMutation.mutateAsync(trimmed);
      if (success) {
        setState("verified");
      } else {
        setError("Invalid verification code. Please try again.");
        setState("error");
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Verification failed.";
      setError(message);
      setState("error");
    }
  }, [verificationCode, verifyMutation]);

  const reset = useCallback(() => {
    setState("idle");
    setDiscordId("");
    setVerificationCode("");
    setError(null);
  }, []);

  return {
    state,
    discordId,
    verificationCode,
    error,
    setDiscordId,
    setVerificationCode,
    startLinking,
    submitDiscordId,
    submitVerification,
    reset,
  };
}
