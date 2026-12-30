import { useMemo, useState } from 'react';
import { ChevronsUpDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/shared/utils/cn';
import { type CountryOption } from '@/modules/auth/types/signup';

type CountryComboboxProps = Readonly<{
  'aria-invalid'?: boolean;
  id: string;
  value: string;
  options: CountryOption[];
  placeholder?: string;
  onChange: (value: string) => void;
}>;

export function CountryCombobox({
  id,
  value,
  options,
  placeholder = 'Select an option',
  onChange,
  'aria-invalid': isInvalid,
}: CountryComboboxProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = useMemo(
    () => options.find((option) => option.value === value),
    [options, value],
  );

  const selectOption = (option: CountryOption) => {
    onChange(option.value);
    setIsOpen(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        render={
          <button
            className="flex h-11 w-full items-center justify-between rounded-md border border-input bg-card px-3 text-base transition-colors md:h-9 md:text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 has-aria-invalid:border-destructive has-aria-invalid:ring-3 has-aria-invalid:ring-destructive/20 dark:has-aria-invalid:border-destructive/50 dark:has-aria-invalid:ring-destructive/40"
            type="button"
          />
        }
      >
        <span
          aria-controls={`${id}-options`}
          aria-expanded={isOpen}
          aria-invalid={isInvalid}
          className="flex w-full items-center justify-between"
          id={id}
          role="combobox"
        >
          <span className={cn('truncate text-left', !selectedOption && 'text-muted-foreground')}>
            {selectedOption?.label ?? placeholder}
          </span>
          <ChevronsUpDown className="ml-2 size-4 shrink-0 text-muted-foreground" />
        </span>
      </PopoverTrigger>

      <PopoverContent align="start" className="w-(--anchor-width) p-0" sideOffset={6}>
        <Command>
          <CommandInput placeholder={placeholder} />
          <CommandList id={`${id}-options`}>
            <CommandEmpty>{t('auth.signup.noCountries')}</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  data-checked={option.value === value}
                  key={option.value}
                  onSelect={() => selectOption(option)}
                  value={`${option.label} ${option.value}`}
                >
                  {option.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
