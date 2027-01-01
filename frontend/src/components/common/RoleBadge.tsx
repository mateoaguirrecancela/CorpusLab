import { Badge } from '@/components/ui/badge';

type RoleBadgeProps = Readonly<{
  label: string;
}>;

export function RoleBadge({ label }: RoleBadgeProps) {
  return <Badge variant="neutral">{label}</Badge>;
}
