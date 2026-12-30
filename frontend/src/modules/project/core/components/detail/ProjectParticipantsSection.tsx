import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { EntityList, EntityRow } from '@/components/common/EntityList';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { type ProjectDetail } from '@/modules/project/shared/types/project';
import {
  getPersonInitials,
  participantRoleI18nKey,
} from '@/modules/project/shared/utils/projectDisplayUtils';

type ProjectParticipantsSectionProps = Readonly<{
  project: ProjectDetail;
}>;

export function ProjectParticipantsSection({ project }: ProjectParticipantsSectionProps) {
  const { t } = useTranslation();
  const { state } = useLocation();
  const canOpenAnnotationWorkspace = project.setupCompleted && !project.archived;

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>
            {t('project.detail.participantsTitle')}{' '}
            {project.participants.length > 0 && (
              <span className="ml-2 font-normal text-muted-foreground">
                {project.participants.length}
              </span>
            )}
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {project.participants.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('project.detail.participantsEmpty')}</p>
        ) : (
          <EntityList>
            {project.participants.map((participant) => (
              <EntityRow
                completionPercentage={participant.completionPercentage}
                description={participant.email}
                key={participant.userId}
                leading={
                  <Avatar className="size-9">
                    <AvatarFallback>
                      {getPersonInitials(participant.firstName, participant.lastName)}
                    </AvatarFallback>
                  </Avatar>
                }
                linkState={state}
                meta={
                  participant.iaaGroup
                    ? t(`project.create.assignmentGroups.${participant.iaaGroup}`)
                    : undefined
                }
                roleLabel={t(participantRoleI18nKey(participant.role))}
                title={`${participant.firstName} ${participant.lastName}`}
                to={
                  project.canManageProject &&
                  participant.role === 'PARTICIPANT' &&
                  canOpenAnnotationWorkspace
                    ? `/home/projects/${project.id}/annotate?participantUserId=${participant.userId}`
                    : undefined
                }
              />
            ))}
          </EntityList>
        )}
      </CardContent>
    </Card>
  );
}
