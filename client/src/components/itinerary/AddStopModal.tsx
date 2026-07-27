import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import {
  addStopFormSchema,
  type AddStopFormInput,
  type AddStopFormValues,
  STOP_CATEGORIES,
} from "../../schemas/tripSchema";
import type { NewStopInput } from "../../hooks/useTripEditor";
import { Modal } from "../common/Modal";

interface AddStopModalProps {
  onClose: () => void;
  onAdd: (stop: NewStopInput) => void;
}

export function AddStopModal({ onClose, onAdd }: AddStopModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddStopFormInput, unknown, AddStopFormValues>({
    resolver: zodResolver(addStopFormSchema),
    defaultValues: { category: "Activity", durationMinutes: 60, estimatedCost: 0 },
  });

  const onSubmit = (values: AddStopFormValues) => {
    onAdd({
      title: values.title,
      time: values.time,
      category: values.category,
      description: values.description ?? "",
      durationMinutes: values.durationMinutes,
      estimatedCost: values.estimatedCost,
      travelMinutesFromPrevious: 0,
      tips: [],
      notes: values.notes ?? "",
    });
  };

  return (
    <Modal title="Add a custom stop" onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormField label="Activity or place name" htmlFor="add-title" error={errors.title?.message}>
          <input id="add-title" className="form-input" {...register("title")} />
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="Time" htmlFor="add-time" error={errors.time?.message}>
            <input id="add-time" type="time" className="form-input" {...register("time")} />
          </FormField>
          <FormField label="Category" htmlFor="add-category" error={errors.category?.message}>
            <select id="add-category" className="form-input" {...register("category")}>
              {STOP_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField label="Description" htmlFor="add-description" error={errors.description?.message}>
          <textarea id="add-description" rows={2} className="form-input resize-y" {...register("description")} />
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="Duration (minutes)" htmlFor="add-duration" error={errors.durationMinutes?.message}>
            <input id="add-duration" type="number" min={0} className="form-input" {...register("durationMinutes")} />
          </FormField>
          <FormField label="Estimated cost" htmlFor="add-cost" error={errors.estimatedCost?.message}>
            <input id="add-cost" type="number" min={0} className="form-input" {...register("estimatedCost")} />
          </FormField>
        </div>

        <FormField label="Personal notes" htmlFor="add-notes" error={errors.notes?.message}>
          <textarea id="add-notes" rows={2} className="form-input resize-y" {...register("notes")} />
        </FormField>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-sand-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-sand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-xl bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add stop
          </button>
        </div>
      </form>
    </Modal>
  );
}

function FormField({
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
        <p role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
