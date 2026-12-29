import { Badge } from '@/components/ui/badge';

export type RoleBadgeRole = 'ANNOTATOR' | 'PARTICIPANT' | 'ADMIN' | 'CREATOR' | 'OWNER';

const ROLE_VARIANTS = {
  ADMIN: 'secondary',
  ANNOTATOR: 'outline',
  CREATOR: 'default',
  OWNER: 'default',
  PARTICIPANT: 'outline',
} as const;

type RoleBadgeProps = Readonly<{
  label: string;
  role: RoleBadgeRole;
}>;

export function RoleBadge({ label, role }: RoleBadgeProps) {
  return <Badge variant={ROLE_VARIANTS[role]}>{label}</Badge>;
}
