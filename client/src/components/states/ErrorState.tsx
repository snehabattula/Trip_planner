import { AlertTriangle, Pencil, RotateCcw, RefreshCw } from "lucide-react";

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
  onEditRequest: () => void;
  onStartOver: () => void;
}

export function ErrorState({ message, onRetry, onEditRequest, onStartOver }: ErrorStateProps) {
  return (
    <div className="animate-fade-in rounded-2xl border border-red-200 bg-red-50 p-6 text-center" role="alert">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 className="mt-3 text-lg font-semibold text-red-800">We couldn&apos;t create your itinerary</h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-red-700">{message}</p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={onRetry}
          className="flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Retry
        </button>
        <button
          type="button"
          onClick={onEditRequest}
          className="flex items-center gap-1.5 rounded-xl border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
          Edit request
        </button>
        <button
          type="button"
          onClick={onStartOver}
          className="flex items-center gap-1.5 rounded-xl border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Start over
        </button>
      </div>
    </div>
  );
}
