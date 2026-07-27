import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { EditableStop } from "../../types/trip";
import { StopCard } from "./StopCard";

interface SortableStopProps {
  stop: EditableStop;
  destination: string;
  currency: string;
  expanded: boolean;
  onToggleExpand: () => void;
  onEdit: () => void;
  onRemove: () => void;
  onToggleCompleted: () => void;
}

export function SortableStop(props: SortableStopProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: props.stop.id,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <StopCard
      {...props}
      ref={setNodeRef}
      style={style}
      dragHandleAttributes={attributes}
      dragHandleListeners={listeners}
      isDragging={isDragging}
    />
  );
}
