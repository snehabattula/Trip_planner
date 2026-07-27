import { useRef, useState } from "react";
import { Toaster, toast } from "sonner";
import { Undo2 } from "lucide-react";
import { Header } from "./components/layout/Header";
import { Footer } from "./components/layout/Footer";
import { TripForm } from "./components/trip-form/TripForm";
import { EmptyState } from "./components/states/EmptyState";
import { LoadingState } from "./components/states/LoadingState";
import { ErrorState } from "./components/states/ErrorState";
import { TripOverview } from "./components/itinerary/TripOverview";
import { DayAccordion } from "./components/itinerary/DayAccordion";
import { BudgetSummary } from "./components/BudgetSummary";
import { TravelTips } from "./components/TravelTips";
import { RefinementForm } from "./components/RefinementForm";
import { SavedTrips } from "./components/SavedTrips";
import { useTripEditor } from "./hooks/useTripEditor";
import { useSavedTrips } from "./hooks/useSavedTrips";
import { useTripGenerator } from "./hooks/useTripGenerator";
import { useAbortableAction } from "./hooks/useAbortableAction";
import { tripSchema, type TripFormValues } from "./schemas/tripSchema";
import { mergeTripEditorState } from "./utils/normalizeTrip";
import { buildTripPreferences } from "./utils/buildTripPreferences";
import { refineTrip as refineTripApi, regenerateDay as regenerateDayApi } from "./services/tripApi";
import type { SavedTrip } from "./types/trip";
import type { TripInput } from "./schemas/tripSchema";

const GENERIC_ERROR_MESSAGE = "We could not apply that change. Please retry or try rephrasing the request.";

function App() {
  const [openDayIds, setOpenDayIds] = useState<Set<string>>(new Set());
  const [isSavedTripsOpen, setIsSavedTripsOpen] = useState(false);
  const [regeneratingDayId, setRegeneratingDayId] = useState<string | null>(null);
  const lastSubmittedValuesRef = useRef<TripFormValues | null>(null);

  const tripEditor = useTripEditor();
  const savedTrips = useSavedTrips();
  const tripGenerator = useTripGenerator();
  const refineAction = useAbortableAction<TripInput>();
  const regenerateAction = useAbortableAction<TripInput>();

  const handleGenerateSubmit = async (values: TripFormValues) => {
    lastSubmittedValuesRef.current = values;
    const result = await tripGenerator.generate({
      prompt: values.description,
      preferences: buildTripPreferences(values),
    });
    if (result) {
      const normalized = mergeTripEditorState(result, null);
      tripEditor.loadTrip(normalized);
      setOpenDayIds(new Set(normalized.days[0] ? [normalized.days[0].id] : []));
      toast.success("Your itinerary is ready.");
    }
  };

  const handleCancelGeneration = () => {
    tripGenerator.cancel();
  };

  const handleRetry = () => {
    if (lastSubmittedValuesRef.current) handleGenerateSubmit(lastSubmittedValuesRef.current);
  };

  const handleEditRequest = () => {
    tripGenerator.cancel();
    document.getElementById("description")?.focus();
  };

  const handleStartOver = () => {
    tripGenerator.cancel();
    tripEditor.clearTrip();
  };

  const toggleDayOpen = (dayId: string) => {
    setOpenDayIds((current) => {
      const next = new Set(current);
      if (next.has(dayId)) next.delete(dayId);
      else next.add(dayId);
      return next;
    });
  };

  const handleRemoveStop = (dayId: string, stopId: string, stopTitle: string) => {
    const record = tripEditor.removeStop(dayId, stopId);
    if (!record) return;
    toast(`Removed "${stopTitle}"`, {
      action: {
        label: "Undo",
        onClick: () => tripEditor.restoreStop(record),
      },
      icon: <Undo2 className="h-4 w-4" aria-hidden="true" />,
    });
  };

  const handleSaveTrip = () => {
    if (!tripEditor.originalTrip || !tripEditor.currentTrip) return;
    savedTrips.saveTrip(tripEditor.originalTrip, tripEditor.currentTrip);
    toast.success("Trip saved locally.");
  };

  const handleLoadSavedTrip = (saved: SavedTrip) => {
    tripGenerator.cancel();
    tripEditor.loadSavedTrip(saved.originalTrip, saved.currentTrip);
    setOpenDayIds(new Set(saved.currentTrip.days[0] ? [saved.currentTrip.days[0].id] : []));
    setIsSavedTripsOpen(false);
    toast.success(`Loaded "${saved.name}".`);
  };

  const handleRegenerateDay = async (dayId: string) => {
    if (!tripEditor.currentTrip) return;
    setRegeneratingDayId(dayId);
    try {
      const result = await regenerateAction.run(async (signal) => {
        const response = await regenerateDayApi({ trip: tripEditor.currentTrip!, dayId }, signal);
        if (!response.success) throw new Error(response.error.message);
        const parsed = tripSchema.safeParse(response.data);
        if (!parsed.success) throw new Error(GENERIC_ERROR_MESSAGE);
        return parsed.data;
      });
      if (result) {
        tripEditor.replaceTrip(mergeTripEditorState(result, tripEditor.currentTrip));
        toast.success("Day regenerated.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : GENERIC_ERROR_MESSAGE);
    } finally {
      setRegeneratingDayId(null);
    }
  };

  const handleRefine = async (instruction: string) => {
    if (!tripEditor.currentTrip) return;
    try {
      const result = await refineAction.run(async (signal) => {
        const response = await refineTripApi({ trip: tripEditor.currentTrip!, instruction }, signal);
        if (!response.success) throw new Error(response.error.message);
        const parsed = tripSchema.safeParse(response.data);
        if (!parsed.success) throw new Error(GENERIC_ERROR_MESSAGE);
        return parsed.data;
      });
      if (result) {
        tripEditor.replaceTrip(mergeTripEditorState(result, tripEditor.currentTrip));
        toast.success("Itinerary refined.");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : GENERIC_ERROR_MESSAGE);
    }
  };

  const trip = tripEditor.currentTrip;
  const showLoading = tripGenerator.status === "loading";
  const showError = tripGenerator.status === "error";

  return (
    <div className="flex min-h-screen flex-col">
      <Toaster position="top-center" richColors closeButton />
      <Header onShowSavedTrips={() => setIsSavedTripsOpen(true)} savedTripsCount={savedTrips.savedTrips.length} />

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-8 sm:px-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">Plan your next trip with AI</h1>
          <p className="mt-1.5 text-slate-500">
            Describe your ideal trip in plain language and get an editable, day-by-day itinerary.
          </p>
        </div>

        <TripForm
          onSubmit={handleGenerateSubmit}
          isGenerating={showLoading}
          onCancel={handleCancelGeneration}
        />

        {showLoading && <LoadingState />}
        {showError && (
          <ErrorState
            message={tripGenerator.errorMessage}
            onRetry={handleRetry}
            onEditRequest={handleEditRequest}
            onStartOver={handleStartOver}
          />
        )}
        {!showLoading && !showError && !trip && <EmptyState />}

        {!showLoading && !showError && trip && (
          <div className="animate-fade-in space-y-6">
            <TripOverview
              trip={trip}
              isModified={tripEditor.isModified}
              onReset={tripEditor.resetItinerary}
              onSave={handleSaveTrip}
            />

            <div className="space-y-3">
              {trip.days.map((day) => (
                <DayAccordion
                  key={day.id}
                  day={day}
                  destination={trip.destination}
                  currency={trip.currency}
                  isOpen={openDayIds.has(day.id)}
                  onToggleOpen={() => toggleDayOpen(day.id)}
                  onReorderStops={(from, to) => tripEditor.reorderStopsInDay(day.id, from, to)}
                  onRemoveStop={(stopId) => {
                    const stop = day.stops.find((s) => s.id === stopId);
                    handleRemoveStop(day.id, stopId, stop?.title ?? "stop");
                  }}
                  onEditStop={(stopId, updates) => tripEditor.editStop(day.id, stopId, updates)}
                  onAddStop={(newStop) => tripEditor.addStop(day.id, newStop)}
                  onToggleStopCompleted={(stopId) => tripEditor.toggleStopCompleted(day.id, stopId)}
                  onRegenerateDay={() => handleRegenerateDay(day.id)}
                  isRegenerating={regeneratingDayId === day.id}
                />
              ))}
            </div>

            <RefinementForm onSubmit={handleRefine} isRefining={refineAction.status === "loading"} />
            <BudgetSummary trip={trip} />
            <TravelTips tips={trip.travelTips} />
          </div>
        )}
      </main>

      <Footer />

      {isSavedTripsOpen && (
        <SavedTrips
          savedTrips={savedTrips.savedTrips}
          onClose={() => setIsSavedTripsOpen(false)}
          onLoad={handleLoadSavedTrip}
          onRename={savedTrips.renameTrip}
          onDelete={savedTrips.deleteTrip}
          onClearAll={savedTrips.clearAll}
        />
      )}
    </div>
  );
}

export default App;
