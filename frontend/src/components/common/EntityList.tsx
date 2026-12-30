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
  /** Secondary fact with its own column when there is room, such as the group or the members. */
  meta?: string;
  /** Navigation state for the page in `to`. */
  linkState?: unknown;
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

/**
 * When there is room, the rows share the columns of the list: each one is as wide as its longest
 * text. The space between them is padding of the cells, so that a missing column takes none.
 */
export function EntityList({ children }: EntityListProps) {
  return (
    <div className="@container -mx-2">
      <ul className="flex flex-col @3xl:grid @3xl:grid-cols-[auto_minmax(0,1fr)_repeat(4,auto)]">
        {children}
      </ul>
    </div>
  );
}

const ROW_CLASS_NAME =
  'grid w-full grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 rounded-lg px-2 py-3 text-left text-sm @3xl:col-span-full @3xl:min-h-16 @3xl:grid-cols-subgrid @3xl:gap-x-0';

const TRAILING_ROW_CLASS_NAME =
  'grid-cols-[2.25rem_minmax(0,1fr)_auto_2rem] @3xl:grid-cols-subgrid';

const CLICKABLE_ROW_CLASS_NAME =
  'cursor-pointer transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset';

/** Row for a project, a group or a person. When it opens something, the whole row can be clicked. */
export function EntityRow({
  completionPercentage,
  description,
  leading,
  linkState,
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
        className="row-span-2 self-start @3xl:col-start-1 @3xl:row-start-1 @3xl:self-center"
      >
        {leading ?? (
          <span className="grid size-9 place-items-center rounded-md bg-secondary text-[0.8125rem] font-semibold text-secondary-foreground">
            {title.trim().slice(0, 2)}
          </span>
        )}
      </span>
      <span
        className={cn(
          'truncate font-semibold @3xl:col-start-2 @3xl:row-start-1 @3xl:pl-3',
          !description && '@3xl:row-span-2',
        )}
      >
        {title}
      </span>
      <span className="justify-self-end @3xl:col-start-5 @3xl:row-span-2 @3xl:row-start-1 @3xl:pl-6">
        <RoleBadge label={roleLabel} />
      </span>
      {description && (
        <span className="col-span-2 col-start-2 truncate text-[0.8125rem] leading-4.5 text-muted-foreground @3xl:col-span-1 @3xl:col-start-2 @3xl:row-start-2 @3xl:pl-3">
          {description}
        </span>
      )}
      {meta && (
        <span className="col-span-2 col-start-2 truncate text-[0.8125rem] text-muted-foreground @3xl:col-span-1 @3xl:col-start-3 @3xl:row-span-2 @3xl:row-start-1 @3xl:max-w-54 @3xl:justify-self-end @3xl:pl-6 @3xl:text-sm">
          {meta}
        </span>
      )}
      {completion !== undefined && (
        <span className="col-span-2 col-start-2 mt-1 flex items-center gap-3 @3xl:col-span-1 @3xl:col-start-4 @3xl:row-span-2 @3xl:row-start-1 @3xl:mt-0 @3xl:w-48 @3xl:pl-6">
          <Progress aria-hidden className="flex-1" value={completion} />
          <span className="w-10 text-right text-[0.8125rem] tabular-nums">{completion} %</span>
        </span>
      )}
      {isClickable && (
        <ChevronRight
          aria-hidden
          className="hidden h-4 w-8 pl-4 text-muted-foreground @3xl:col-start-6 @3xl:row-span-2 @3xl:row-start-1 @3xl:block"
        />
      )}
      {trailing && (
        <span className="col-start-4 row-start-1 justify-self-end @3xl:col-start-6 @3xl:row-span-2 @3xl:pl-2">
          {trailing}
        </span>
      )}
    </>
  );

  function renderRow() {
    if (to) {
      return (
        <Link className={className} state={linkState} to={to}>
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

  return <li className="@3xl:col-span-full @3xl:grid @3xl:grid-cols-subgrid">{renderRow()}</li>;
}
