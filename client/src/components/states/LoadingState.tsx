import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

const LOADING_MESSAGES = [
  "Creating your itinerary…",
  "Organizing activities by day…",
  "Building a balanced travel plan…",
  "Weighing travel time between stops…",
];

export function LoadingState() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((current) => (current + 1) % LOADING_MESSAGES.length);
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="animate-fade-in" role="status" aria-live="polite">
      <div className="flex items-center justify-center gap-2 py-4 text-brand-700">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        <p className="text-sm font-medium">{LOADING_MESSAGES[messageIndex]}</p>
      </div>

      <div className="space-y-4">
        {[1, 2, 3].map((day) => (
          <div key={day} className="rounded-2xl border border-sand-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-4 h-5 w-40 animate-pulse rounded bg-sand-200" />
            <div className="mb-2 h-3 w-full max-w-md animate-pulse rounded bg-sand-100" />
            <div className="space-y-3">
              {[1, 2, 3].map((stop) => (
                <div key={stop} className="flex gap-3 rounded-xl border border-sand-100 p-3">
                  <div className="h-10 w-10 shrink-0 animate-pulse rounded-full bg-sand-200" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 w-2/3 animate-pulse rounded bg-sand-200" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-sand-100" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
