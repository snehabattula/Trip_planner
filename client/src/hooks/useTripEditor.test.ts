import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useTripEditor } from "./useTripEditor";
import { normalizeTrip } from "../utils/normalizeTrip";
import { mockTripInput } from "../mocks/mockTrip";

function setUpLoadedTrip() {
  const { result } = renderHook(() => useTripEditor());
  act(() => {
    result.current.loadTrip(normalizeTrip(mockTripInput));
  });
  return result;
}

describe("useTripEditor", () => {
  it("starts with no trip loaded", () => {
    const { result } = renderHook(() => useTripEditor());
    expect(result.current.currentTrip).toBeNull();
    expect(result.current.isModified).toBe(false);
  });

  it("removes a stop and returns a record describing what was removed", () => {
    const result = setUpLoadedTrip();
    const day = result.current.currentTrip!.days[0];
    const stopToRemove = day.stops[0];

    let record: ReturnType<typeof result.current.removeStop> = null;
    act(() => {
      record = result.current.removeStop(day.id, stopToRemove.id);
    });

    expect(record).toEqual({ dayId: day.id, stop: stopToRemove, index: 0 });
    expect(result.current.currentTrip!.days[0].stops.find((s) => s.id === stopToRemove.id)).toBeUndefined();
    expect(result.current.isModified).toBe(true);
  });

  it("restores a removed stop to its original position", () => {
    const result = setUpLoadedTrip();
    const day = result.current.currentTrip!.days[0];
    const originalStopIds = day.stops.map((s) => s.id);
    const stopToRemove = day.stops[1];

    let record: ReturnType<typeof result.current.removeStop> = null;
    act(() => {
      record = result.current.removeStop(day.id, stopToRemove.id);
    });
    act(() => {
      result.current.restoreStop(record!);
    });

    expect(result.current.currentTrip!.days[0].stops.map((s) => s.id)).toEqual(originalStopIds);
  });

  it("reorders stops within a day", () => {
    const result = setUpLoadedTrip();
    const day = result.current.currentTrip!.days[0];
    const [first, second] = day.stops;

    act(() => {
      result.current.reorderStopsInDay(day.id, 0, 1);
    });

    const reorderedDay = result.current.currentTrip!.days.find((d) => d.id === day.id)!;
    expect(reorderedDay.stops[0].id).toBe(second.id);
    expect(reorderedDay.stops[1].id).toBe(first.id);
  });

  it("resets the itinerary back to the originally generated version", () => {
    const result = setUpLoadedTrip();
    const day = result.current.currentTrip!.days[0];
    const originalTitle = day.stops[0].title;

    act(() => {
      result.current.editStop(day.id, day.stops[0].id, {
        ...day.stops[0],
        title: "Something else entirely",
      });
    });
    expect(result.current.isModified).toBe(true);

    act(() => {
      result.current.resetItinerary();
    });

    expect(result.current.isModified).toBe(false);
    expect(result.current.currentTrip!.days[0].stops[0].title).toBe(originalTitle);
  });
});
