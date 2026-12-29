import { type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { RoleBadge } from '@/components/common/RoleBadge';
import { cn } from '@/shared/utils/cn';
import { Progress } from '@/components/ui/progress';

type EntityListProps = Readonly<{ children: ReactNode }>;

type EntityRowProps = Readonly<{
  completionPercentage?: number;
  description?: string | null;
  /** Shown before the title. By default, the first letters of the title. */
  leading?: ReactNode;
  /** Secondary fact with its own column on desktop, such as the group or the members. */
  meta?: string;
  onOpen?: () => void;
  roleLabel: string;
  title: string;
  /** Page that the row opens, instead of `onOpen`. Without either of them it is plain text. */
  to?: string;
  /** Actions of the row. Use null to keep their space in the rows that have none. */
  trailing?: ReactNode;
}>;

function normalizeCompletionPercentage(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.min(100, Math.max(0, Math.round(value)));
}

export function EntityList({ children }: EntityListProps) {
  return <ul className="-mx-2 flex flex-col">{children}</ul>;
}

const ROW_CLASS_NAME =
  'grid w-full grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-3.5 gap-y-0.5 rounded-lg px-2 py-3 text-left text-sm md:grid-cols-[2.25rem_minmax(0,1fr)_auto_auto_7rem_1rem]';

const TRAILING_ROW_CLASS_NAME =
  'grid-cols-[2.25rem_minmax(0,1fr)_auto_2rem] md:grid-cols-[2.25rem_minmax(0,1fr)_auto_auto_7rem_2rem]';

const CLICKABLE_ROW_CLASS_NAME =
  'cursor-pointer transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset';

/** Row for a project, a group or a person. When it opens something, the whole row can be clicked. */
export function EntityRow({
  completionPercentage,
  description,
  leading,
  meta,
  onOpen,
  roleLabel,
  title,
  to,
  trailing,
}: EntityRowProps) {
  const completion =
    typeof completionPercentage === 'number'
      ? normalizeCompletionPercentage(completionPercentage)
      : undefined;
  const isClickable = Boolean(to ?? onOpen);
  const className = cn(
    ROW_CLASS_NAME,
    trailing !== undefined && TRAILING_ROW_CLASS_NAME,
    isClickable && CLICKABLE_ROW_CLASS_NAME,
  );

  const content = (
    <>
      <span
        aria-hidden
        className="row-span-2 self-start md:col-start-1 md:row-start-1 md:self-center"
      >
        {leading ?? (
          <span className="grid size-9 place-items-center rounded-md bg-secondary text-[0.8125rem] font-semibold text-secondary-foreground">
            {title.trim().slice(0, 2)}
          </span>
        )}
      </span>
      <span
        className={cn(
          'truncate font-semibold md:col-start-2 md:row-start-1',
          !description && 'md:row-span-2',
        )}
      >
        {title}
      </span>
      <span className="justify-self-end md:col-start-5 md:row-span-2 md:row-start-1">
        <RoleBadge label={roleLabel} />
      </span>
      {description && (
        <span className="col-span-2 col-start-2 truncate text-[0.8125rem] text-muted-foreground md:col-span-1 md:col-start-2 md:row-start-2">
          {description}
        </span>
      )}
      {meta && (
        <span className="col-span-2 col-start-2 truncate text-[0.8125rem] text-muted-foreground md:col-span-1 md:col-start-3 md:row-span-2 md:row-start-1 md:w-40 md:text-sm">
          {meta}
        </span>
      )}
      {completion !== undefined && (
        <span className="col-span-2 col-start-2 mt-1 flex items-center gap-3 md:col-span-1 md:col-start-4 md:row-span-2 md:row-start-1 md:mt-0 md:w-42">
          <Progress aria-hidden className="flex-1" value={completion} />
          <span className="w-10 text-right text-[0.8125rem] tabular-nums md:text-left">
            {completion} %
          </span>
        </span>
      )}
      {isClickable && (
        <ChevronRight
          aria-hidden
          className="hidden size-4 text-muted-foreground md:col-start-6 md:row-span-2 md:row-start-1 md:block"
        />
      )}
      {trailing && (
        <span className="col-start-4 row-start-1 justify-self-end md:col-start-6 md:row-span-2">
          {trailing}
        </span>
      )}
    </>
  );

  function renderRow() {
    if (to) {
      return (
        <Link className={className} to={to}>
          {content}
        </Link>
      );
    }

    if (onOpen) {
      return (
        <button className={className} onClick={onOpen} type="button">
          {content}
        </button>
      );
    }

    return <div className={className}>{content}</div>;
  }

  return <li>{renderRow()}</li>;
}
