import { type ReactNode } from 'react';
import { FileText } from 'lucide-react';

type FileRowProps = Readonly<{
  children: ReactNode;
  details: string;
  name: string;
}>;

/** File name and details, with its actions as children. */
export function FileRow({ children, details, name }: FileRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
      <div className="flex min-w-0 items-center gap-3">
        <FileText className="size-5 shrink-0 text-destructive" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{name}</p>
          <p className="text-xs text-muted-foreground">{details}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">{children}</div>
    </div>
  );
}
