import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown, Loader2, Send, SlidersHorizontal, X } from "lucide-react";
import {
  tripFormSchema,
  type TripFormInput,
  type TripFormValues,
  BUDGET_LEVELS,
  TRAVEL_PACES,
} from "../../schemas/tripSchema";
import { InterestChips } from "./InterestChips";
import { ExamplePrompts } from "./ExamplePrompts";
import { getTodayDateString } from "../../utils/dateUtils";

interface TripFormProps {
  onSubmit: (values: TripFormValues) => void;
  isGenerating: boolean;
  onCancel?: () => void;
}

export function TripForm({ onSubmit, isGenerating, onCancel }: TripFormProps) {
  const [showDetails, setShowDetails] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors },
  } = useForm<TripFormInput, unknown, TripFormValues>({
    resolver: zodResolver(tripFormSchema),
    defaultValues: { description: "", interests: [] },
  });

  const interests = watch("interests") ?? [];

  const toggleInterest = (interest: string) => {
    const next = interests.includes(interest)
      ? interests.filter((item) => item !== interest)
      : [...interests, interest];
    setValue("interests", next, { shouldValidate: false });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="rounded-2xl border border-sand-200 bg-white p-4 shadow-sm sm:p-6"
      aria-label="Trip planning form"
    >
      <div>
        <label htmlFor="description" className="mb-1.5 block text-sm font-semibold text-slate-700">
          Describe your ideal trip
        </label>
        <textarea
          id="description"
          rows={4}
          placeholder="Plan a 5-day family trip to Jaipur with historical attractions, vegetarian food, relaxed evenings, and a moderate budget."
          className="w-full resize-y rounded-xl border border-sand-300 bg-sand-50 p-3 text-slate-800 placeholder:text-slate-400 focus-visible:border-brand-400"
          aria-invalid={errors.description ? "true" : "false"}
          aria-describedby={errors.description ? "description-error" : undefined}
          {...register("description")}
        />
        {errors.description && (
          <p id="description-error" role="alert" className="mt-1.5 text-sm text-red-600">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="mt-3">
        <ExamplePrompts onSelect={(prompt) => setValue("description", prompt, { shouldValidate: true })} />
      </div>

      <div className="mt-5">
        <button
          type="button"
          onClick={() => setShowDetails((v) => !v)}
          aria-expanded={showDetails}
          className="flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded"
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Add trip details (optional)
          <ChevronDown className={`h-4 w-4 transition-transform ${showDetails ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>

        {showDetails && (
          <div className="animate-slide-up mt-4 grid grid-cols-1 gap-4 rounded-xl bg-sand-50 p-4 sm:grid-cols-2">
            <Field label="Destination" htmlFor="destination">
              <input
                id="destination"
                type="text"
                placeholder="e.g. Jaipur"
                className="form-input"
                {...register("destination")}
              />
            </Field>

            <Field label="Number of days" htmlFor="numberOfDays">
              <input
                id="numberOfDays"
                type="number"
                min={1}
                max={30}
                placeholder="e.g. 5"
                className="form-input"
                {...register("numberOfDays")}
              />
            </Field>

            <Field label="Start date" htmlFor="startDate" error={errors.startDate?.message}>
              <input
                id="startDate"
                type="date"
                min={getTodayDateString()}
                className="form-input"
                aria-invalid={errors.startDate ? "true" : "false"}
                aria-describedby={errors.startDate ? "startDate-error" : undefined}
                {...register("startDate")}
              />
            </Field>

            <Field label="Number of travelers" htmlFor="numberOfTravelers">
              <input
                id="numberOfTravelers"
                type="number"
                min={1}
                max={20}
                placeholder="e.g. 2"
                className="form-input"
                {...register("numberOfTravelers")}
              />
            </Field>

            <Field label="Budget level" htmlFor="budgetLevel">
              <Controller
                control={control}
                name="budgetLevel"
                render={({ field }) => (
                  <select id="budgetLevel" className="form-input" {...field} value={field.value ?? ""}>
                    <option value="">No preference</option>
                    {BUDGET_LEVELS.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                )}
              />
            </Field>

            <Field label="Travel pace" htmlFor="travelPace">
              <Controller
                control={control}
                name="travelPace"
                render={({ field }) => (
                  <select id="travelPace" className="form-input" {...field} value={field.value ?? ""}>
                    <option value="">No preference</option>
                    {TRAVEL_PACES.map((pace) => (
                      <option key={pace} value={pace}>
                        {pace}
                      </option>
                    ))}
                  </select>
                )}
              />
            </Field>

            <div className="sm:col-span-2">
              <span className="mb-1.5 block text-sm font-medium text-slate-600">Interests</span>
              <InterestChips selected={interests} onToggle={toggleInterest} />
            </div>

            <div className="sm:col-span-2">
              <Field label="Additional preferences" htmlFor="additionalPreferences">
                <textarea
                  id="additionalPreferences"
                  rows={2}
                  placeholder="Anything else we should know? e.g. traveling with elderly parents, avoid long walks"
                  className="form-input resize-y"
                  {...register("additionalPreferences")}
                />
              </Field>
            </div>
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center gap-3">
        <button
          type="submit"
          disabled={isGenerating}
          className="flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Creating your itinerary&hellip;
            </>
          ) : (
            <>
              <Send className="h-4 w-4" aria-hidden="true" />
              Generate itinerary
            </>
          )}
        </button>

        {isGenerating && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center gap-1.5 rounded-xl border border-sand-300 px-4 py-3 text-sm font-medium text-slate-600 transition hover:border-red-300 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-slate-600">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${htmlFor}-error`} role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
