// src/debug/useThemeDebug.ts
import { useEffect, useRef } from "react";

type Opts = { label?: string; value: unknown };

export function useLogRender(label: string) {
  const count = useRef(0);
  useEffect(() => {
    count.current += 1;
    // @ts-ignore
    globalThis?.__DEV__ && console.log(`[RENDER] ${label} #${count.current}`);
  });
}

export function useLogValue({ label = "value", value }: Opts) {
  const prev = useRef<unknown>(undefined);
  useEffect(() => {
    if (prev.current !== value) {
      // @ts-ignore
      globalThis?.__DEV__ && console.log(`[CHANGE] ${label}:`, { prev: prev.current, next: value });
      prev.current = value;
    }
  }, [label, value]);
}

export function logNow(label: string, extra?: any) {
  // @ts-ignore
  globalThis?.__DEV__ && console.log(`[LOG] ${label}`, extra ?? "");
}
