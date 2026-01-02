import { useSyncExternalStore, useCallback, useMemo, useRef } from "react";
import { useAntlerContext } from "../context/antler-context";
import { TouchedMetadata } from "@antler/core";

export interface UseTouchedMetadataReturn {
  metadata: TouchedMetadata;
  isTouched: boolean;
  touchedAt?: number;
  touchType?: "blur" | "change";
  changedAt?: number;
}

export function useTouchedMetadata(name: string): UseTouchedMetadataReturn {
  const { store } = useAntlerContext();
  const snapshotRef = useRef<TouchedMetadata | null>(null);

  const subscribe = useCallback(
    (callback: () => void) => {
      const subscription = store.subscribe(name, callback);
      return () => subscription.unsubscribe();
    },
    [store, name]
  );

  const getSnapshot = useCallback(() => {
    const metadata = store.getTouchedMetadata(name);

    const prev = snapshotRef.current;
    if (
      prev &&
      prev.touched === metadata.touched &&
      prev.touchedAt === metadata.touchedAt &&
      prev.touchType === metadata.touchType &&
      prev.changedAt === metadata.changedAt
    ) {
      return prev;
    }

    snapshotRef.current = metadata;
    return metadata;
  }, [store, name]);

  const metadata = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const result = useMemo(
    () => ({
      metadata,
      isTouched: metadata.touched,
      touchedAt: metadata.touchedAt,
      touchType: metadata.touchType,
      changedAt: metadata.changedAt,
    }),
    [metadata]
  );

  return result;
}
