import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';
import { cn } from '@/shared/utils/cn';

function Tabs({ className, ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn(
        'flex flex-col overflow-hidden rounded-lg border border-primary/20 bg-surface-base',
        className,
      )}
      {...props}
    />
  );
}

function TabsList({ className, ...props }: TabsPrimitive.List.Props) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn('flex border-b border-primary/20 bg-primary/5', className)}
      {...props}
    />
  );
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2 border-r border-primary/20 px-4 py-3 text-xs font-bold tracking-wider text-muted-foreground uppercase transition-colors outline-none last:border-r-0 hover:bg-accent/30 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-active:bg-surface-base data-active:text-primary data-active:not-focus-visible:shadow-[inset_0_-2px_0_0_var(--color-primary)] sm:justify-start sm:px-6 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:text-muted-foreground [&_svg:not([class*='size-'])]:size-3.5",
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn('bg-slate-50/60 p-4 outline-none sm:p-6 dark:bg-background/60', className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
