import { INTERESTS } from "../../schemas/tripSchema";

interface InterestChipsProps {
  selected: string[];
  onToggle: (interest: string) => void;
}

export function InterestChips({ selected, onToggle }: InterestChipsProps) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Interests">
      {INTERESTS.map((interest) => {
        const isSelected = selected.includes(interest);
        return (
          <button
            key={interest}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onToggle(interest)}
            className={`rounded-full border px-3 py-1.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
              isSelected
                ? "border-brand-500 bg-brand-500 text-white"
                : "border-sand-300 bg-white text-slate-600 hover:border-brand-300 hover:text-brand-700"
            }`}
          >
            {interest}
          </button>
        );
      })}
    </div>
  );
}
