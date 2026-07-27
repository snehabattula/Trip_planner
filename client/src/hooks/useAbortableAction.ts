import { useCallback, useRef, useState } from "react";

export type ActionStatus = "idle" | "loading" | "success" | "error";

/**
 * Shared "prevent stale responses" mechanic used by generate/refine/regenerate.
 * Aborts any in-flight call from the same action when a new one starts, and
 * additionally checks a request id before applying a result — belt-and-braces
 * alongside AbortController, since abort() doesn't guarantee a slow response
 * can't still resolve before the abort is observed.
 */
export function useAbortableAction<TResult>() {
  const [status, setStatus] = useState<ActionStatus>("idle");
  const abortControllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const run = useCallback(async (fn: (signal: AbortSignal) => Promise<TResult>): Promise<TResult | null> => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const requestId = ++requestIdRef.current;

    setStatus("loading");
    try {
      const result = await fn(controller.signal);
      if (requestIdRef.current !== requestId) return null;
      setStatus("success");
      return result;
    } catch (err) {
      if (requestIdRef.current !== requestId) return null;
      if (err instanceof DOMException && err.name === "AbortError") {
        setStatus("idle");
        return null;
      }
      setStatus("error");
      throw err;
    }
  }, []);

  const cancel = useCallback(() => {
    abortControllerRef.current?.abort();
    setStatus("idle");
  }, []);

  return { status, run, cancel };
}
