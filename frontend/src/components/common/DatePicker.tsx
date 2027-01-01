import { useState } from 'react';
import { CalendarIcon } from 'lucide-react';
import { type Locale } from 'react-day-picker';
import { enUS, es, gl } from 'react-day-picker/locale';
import { useTranslation } from 'react-i18next';
import { getResolvedLanguage } from '@/app/config/i18n';
import { Calendar } from '@/components/ui/calendar';
import { FIELD_BOX, FIELD_HEIGHT } from '@/components/ui/fieldStyles';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/shared/utils/cn';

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
          <button
            aria-describedby={describedBy}
            aria-invalid={isInvalid}
            className={cn(
              FIELD_BOX,
              FIELD_HEIGHT,
              'flex items-center justify-between gap-1.5 data-[empty=true]:text-muted-foreground',
            )}
            data-empty={!date}
            id={id}
            type="button"
          />
        }
      >
        <span className="min-w-0 truncate">
          {date ? date.toLocaleDateString(language) : t('common.actions.selectDate')}
        </span>
        <CalendarIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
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
