import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import {
  editStopFormSchema,
  type EditStopFormInput,
  type EditStopFormValues,
  STOP_CATEGORIES,
} from "../../schemas/tripSchema";
import type { EditableStop } from "../../types/trip";
import type { StopEditInput } from "../../hooks/useTripEditor";
import { Modal } from "../common/Modal";

interface EditStopModalProps {
  stop: EditableStop;
  onClose: () => void;
  onSave: (updates: StopEditInput) => void;
}

export function EditStopModal({ stop, onClose, onSave }: EditStopModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditStopFormInput, unknown, EditStopFormValues>({
    resolver: zodResolver(editStopFormSchema),
    defaultValues: {
      title: stop.title,
      time: stop.time,
      category: stop.category as (typeof STOP_CATEGORIES)[number],
      description: stop.description,
      durationMinutes: stop.durationMinutes,
      estimatedCost: stop.estimatedCost,
      notes: stop.notes,
      tips: stop.tips.join("\n"),
    },
  });

  const onSubmit = (values: EditStopFormValues) => {
    onSave({
      title: values.title,
      time: values.time,
      category: values.category,
      description: values.description ?? "",
      durationMinutes: values.durationMinutes,
      estimatedCost: values.estimatedCost,
      travelMinutesFromPrevious: stop.travelMinutesFromPrevious,
      tips: (values.tips ?? "")
        .split("\n")
        .map((tip) => tip.trim())
        .filter(Boolean),
      notes: values.notes ?? "",
    });
  };

  return (
    <Modal title="Edit stop" onClose={onClose}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <FormField label="Activity name" htmlFor="edit-title" error={errors.title?.message}>
          <input id="edit-title" className="form-input" {...register("title")} />
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="Time" htmlFor="edit-time" error={errors.time?.message}>
            <input id="edit-time" type="time" className="form-input" {...register("time")} />
          </FormField>
          <FormField label="Category" htmlFor="edit-category" error={errors.category?.message}>
            <select id="edit-category" className="form-input" {...register("category")}>
              {STOP_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <FormField label="Description" htmlFor="edit-description" error={errors.description?.message}>
          <textarea id="edit-description" rows={2} className="form-input resize-y" {...register("description")} />
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="Duration (minutes)" htmlFor="edit-duration" error={errors.durationMinutes?.message}>
            <input id="edit-duration" type="number" min={0} className="form-input" {...register("durationMinutes")} />
          </FormField>
          <FormField label="Estimated cost" htmlFor="edit-cost" error={errors.estimatedCost?.message}>
            <input id="edit-cost" type="number" min={0} className="form-input" {...register("estimatedCost")} />
          </FormField>
        </div>

        <FormField label="Tips (one per line)" htmlFor="edit-tips" error={errors.tips?.message}>
          <textarea id="edit-tips" rows={2} className="form-input resize-y" {...register("tips")} />
        </FormField>

        <FormField label="Your notes" htmlFor="edit-notes" error={errors.notes?.message}>
          <textarea id="edit-notes" rows={2} className="form-input resize-y" {...register("notes")} />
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
            <Save className="h-4 w-4" aria-hidden="true" />
            Save changes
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
