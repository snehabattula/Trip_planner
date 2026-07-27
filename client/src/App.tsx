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
import { tripSchema, type TripFormValues } from "./schemas/tripSchema";
import { normalizeTrip } from "./utils/normalizeTrip";
import { mockTripInput } from "./mocks/mockTrip";
import type { SavedTrip } from "./types/trip";

type GenerationStatus = "idle" | "loading" | "success" | "error";

const GENERIC_ERROR_MESSAGE =
  "We could not create a valid itinerary from the AI response. Please retry or adjust your trip description.";

function App() {
  const [status, setStatus] = useState<GenerationStatus>("idle");
  const [errorMessage, setErrorMessage] = useState(GENERIC_ERROR_MESSAGE);
  const [openDayIds, setOpenDayIds] = useState<Set<string>>(new Set());
  const [isSavedTripsOpen, setIsSavedTripsOpen] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [regeneratingDayId, setRegeneratingDayId] = useState<string | null>(null);
  const cancelledRef = useRef(false);
  const lastSubmittedValuesRef = useRef<TripFormValues | null>(null);

  const tripEditor = useTripEditor();
  const savedTrips = useSavedTrips();

  const generateFromMock = async (values: TripFormValues) => {
    lastSubmittedValuesRef.current = values;
    cancelledRef.current = false;
    setStatus("loading");

    // Stage 1: simulate network latency instead of calling a real backend.
    // Stage 2 will replace this body with a fetch to POST /api/trips/generate.
    await new Promise((resolve) => setTimeout(resolve, 1400));
    if (cancelledRef.current) return;

    const parsed = tripSchema.safeParse(mockTripInput);
    if (!parsed.success) {
      setErrorMessage(GENERIC_ERROR_MESSAGE);
      setStatus("error");
      return;
    }

    const normalized = normalizeTrip(parsed.data);
    tripEditor.loadTrip(normalized);
    setOpenDayIds(new Set(normalized.days[0] ? [normalized.days[0].id] : []));
    setStatus("success");
    toast.success("Your itinerary is ready.");
  };

  const handleCancelGeneration = () => {
    cancelledRef.current = true;
    setStatus("idle");
  };

  const handleRetry = () => {
    if (lastSubmittedValuesRef.current) generateFromMock(lastSubmittedValuesRef.current);
  };

  const handleEditRequest = () => {
    setStatus("idle");
    document.getElementById("description")?.focus();
  };

  const handleStartOver = () => {
    tripEditor.clearTrip();
    setStatus("idle");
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
    tripEditor.loadSavedTrip(saved.originalTrip, saved.currentTrip);
    setOpenDayIds(new Set(saved.currentTrip.days[0] ? [saved.currentTrip.days[0].id] : []));
    setStatus("success");
    setIsSavedTripsOpen(false);
    toast.success(`Loaded "${saved.name}".`);
  };

  const handleRegenerateDay = (dayId: string) => {
    setRegeneratingDayId(dayId);
    toast.info("Day regeneration connects to the Gemini backend in the next stage of this build.");
    setTimeout(() => setRegeneratingDayId(null), 600);
  };

  const handleRefine = (instruction: string) => {
    setIsRefining(true);
    toast.info(`Refinement ("${instruction}") will call the Gemini backend once it's connected.`);
    setTimeout(() => setIsRefining(false), 600);
  };

  const trip = tripEditor.currentTrip;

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
          onSubmit={generateFromMock}
          isGenerating={status === "loading"}
          onCancel={handleCancelGeneration}
        />

        {status === "idle" && !trip && <EmptyState />}
        {status === "loading" && <LoadingState />}
        {status === "error" && (
          <ErrorState
            message={errorMessage}
            onRetry={handleRetry}
            onEditRequest={handleEditRequest}
            onStartOver={handleStartOver}
          />
        )}

        {status === "success" && trip && (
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

            <RefinementForm onSubmit={handleRefine} isRefining={isRefining} />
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
