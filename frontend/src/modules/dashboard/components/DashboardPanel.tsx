import { type ReactNode } from 'react';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type DashboardPanelProps = Readonly<{
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  title: string;
}>;

export function DashboardPanel({ action, children, className, title }: DashboardPanelProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>
          <h2>{title}</h2>
        </CardTitle>
        {action ? <CardAction>{action}</CardAction> : null}
      </CardHeader>

      <CardContent>{children}</CardContent>
    </Card>
  );
}
