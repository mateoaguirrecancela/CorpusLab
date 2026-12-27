import { PenSquare, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { RoleBadge } from '@/components/common/RoleBadge';
import { buttonVariants } from '@/components/ui/buttonVariants';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/shared/utils/cn';
import { type ProjectDetail } from '@/modules/project/shared/types/project';
import {
  getPersonInitials,
  participantRoleI18nKey,
} from '@/modules/project/shared/utils/projectDisplayUtils';
import { normalizeCompletionPercentage } from '@/modules/project/shared/utils/projectUtils';

type ProjectParticipantsSectionProps = Readonly<{
  project: ProjectDetail;
}>;

export function ProjectParticipantsSection({ project }: ProjectParticipantsSectionProps) {
  const { t } = useTranslation();
  const canOpenAnnotationWorkspace = project.setupCompleted && !project.archived;

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="flex items-center gap-2">
            <Users className="size-5" />
            {t('project.detail.participantsTitle')}
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {project.participants.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('project.detail.participantsEmpty')}</p>
        ) : (
          <div className="overflow-hidden rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('project.detail.participantsName')}</TableHead>
                  <TableHead>{t('project.detail.participantsRole')}</TableHead>
                  <TableHead>{t('project.detail.participantsGroup')}</TableHead>
                  <TableHead className="text-right">
                    {t('project.detail.participantsCompletion')}
                  </TableHead>
                  {project.canManageProject && (
                    <TableHead className="text-right">
                      {t('project.detail.participantsActions')}
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>

              <TableBody>
                {project.participants.map((participant) => {
                  const participantCompletion = normalizeCompletionPercentage(
                    participant.completionPercentage,
                  );

                  return (
                    <TableRow key={participant.userId}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarFallback>
                              {getPersonInitials(participant.firstName, participant.lastName)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-semibold text-primary">
                              {participant.firstName} {participant.lastName}
                            </p>
                            <p className="text-xs text-muted-foreground">{participant.email}</p>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <RoleBadge
                          label={t(participantRoleI18nKey(participant.role))}
                          role={participant.role}
                        />
                      </TableCell>

                      <TableCell>
                        {participant.iaaGroup ? (
                          <Badge variant="secondary">
                            {participant.iaaGroup === 'GROUP_A' ? 'A' : 'B'}
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">-</span>
                        )}
                      </TableCell>

                      <TableCell className="text-right">{participantCompletion}%</TableCell>

                      {project.canManageProject && (
                        <TableCell className="text-right">
                          {participant.role === 'PARTICIPANT' && canOpenAnnotationWorkspace ? (
                            <Link
                              className={cn(buttonVariants({ size: 'sm', variant: 'outline' }))}
                              to={`/home/projects/${project.id}/annotate?participantUserId=${participant.userId}`}
                            >
                              <PenSquare />
                              {t('project.detail.viewParticipantAnnotations')}
                            </Link>
                          ) : (
                            <span className="text-xs text-muted-foreground">-</span>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
