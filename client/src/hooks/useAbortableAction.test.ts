import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useAbortableAction } from "./useAbortableAction";

describe("useAbortableAction", () => {
  it("resolves successfully and sets status to success", async () => {
    const { result } = renderHook(() => useAbortableAction<string>());

    await act(async () => {
      await result.current.run(async () => "done");
    });

    expect(result.current.status).toBe("success");
  });

  it("aborts the signal passed to an in-flight call when a new one starts", async () => {
    const { result } = renderHook(() => useAbortableAction<string>());
    let capturedSignal: AbortSignal | undefined;

    act(() => {
      // Intentionally not awaited — it should still be "in flight" when the next run() starts.
      result.current.run((signal) => {
        capturedSignal = signal;
        return new Promise(() => {}); // never resolves on its own
      });
    });

    await act(async () => {
      await result.current.run(async () => "second");
    });

    expect(capturedSignal?.aborted).toBe(true);
    expect(result.current.status).toBe("success");
  });

  it("treats an AbortError as a cancellation, not a failure", async () => {
    const { result } = renderHook(() => useAbortableAction<string>());

    await act(async () => {
      await result.current
        .run(async () => {
          throw new DOMException("aborted", "AbortError");
        })
        .catch(() => {});
    });

    expect(result.current.status).toBe("idle");
  });

  it("sets status to error and rethrows for a genuine failure", async () => {
    const { result } = renderHook(() => useAbortableAction<string>());
    let caughtError: unknown;

    await act(async () => {
      try {
        await result.current.run(async () => {
          throw new Error("boom");
        });
      } catch (err) {
        caughtError = err;
      }
    });

    expect(caughtError).toBeInstanceOf(Error);
    expect((caughtError as Error).message).toBe("boom");
    expect(result.current.status).toBe("error");
  });

  it("ignores a stale response that resolves after a newer request has already completed", async () => {
    const { result } = renderHook(() => useAbortableAction<string>());
    let resolveFirst!: (value: string) => void;
    const firstPromise = new Promise<string>((resolve) => {
      resolveFirst = resolve;
    });

    act(() => {
      result.current.run(() => firstPromise);
    });

    await act(async () => {
      await result.current.run(async () => "second, newer result");
    });
    expect(result.current.status).toBe("success");

    // The older request finally resolves late — it must not overwrite the newer state.
    await act(async () => {
      resolveFirst("first, stale result");
      await firstPromise;
    });

    expect(result.current.status).toBe("success");
  });

  it("cancel() aborts the in-flight call and resets status to idle", async () => {
    const { result } = renderHook(() => useAbortableAction<string>());

    act(() => {
      result.current.run(() => new Promise(() => {}));
    });
    act(() => {
      result.current.cancel();
    });

    await waitFor(() => expect(result.current.status).toBe("idle"));
  });
});
