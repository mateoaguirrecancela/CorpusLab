import { type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { RoleBadge } from '@/components/common/RoleBadge';
import { Progress } from '@/components/ui/progress';

type EntityListProps = Readonly<{ children: ReactNode }>;

type EntityRowProps = Readonly<{
  completionPercentage?: number;
  description?: string | null;
  /** Secondary fact with its own column on desktop, such as the group or the members. */
  meta?: string;
  onOpen: () => void;
  roleLabel: string;
  title: string;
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

/** Row that opens a project or a group. The whole row can be clicked. */
export function EntityRow({
  completionPercentage,
  description,
  meta,
  onOpen,
  roleLabel,
  title,
}: EntityRowProps) {
  const completion =
    typeof completionPercentage === 'number'
      ? normalizeCompletionPercentage(completionPercentage)
      : undefined;

  return (
    <li>
      <button
        className="grid w-full cursor-pointer grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-3.5 gap-y-0.5 rounded-lg px-2 py-3 text-left text-sm transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset md:grid-cols-[2.25rem_minmax(0,1fr)_auto_auto_6.75rem_1rem]"
        onClick={onOpen}
        type="button"
      >
        <span
          aria-hidden
          className="row-span-2 grid size-9 place-items-center self-start rounded-md md:col-start-1 md:row-start-1 bg-secondary text-[0.8125rem] font-semibold text-secondary-foreground md:self-center"
        >
          {title.trim().slice(0, 2)}
        </span>
        <span
          className={
            description
              ? 'truncate font-semibold md:col-start-2 md:row-start-1'
              : 'truncate font-semibold md:col-start-2 md:row-span-2 md:row-start-1'
          }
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
        <ChevronRight
          aria-hidden
          className="hidden size-4 text-muted-foreground md:col-start-6 md:row-span-2 md:row-start-1 md:block"
        />
      </button>
    </li>
  );
}
