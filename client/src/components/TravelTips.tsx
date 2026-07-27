import { Lightbulb } from "lucide-react";

interface TravelTipsProps {
  tips: string[];
}

export function TravelTips({ tips }: TravelTipsProps) {
  if (tips.length === 0) return null;

  return (
    <section className="rounded-2xl border border-sand-200 bg-white p-5 shadow-sm sm:p-6" aria-labelledby="tips-heading">
      <h2 id="tips-heading" className="flex items-center gap-2 text-lg font-semibold text-slate-800">
        <Lightbulb className="h-5 w-5 text-sunset-500" aria-hidden="true" />
        Travel tips
      </h2>
      <ul className="mt-3 space-y-2">
        {tips.map((tip, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sunset-400" aria-hidden="true" />
            {tip}
          </li>
        ))}
      </ul>
    </section>
  );
}
