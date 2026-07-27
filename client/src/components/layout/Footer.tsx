import { TriangleAlert } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-sand-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="flex items-start gap-2 rounded-xl bg-sunset-50 p-3 text-sm text-sunset-800">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            Prices, opening hours, availability, and travel conditions in this itinerary are AI-generated
            suggestions. Always verify details directly before booking or traveling.
          </p>
        </div>
        <p className="mt-4 text-center text-xs text-slate-400">
          Wayfarer &mdash; built as a frontend internship assignment. Itineraries are generated with the Gemini API.
        </p>
      </div>
    </footer>
  );
}
