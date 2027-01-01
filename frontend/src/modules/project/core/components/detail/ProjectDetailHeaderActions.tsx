import { useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  Download,
  FilePenLine,
  MoreVertical,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router';
import { BackButton } from '@/components/common/BackButton';
import { Button } from '@/components/ui/button';
import { buttonVariants } from '@/components/ui/buttonVariants';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Spinner } from '@/components/ui/spinner';
import { DeleteProjectDialog } from '@/modules/project/core/components/DeleteProjectDialog';
import { EditProjectDialog } from '@/modules/project/core/components/EditProjectDialog';
import { type ProjectDetail } from '@/modules/project/shared/types/project';
import { useBackDestination } from '@/shared/hooks/useBackDestination';

type ArchiveMenuItemProps = Readonly<{
  isArchived: boolean;
  isUpdating: boolean;
  onArchiveAction: () => void;
}>;

function ArchiveMenuItem({ isArchived, isUpdating, onArchiveAction }: ArchiveMenuItemProps) {
  const { t } = useTranslation();

  let icon = <Archive />;
  let label = t('project.detail.archiveProject');
  if (isUpdating) {
    icon = <Spinner aria-hidden />;
    label = t('project.detail.updatingArchiveState');
  } else if (isArchived) {
    icon = <ArchiveRestore />;
    label = t('project.detail.unarchiveProject');
  }

  return (
    <DropdownMenuItem closeOnClick={false} disabled={isUpdating} onClick={onArchiveAction}>
      {icon}
      {label}
    </DropdownMenuItem>
  );
}

type ProjectDetailHeaderActionsProps = Readonly<{
  detailErrorMessage: string;
  editProjectOpen: boolean;
  isArchiveStateUpdating: boolean;
  isLoading: boolean;
  project: ProjectDetail | undefined;
  projectActionsOpen: boolean;
  onArchiveAction: () => void;
  onExportAction: () => void;
  onOpenEditProject: () => void;
  onProjectActionsOpenChange: (open: boolean) => void;
  onEditProjectOpenChange: (open: boolean) => void;
}>;

export function ProjectDetailHeaderActions({
  detailErrorMessage,
  editProjectOpen,
  isArchiveStateUpdating,
  isLoading,
  project,
  projectActionsOpen,
  onArchiveAction,
  onExportAction,
  onOpenEditProject,
  onProjectActionsOpenChange,
  onEditProjectOpenChange,
}: ProjectDetailHeaderActionsProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { state } = useLocation();
  const backDestination = useBackDestination('/home/projects');
  const [deleteOpen, setDeleteOpen] = useState(false);
  const canOpenAnnotationWorkspace = project != null && project.setupCompleted && !project.archived;

  return (
    <div className="flex items-center justify-between gap-4">
      <BackButton {...backDestination} />
      {!isLoading && !detailErrorMessage && project && (
        <div className="flex items-center gap-2">
          {canOpenAnnotationWorkspace && (
            <Link
              className={buttonVariants()}
              state={state}
              to={`/home/projects/${project.id}/annotate`}
            >
              <Pencil className="size-4" />
              {t('project.detail.openAnnotationWorkspace')}
            </Link>
          )}

          {project.canManageProject && (
            <>
              <DropdownMenu open={projectActionsOpen} onOpenChange={onProjectActionsOpenChange}>
                <DropdownMenuTrigger
                  aria-label={t('project.detail.projectActions')}
                  render={<Button size="icon" variant="outline" />}
                >
                  <MoreVertical />
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="w-60">
                  <ArchiveMenuItem
                    isArchived={project.archived}
                    isUpdating={isArchiveStateUpdating}
                    onArchiveAction={onArchiveAction}
                  />

                  <DropdownMenuItem onClick={onOpenEditProject}>
                    <FilePenLine />
                    {t('project.detail.editProject')}
                  </DropdownMenuItem>

                  <DropdownMenuItem onClick={onExportAction}>
                    <Download />
                    {t('project.detail.exportAnnotationsCsv')}
                  </DropdownMenuItem>

                  <DropdownMenuItem onClick={() => setDeleteOpen(true)} variant="destructive">
                    <Trash2 />
                    {t('project.edit.delete')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <EditProjectDialog
                groupId={project.researchGroupId}
                initialDescription={project.description}
                initialName={project.name}
                initialParticipantAssignments={project.participants.map((participant) => ({
                  userId: participant.userId,
                  iaaGroup: participant.iaaGroup ?? 'GROUP_A',
                }))}
                onOpenChange={onEditProjectOpenChange}
                open={editProjectOpen}
                projectId={project.id}
              />

              <DeleteProjectDialog
                groupId={project.researchGroupId}
                onDeleted={() =>
                  navigate(`/home/research-groups/${project.researchGroupId}`, { replace: true })
                }
                onOpenChange={setDeleteOpen}
                open={deleteOpen}
                projectId={project.id}
                projectName={project.name}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}
