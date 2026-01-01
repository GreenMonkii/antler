import { createContext, useContext, useMemo, ReactNode } from "react";
import { FormStore, FormStoreConfig } from "@antler/core";

interface AntlerContextValue<TValues = any> {
  store: FormStore<TValues>;
}

const AntlerContext = createContext<AntlerContextValue | null>(null);

interface AntlerRootProps<TValues = any> {
  config: FormStoreConfig<TValues>;
  children: ReactNode;
}

export function AntlerRoot<TValues = any>({ config, children }: AntlerRootProps<TValues>) {
  const store = useMemo(() => new FormStore(config), []);

  const value = useMemo(() => ({ store }), [store]);

  return <AntlerContext.Provider value={value}>{children}</AntlerContext.Provider>;
}

export function useAntlerContext<TValues = any>(): AntlerContextValue<TValues> {
  const context = useContext(AntlerContext);
  if (!context) {
    throw new Error("useAntlerContext must be used within AntlerRoot");
  }
  return context as AntlerContextValue<TValues>;
}
