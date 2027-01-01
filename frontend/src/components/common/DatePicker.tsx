import { useState } from 'react';
import { CalendarIcon } from 'lucide-react';
import { type Locale } from 'react-day-picker';
import { enUS, es, gl } from 'react-day-picker/locale';
import { useTranslation } from 'react-i18next';
import { getResolvedLanguage } from '@/app/config/i18n';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

const CALENDAR_LOCALES: Record<string, Locale> = { es, gl };

type DatePickerProps = Readonly<{
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  id: string;
  maxDate?: Date;
  /** ISO date (yyyy-mm-dd), or empty when there is none. */
  value: string;
  onValueChange: (value: string) => void;
}>;

function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function DatePicker({
  id,
  maxDate,
  onValueChange,
  value,
  'aria-describedby': describedBy,
  'aria-invalid': isInvalid,
}: DatePickerProps) {
  const { i18n, t } = useTranslation();
  const language = getResolvedLanguage(i18n);
  const [isOpen, setIsOpen] = useState(false);
  // The time makes it local: a bare ISO date is UTC and could show the previous day.
  const date = value ? new Date(`${value}T00:00`) : undefined;

  return (
    <Popover onOpenChange={setIsOpen} open={isOpen}>
      <PopoverTrigger
        render={
          <Button
            aria-describedby={describedBy}
            aria-invalid={isInvalid}
            className="h-11 justify-between rounded-md border-input bg-card px-3 text-base font-normal shadow-none! active:not-aria-[haspopup]:scale-100 md:h-9 md:text-sm dark:bg-card data-[empty=true]:text-muted-foreground"
            data-empty={!date}
            id={id}
            type="button"
            variant="outline"
          />
        }
      >
        <span className="min-w-0 truncate">
          {date ? date.toLocaleDateString(language) : t('common.actions.selectDate')}
        </span>
        <CalendarIcon aria-hidden className="text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          captionLayout="dropdown"
          defaultMonth={date ?? maxDate}
          disabled={maxDate && { after: maxDate }}
          endMonth={maxDate}
          locale={CALENDAR_LOCALES[language] ?? enUS}
          mode="single"
          onSelect={(nextDate) => {
            onValueChange(toIsoDate(nextDate));
            setIsOpen(false);
          }}
          required
          selected={date}
        />
      </PopoverContent>
    </Popover>
  );
}
