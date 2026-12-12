import { Check, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  DARK_PRESETS,
  LIGHT_PRESETS,
  useThemeAccent,
  type ThemePreset,
} from "@/hooks/use-theme-accent";
import { cn } from "@/lib/utils";

function PresetItem({
  item,
  active,
  onSelect,
}: {
  item: ThemePreset;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <DropdownMenuItem onSelect={onSelect} className="gap-2.5">
      <span
        aria-hidden
        style={{ backgroundColor: item.swatchSurface }}
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-md border",
          item.mode === "light" ? "border-zinc-300" : "border-white/10",
        )}
      >
        <span
          style={{ backgroundColor: item.swatchAccent }}
          className="size-2 rounded-full"
        />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-medium leading-tight">{item.label}</span>
        <span className="truncate text-xs text-muted-foreground">
          {item.hint}
        </span>
      </span>
      <Check
        className={cn(
          "size-4 text-primary",
          active ? "opacity-100" : "opacity-0",
        )}
      />
    </DropdownMenuItem>
  );
}

export function ThemeAccentPicker() {
  const { preset, setPreset } = useThemeAccent();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label="Theme"
          title="Theme"
        >
          <Palette className="size-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-60">
        <DropdownMenuLabel>Dark mode themes</DropdownMenuLabel>
        {DARK_PRESETS.map((item) => (
          <PresetItem
            key={item.id}
            item={item}
            active={preset.id === item.id}
            onSelect={() => setPreset(item)}
          />
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Light mode themes</DropdownMenuLabel>
        {LIGHT_PRESETS.map((item) => (
          <PresetItem
            key={item.id}
            item={item}
            active={preset.id === item.id}
            onSelect={() => setPreset(item)}
          />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
