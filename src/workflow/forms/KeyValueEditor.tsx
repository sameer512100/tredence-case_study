import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { KeyValue } from "../types";

interface Props {
  value: KeyValue[];
  onChange: (next: KeyValue[]) => void;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
}

export function KeyValueEditor({
  value,
  onChange,
  keyPlaceholder = "key",
  valuePlaceholder = "value",
}: Props) {
  const update = (i: number, patch: Partial<KeyValue>) =>
    onChange(value.map((kv, idx) => (idx === i ? { ...kv, ...patch } : kv)));
  const remove = (i: number) => onChange(value.filter((_, idx) => idx !== i));
  const add = () => onChange([...value, { key: "", value: "" }]);

  return (
    <div className="flex flex-col gap-2">
      {value.length === 0 && (
        <div className="rounded-md border border-dashed border-border px-3 py-2 text-xs text-muted-foreground">
          No entries yet
        </div>
      )}
      {value.map((kv, i) => (
        <div key={i} className="flex items-center gap-2">
          <Input
            value={kv.key}
            placeholder={keyPlaceholder}
            onChange={(e) => update(i, { key: e.target.value })}
            className="h-8 flex-1"
          />
          <Input
            value={kv.value}
            placeholder={valuePlaceholder}
            onChange={(e) => update(i, { value: e.target.value })}
            className="h-8 flex-1"
          />
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="h-8 w-8 shrink-0"
            onClick={() => remove(i)}
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={add} className="w-fit">
        <Plus className="mr-1 h-3.5 w-3.5" /> Add field
      </Button>
    </div>
  );
}