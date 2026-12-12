import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

export interface FilterModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** Scrollable filter controls */
  children: ReactNode;
  onApply?: () => void;
  onReset?: () => void;
  applyLabel?: string;
  cancelLabel?: string;
  resetLabel?: string;
  contentClassName?: string;
}

/**
 * Reusable Dialog shell for list filters (multi-select, radios, etc.).
 * Parent owns filter state; use `onApply` to persist/query and close.
 */
export function FilterModal({
  open,
  onOpenChange,
  title,
  description,
  children,
  onApply,
  onReset,
  applyLabel = 'Apply filters',
  cancelLabel = 'Cancel',
  resetLabel = 'Reset',
  contentClassName,
}: FilterModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          'flex max-h-[min(90vh,640px)] max-w-lg flex-col gap-0 overflow-hidden p-0 sm:max-w-lg',
          contentClassName,
        )}
        showCloseButton
      >
        <DialogHeader className="border-b border-border/60 px-4 py-4">
          <DialogTitle>{title}</DialogTitle>
          {description ? (
            <DialogDescription>{description}</DialogDescription>
          ) : null}
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">{children}</div>
        <DialogFooter className="flex-row flex-wrap justify-end gap-2 border-t border-border/60 bg-muted/30 px-4 py-3 sm:gap-2">
          {onReset ? (
            <Button type="button" variant="ghost" onClick={onReset}>
              {resetLabel}
            </Button>
          ) : null}
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {cancelLabel}
          </Button>
          {onApply ? (
            <Button
              type="button"
              onClick={() => {
                onApply();
                onOpenChange(false);
              }}
            >
              {applyLabel}
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
