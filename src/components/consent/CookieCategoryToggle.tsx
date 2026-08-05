import { Switch } from "@/components/ui/switch";

interface Props {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  stateLabel: string;
  onChange?: (checked: boolean) => void;
}

const CookieCategoryToggle = ({ id, title, description, checked, disabled, stateLabel, onChange }: Props) => (
  <div className="flex items-start justify-between gap-4 rounded-lg border border-border p-4">
    <div className="min-w-0">
      <label htmlFor={id} className="block text-sm font-semibold text-foreground">
        {title}
      </label>
      <p id={`${id}-desc`} className="mt-1 text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
    <div className="flex shrink-0 flex-col items-end gap-1.5">
      <Switch
        id={id}
        checked={checked}
        disabled={disabled}
        aria-describedby={`${id}-desc`}
        onCheckedChange={(v) => onChange?.(v)}
      />
      <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{stateLabel}</span>
    </div>
  </div>
);

export default CookieCategoryToggle;