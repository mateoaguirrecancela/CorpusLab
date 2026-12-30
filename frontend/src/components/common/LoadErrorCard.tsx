import { EmptyState } from '@/components/common/EmptyState';
import { Card, CardContent } from '@/components/ui/card';

type LoadErrorCardProps = Readonly<{
  message: string;
}>;

/** Card in place of a page or section that could not be loaded. */
export function LoadErrorCard({ message }: LoadErrorCardProps) {
  return (
    <Card>
      <CardContent>
        <EmptyState status="error">{message}</EmptyState>
      </CardContent>
    </Card>
  );
}
