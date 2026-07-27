interface ExamplePromptsProps {
  onSelect: (prompt: string) => void;
}

const EXAMPLE_PROMPTS = [
  {
    label: "Budget Goa trip",
    prompt:
      "Plan a 4-day budget trip to Goa for two friends. We enjoy beaches, local food, nightlife, and relaxed mornings.",
  },
  {
    label: "Family trip to Jaipur",
    prompt:
      "Plan a 5-day family trip to Jaipur with historical attractions, vegetarian food, relaxed evenings, and a moderate budget.",
  },
  {
    label: "Himalayan adventure",
    prompt:
      "Plan a 6-day adventure trip to Manali for a couple who loves trekking, nature, and photography, on a moderate budget.",
  },
  {
    label: "Kerala backwaters",
    prompt:
      "Plan a 3-day relaxed trip to Kerala backwaters for a solo traveler interested in nature, culture, and local food.",
  },
];

export function ExamplePrompts({ onSelect }: ExamplePromptsProps) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-slate-500">Or try a sample prompt</p>
      <div className="flex flex-wrap gap-2">
        {EXAMPLE_PROMPTS.map((example) => (
          <button
            key={example.label}
            type="button"
            onClick={() => onSelect(example.prompt)}
            className="rounded-full border border-sand-300 bg-sand-100 px-3 py-1.5 text-sm text-slate-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            {example.label}
          </button>
        ))}
      </div>
    </div>
  );
}
