import { useActor as useActorBase } from "@caffeineai/core-infrastructure";
import { createActor } from "../backend";
import type { backendInterface } from "../backend.d";

/**
 * Returns the backend actor (typed as backendInterface) and a loading flag.
 * Actor is null until the identity is resolved.
 */
export function useActor(): {
  actor: backendInterface | null;
  isFetching: boolean;
} {
  return useActorBase(createActor) as {
    actor: backendInterface | null;
    isFetching: boolean;
  };
}
