import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useLocalStorage } from "./useLocalStorage";

describe("useLocalStorage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("initializes from the given default when nothing is stored", () => {
    const { result } = renderHook(() => useLocalStorage("test-key", { count: 0 }));
    expect(result.current[0]).toEqual({ count: 0 });
  });

  it("initializes from an existing localStorage value", () => {
    window.localStorage.setItem("test-key", JSON.stringify({ count: 5 }));
    const { result } = renderHook(() => useLocalStorage("test-key", { count: 0 }));
    expect(result.current[0]).toEqual({ count: 5 });
  });

  it("persists updates to localStorage", () => {
    const { result } = renderHook(() => useLocalStorage("test-key", { count: 0 }));
    act(() => {
      result.current[1]({ count: 42 });
    });
    expect(JSON.parse(window.localStorage.getItem("test-key")!)).toEqual({ count: 42 });
  });

  it("falls back to the default when stored JSON is corrupted", () => {
    window.localStorage.setItem("test-key", "{not valid json");
    const { result } = renderHook(() => useLocalStorage("test-key", { count: 0 }));
    expect(result.current[0]).toEqual({ count: 0 });
  });
});
