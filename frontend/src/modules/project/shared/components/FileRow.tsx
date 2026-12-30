import { type ReactNode } from 'react';
import { File } from 'lucide-react';
import { Button } from '@/components/ui/button';

type FileRowProps = Readonly<{
  children: ReactNode;
  details: string;
  name: string;
}>;

type FileActionProps = Readonly<{
  icon: ReactNode;
  label: string;
  onClick: () => void;
}>;

/** File name and details, with its actions as children. */
export function FileRow({ children, details, name }: FileRowProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
          <File aria-hidden className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium" title={name}>
            {name}
          </p>
          <p className="text-xs text-muted-foreground">{details}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center">{children}</div>
    </div>
  );
}

export function FileAction({ icon, label, onClick }: FileActionProps) {
  return (
    <Button
      aria-label={label}
      onClick={onClick}
      size="icon"
      title={label}
      type="button"
      variant="ghost"
    >
      {icon}
    </Button>
  );
}
