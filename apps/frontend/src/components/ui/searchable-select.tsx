import * as React from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

export type SearchableSelectOption = {
  value: string;
  label: string;
  searchValue?: string;
  [key: string]: unknown;
};

export type SearchableSelectProps = {
  ariaLabel?: string;
  options: SearchableSelectOption[];
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  renderItem?: (option: SearchableSelectOption) => React.ReactNode;
  renderValue?: (option: SearchableSelectOption) => React.ReactNode;
  popoverClassName?: string;
  /** When false, pass pre-filtered options and control search via searchQuery. */
  shouldFilter?: boolean;
  searchQuery?: string;
  onSearchQueryChange?: (query: string) => void;
};

export function SearchableSelect({
  ariaLabel,
  options,
  value,
  onValueChange,
  placeholder = 'Select...',
  emptyText = 'No results found.',
  disabled = false,
  className,
  triggerClassName,
  renderItem,
  renderValue,
  popoverClassName,
  shouldFilter = true,
  searchQuery: controlledSearchQuery,
  onSearchQueryChange,
}: SearchableSelectProps) {
  const [open, setOpen] = React.useState(false);
  const [internalSearchQuery, setInternalSearchQuery] = React.useState('');
  const searchQuery = controlledSearchQuery ?? internalSearchQuery;
  const setSearchQuery = onSearchQueryChange ?? setInternalSearchQuery;
  const selected = options.find((o) => o.value === value);

  React.useEffect(() => {
    if (!open) {
      setSearchQuery('');
    }
  }, [open, setSearchQuery]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-label={ariaLabel}
          aria-expanded={open}
          disabled={disabled}
          className={cn('w-full justify-between', className, triggerClassName)}
        >
          <span className="truncate">
            {selected ? (renderValue ? renderValue(selected) : selected.label) : placeholder}
          </span>
          <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={cn('w-[var(--radix-popover-trigger-width)] p-0', popoverClassName)}
      >
        <Command shouldFilter={shouldFilter}>
          <CommandInput
            placeholder="Search..."
            className="h-9"
            value={shouldFilter ? undefined : searchQuery}
            onValueChange={shouldFilter ? undefined : setSearchQuery}
          />
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={shouldFilter ? (option.searchValue ?? option.label) : option.value}
                  onSelect={() => {
                    onValueChange(option.value);
                    setOpen(false);
                  }}
                  className="flex items-start gap-2 py-1.5"
                >
                  <Check
                    className={cn(
                      'mt-0.5 size-4 shrink-0',
                      value === option.value ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                  <div className="min-w-0 flex-1">
                    {renderItem ? renderItem(option) : option.label}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
