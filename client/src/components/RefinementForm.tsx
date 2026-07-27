import { useState } from "react";
import { Loader2, Wand2 } from "lucide-react";

interface RefinementFormProps {
  onSubmit: (instruction: string) => void;
  isRefining: boolean;
}

const EXAMPLE_REFINEMENTS = [
  "Make Day 2 less crowded.",
  "Replace expensive restaurants with affordable options.",
  "Add more outdoor activities.",
  "Make the trip suitable for elderly travelers.",
  "Move nightlife activities to the last day.",
];

export function RefinementForm({ onSubmit, isRefining }: RefinementFormProps) {
  const [instruction, setInstruction] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!instruction.trim() || isRefining) return;
    onSubmit(instruction.trim());
    setInstruction("");
  };

  return (
    <section className="rounded-2xl border border-sand-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="refine-heading">
      <h2 id="refine-heading" className="flex items-center gap-2 text-lg font-semibold text-slate-800">
        <Wand2 className="h-5 w-5 text-brand-600" aria-hidden="true" />
        Refine this itinerary
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        Tell us what to change and we&apos;ll update the whole plan &mdash; no need to edit stops one by one.
      </p>

      <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
        <label htmlFor="refinement-input" className="sr-only">
          Refinement instruction
        </label>
        <input
          id="refinement-input"
          type="text"
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          placeholder="e.g. Replace expensive restaurants with affordable options"
          className="form-input flex-1"
        />
        <button
          type="submit"
          disabled={isRefining || !instruction.trim()}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
        >
          {isRefining ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Wand2 className="h-4 w-4" aria-hidden="true" />}
          Refine
        </button>
      </form>

      <div className="mt-3 flex flex-wrap gap-2">
        {EXAMPLE_REFINEMENTS.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => setInstruction(example)}
            className="rounded-full border border-sand-300 bg-sand-100 px-2.5 py-1 text-xs text-slate-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            {example}
          </button>
        ))}
      </div>
    </section>
  );
}
