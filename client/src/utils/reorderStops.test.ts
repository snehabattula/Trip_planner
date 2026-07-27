import { describe, expect, it } from "vitest";
import { reorderStops } from "./reorderStops";

describe("reorderStops", () => {
  it("moves an item from one index to another", () => {
    expect(reorderStops(["a", "b", "c", "d"], 0, 2)).toEqual(["b", "c", "a", "d"]);
  });

  it("moves an item backward", () => {
    expect(reorderStops(["a", "b", "c", "d"], 3, 1)).toEqual(["a", "d", "b", "c"]);
  });

  it("is a no-op when fromIndex equals toIndex", () => {
    const items = ["a", "b", "c"];
    expect(reorderStops(items, 1, 1)).toEqual(items);
  });

  it("does not mutate the original array", () => {
    const items = ["a", "b", "c"];
    reorderStops(items, 0, 2);
    expect(items).toEqual(["a", "b", "c"]);
  });

  it("returns the original array for an out-of-range index", () => {
    const items = ["a", "b", "c"];
    expect(reorderStops(items, 0, 10)).toEqual(items);
    expect(reorderStops(items, -1, 1)).toEqual(items);
  });
});
