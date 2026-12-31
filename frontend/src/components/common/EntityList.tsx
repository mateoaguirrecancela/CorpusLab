import { type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import { NameTile } from '@/components/common/NameTile';
import { RoleBadge } from '@/components/common/RoleBadge';
import { cn } from '@/shared/utils/cn';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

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
  roleLabel: string;
  title: string;
  /** Page that the row opens. Without it, the row is plain text. */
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
 * At the edges of a card, it takes back part of the padding so that the highlighted row is
 * equally far from every side.
 */
export function EntityList({ children }: EntityListProps) {
  return (
    <div className="@container -mx-2 first:-mt-2 last:-mb-2">
      <ul className="flex flex-col @3xl:grid @3xl:grid-cols-[auto_minmax(0,1fr)_repeat(4,auto)]">
        {children}
      </ul>
    </div>
  );
}

const ITEM_CLASS_NAME = '@3xl:col-span-full @3xl:grid @3xl:grid-cols-subgrid';

const ROW_CLASS_NAME =
  'grid w-full grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 rounded-lg px-2 py-3 text-left text-sm @3xl:col-span-full @3xl:min-h-16 @3xl:grid-cols-subgrid @3xl:gap-x-0';

const TRAILING_ROW_CLASS_NAME =
  'grid-cols-[2.25rem_minmax(0,1fr)_auto_2rem] @3xl:grid-cols-subgrid';

const CLICKABLE_ROW_CLASS_NAME =
  'transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset';

/** Row for a project, a group or a person. When it opens something, the whole row can be clicked. */
export function EntityRow({
  completionPercentage,
  description,
  leading,
  linkState,
  meta,
  roleLabel,
  title,
  to,
  trailing,
}: EntityRowProps) {
  const completion =
    typeof completionPercentage === 'number'
      ? normalizeCompletionPercentage(completionPercentage)
      : undefined;
  const className = cn(
    ROW_CLASS_NAME,
    trailing !== undefined && TRAILING_ROW_CLASS_NAME,
    to && CLICKABLE_ROW_CLASS_NAME,
  );

  const content = (
    <>
      <span
        aria-hidden
        className="row-span-2 self-start @3xl:col-start-1 @3xl:row-start-1 @3xl:self-center"
      >
        {leading ?? <NameTile name={title} />}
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
        <span className="col-span-2 col-start-2 truncate text-xs text-muted-foreground @3xl:col-span-1 @3xl:col-start-2 @3xl:row-start-2 @3xl:pl-3">
          {description}
        </span>
      )}
      {meta && (
        <span className="col-span-2 col-start-2 truncate text-xs text-muted-foreground @3xl:col-span-1 @3xl:col-start-3 @3xl:row-span-2 @3xl:row-start-1 @3xl:max-w-56 @3xl:justify-self-end @3xl:pl-6 @3xl:text-sm">
          {meta}
        </span>
      )}
      {completion !== undefined && (
        <span className="col-span-2 col-start-2 mt-1 flex items-center gap-3 @3xl:col-span-1 @3xl:col-start-4 @3xl:row-span-2 @3xl:row-start-1 @3xl:mt-0 @3xl:w-48 @3xl:pl-6">
          <Progress aria-hidden className="flex-1" value={completion} />
          <span className="w-10 text-right text-xs tabular-nums">{completion} %</span>
        </span>
      )}
      {to && (
        <ChevronRight
          aria-hidden
          className="hidden h-4 w-10 pl-6 text-muted-foreground @3xl:col-start-6 @3xl:row-span-2 @3xl:row-start-1 @3xl:block"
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

    return <div className={className}>{content}</div>;
  }

  return <li className={ITEM_CLASS_NAME}>{renderRow()}</li>;
}

type EntityListSkeletonProps = Readonly<{
  hasMeta?: boolean;
  hasProgress?: boolean;
}>;

const SKELETON_ROWS = ['first', 'second', 'third', 'fourth'];

/** Rows in the same columns as the real ones, while the list loads. */
export function EntityListSkeleton({
  hasMeta = false,
  hasProgress = false,
}: EntityListSkeletonProps) {
  return (
    <EntityList>
      {SKELETON_ROWS.map((row) => (
        <li className={ITEM_CLASS_NAME} key={row}>
          <div className={ROW_CLASS_NAME}>
            <Skeleton className="row-span-2 size-9 self-start @3xl:col-start-1 @3xl:row-start-1 @3xl:self-center" />
            <span className="@3xl:col-start-2 @3xl:row-start-1 @3xl:pl-3">
              <Skeleton className="my-0.5 h-4 w-1/2 max-w-44" />
            </span>
            <span className="justify-self-end @3xl:col-start-5 @3xl:row-span-2 @3xl:row-start-1 @3xl:pl-6">
              <Skeleton className="h-5.5 w-20 rounded-full" />
            </span>
            <span className="col-span-2 col-start-2 @3xl:col-span-1 @3xl:col-start-2 @3xl:row-start-2 @3xl:pl-3">
              <Skeleton className="my-0.5 h-3 w-3/4 max-w-72" />
            </span>
            {hasMeta && (
              <span className="col-span-2 col-start-2 @3xl:col-span-1 @3xl:col-start-3 @3xl:row-span-2 @3xl:row-start-1 @3xl:pl-6">
                <Skeleton className="my-0.5 h-3 w-28" />
              </span>
            )}
            {hasProgress && (
              <span className="col-span-2 col-start-2 mt-1 flex h-4 items-center @3xl:col-span-1 @3xl:col-start-4 @3xl:row-span-2 @3xl:row-start-1 @3xl:mt-0 @3xl:w-48 @3xl:pl-6">
                <Skeleton className="h-1.5 flex-1 rounded-full" />
              </span>
            )}
          </div>
        </li>
      ))}
    </EntityList>
  );
}
