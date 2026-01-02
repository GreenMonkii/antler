import { useSyncExternalStore, useCallback, useRef } from "react";
import { useAntlerContext } from "../context/antler-context";

export interface UseDirtyReturn {
  dirty: boolean;
  changedAt?: number;
}

export function useDirty(name?: string): UseDirtyReturn {
  const { store } = useAntlerContext();
  const snapshotRef = useRef<UseDirtyReturn | null>(null);

  const subscribe = useCallback(
    (callback: () => void) => {
      if (name) {
        const subscription = store.subscribe(name, callback);
        return () => subscription.unsubscribe();
      } else {
        // Subscribe to entire form for form-level dirty detection
        const subscription = store.subscribe(callback);
        return () => subscription.unsubscribe();
      }
    },
    [store, name]
  );

  const getSnapshot = useCallback(() => {
    if (name) {
      const dirtyState = store.getFieldDirtyState(name);
      const current: UseDirtyReturn = {
        dirty: dirtyState.changed,
        changedAt: dirtyState.changedAt,
      };

      const prev = snapshotRef.current;
      if (prev && prev.dirty === current.dirty && prev.changedAt === current.changedAt) {
        return prev;
      }

      snapshotRef.current = current;
      return current;
    } else {
      // Form-level dirty
      const formDirty = store.isDirty();
      const current: UseDirtyReturn = {
        dirty: formDirty,
      };

      const prev = snapshotRef.current;
      if (prev && prev.dirty === current.dirty) {
        return prev;
      }

      snapshotRef.current = current;
      return current;
    }
  }, [store, name]);

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
