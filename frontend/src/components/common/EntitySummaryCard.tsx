import { ArrowRight, FolderKanban, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { type RoleBadgeRole, RoleBadge } from '@/components/common/RoleBadge';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

type EntityFooterMeta = Readonly<{
  kind: 'research-group' | 'members';
  text: string;
}>;

type EntitySummaryCardProps = Readonly<{
  actionLabel: string;
  description?: string | null;
  footerMeta?: EntityFooterMeta;
  onAction: () => void;
  completionPercentage?: number;
  roleLabel?: string;
  role?: RoleBadgeRole;
  title: string;
}>;

function normalizeCompletionPercentage(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.min(100, Math.max(0, Math.round(value)));
}

function completionBadgeVariant(completionPercentage: number): 'success' | 'warning' | 'info' {
  if (completionPercentage >= 100) {
    return 'success';
  }

  return completionPercentage >= 50 ? 'warning' : 'info';
}

export function EntitySummaryCard({
  actionLabel,
  completionPercentage,
  description,
  footerMeta,
  onAction,
  roleLabel,
  role,
  title,
}: EntitySummaryCardProps) {
  const { t } = useTranslation();
  const hasDescription = typeof description === 'string' && description.trim().length > 0;

  const normalizedCompletion =
    typeof completionPercentage === 'number'
      ? normalizeCompletionPercentage(completionPercentage)
      : undefined;

  return (
    <Card className="h-full">
      <CardHeader>
        {(roleLabel || normalizedCompletion !== undefined) && (
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {roleLabel && <RoleBadge label={roleLabel} role={role ?? 'PARTICIPANT'} />}
            {normalizedCompletion !== undefined && (
              <Badge className="ml-auto" variant={completionBadgeVariant(normalizedCompletion)}>
                {normalizedCompletion} %
              </Badge>
            )}
          </div>
        )}

        <CardTitle>
          <h3>{title}</h3>
        </CardTitle>
        <CardDescription className="line-clamp-2">
          {hasDescription ? description : t('project.list.noDescription')}
        </CardDescription>
      </CardHeader>

      <CardFooter className="mt-auto justify-between gap-3">
        {footerMeta && (
          <p className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            {footerMeta.kind === 'research-group' ? (
              <FolderKanban className="size-3.5 shrink-0" />
            ) : (
              <Users className="size-3.5 shrink-0" />
            )}
            <span className="truncate">{footerMeta.text}</span>
          </p>
        )}

        <Button className="ml-auto" onClick={onAction} size="sm" type="button" variant="link">
          {actionLabel}
          <ArrowRight />
        </Button>
      </CardFooter>
    </Card>
  );
}
