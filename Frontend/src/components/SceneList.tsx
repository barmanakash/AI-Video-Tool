import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { estimateSceneSeconds } from "../lib/duration";
import { TEMPLATE_META } from "../lib/templates";
import { sceneHeadline } from "../lib/storyboard";
import type { Scene } from "../types/storyboard";

interface ItemProps {
  scene: Scene;
  index: number;
  selected: boolean;
  onSelect: () => void;
}

function SortableItem({ scene, index, selected, onSelect }: ItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: scene.id,
  });
  const style = { transform: CSS.Transform.toString(transform), transition };
  const headline = sceneHeadline(scene) || scene.narration;

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`flex items-stretch rounded-lg border transition ${
        selected ? "border-violet-500 bg-violet-500/10" : "border-zinc-800 bg-zinc-900/60 hover:border-zinc-700"
      } ${isDragging ? "z-10 opacity-80 shadow-xl" : ""}`}
    >
      <button
        type="button"
        aria-label={`Drag scene ${index + 1} to reorder`}
        className="flex cursor-grab touch-none items-center px-2 text-zinc-500 hover:text-zinc-300"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <button type="button" onClick={onSelect} className="min-w-0 flex-1 py-2.5 pr-3 text-left">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-zinc-200">
            {index + 1}. {TEMPLATE_META[scene.template].label}
          </span>
          <span className="text-zinc-500">~{estimateSceneSeconds(scene.narration, scene.speed).toFixed(0)}s</span>
        </div>
        <p className="mt-1 truncate text-xs text-zinc-400">{headline || "(empty)"}</p>
      </button>
    </li>
  );
}

interface Props {
  scenes: Scene[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onReorder: (scenes: Scene[]) => void;
}

export function SceneList({ scenes, selectedId, onSelect, onReorder }: Props) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const from = scenes.findIndex((s) => s.id === active.id);
    const to = scenes.findIndex((s) => s.id === over.id);
    if (from >= 0 && to >= 0) onReorder(arrayMove(scenes, from, to));
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={scenes.map((s) => s.id)} strategy={verticalListSortingStrategy}>
        <ul className="space-y-2">
          {scenes.map((scene, i) => (
            <SortableItem
              key={scene.id}
              scene={scene}
              index={i}
              selected={scene.id === selectedId}
              onSelect={() => onSelect(scene.id)}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
