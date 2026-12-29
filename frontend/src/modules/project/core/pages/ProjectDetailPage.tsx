import { useTranslation } from 'react-i18next';
import { EmptyState } from '@/components/common/EmptyState';
import { PageContainer } from '@/components/common/PageContainer';
import { Card, CardContent } from '@/components/ui/card';
import { ProjectDatasetSection } from '@/modules/project/core/components/detail/ProjectDatasetSection';
import { ProjectDetailHeaderActions } from '@/modules/project/core/components/detail/ProjectDetailHeaderActions';
import { ProjectGuidelineSection } from '@/modules/project/core/components/detail/ProjectGuidelineSection';
import { ProjectLabelsSection } from '@/modules/project/core/components/detail/ProjectLabelsSection';
import { ProjectOverviewSection } from '@/modules/project/core/components/detail/ProjectOverviewSection';
import { ProjectParticipantsSection } from '@/modules/project/core/components/detail/ProjectParticipantsSection';
import { useProjectDetailPage } from '@/modules/project/core/hooks/useProjectDetailPage';

export default function ProjectDetailPage() {
  const { t } = useTranslation();
  const {
    completionPercentage,
    detailErrorMessage,
    downloadDatasetFile,
    downloadGuidelinePdf,
    editProjectOpen,
    handleArchiveAction,
    handleExportAction,
    isArchiveStateUpdating,
    isLoading,
    openDatasetFile,
    openEditProject,
    openGuidelinePdf,
    project,
    projectActionsOpen,
    setEditProjectOpen,
    setProjectActionsOpen,
  } = useProjectDetailPage();

  return (
    <PageContainer>
      <ProjectDetailHeaderActions
        detailErrorMessage={detailErrorMessage}
        editProjectOpen={editProjectOpen}
        isArchiveStateUpdating={isArchiveStateUpdating}
        isLoading={isLoading}
        onArchiveAction={() => void handleArchiveAction()}
        onEditProjectOpenChange={setEditProjectOpen}
        onExportAction={() => void handleExportAction()}
        onOpenEditProject={openEditProject}
        onProjectActionsOpenChange={setProjectActionsOpen}
        project={project}
        projectActionsOpen={projectActionsOpen}
      />

      {isLoading && <EmptyState status="loading">{t('project.detail.loading')}</EmptyState>}

      {!isLoading && !detailErrorMessage && project && (
        <div className="space-y-4">
          <ProjectOverviewSection completionPercentage={completionPercentage} project={project} />

          <ProjectParticipantsSection project={project} />

          <Card>
            <CardContent className="grid gap-6 md:grid-cols-2 md:gap-8">
              <ProjectGuidelineSection
                onDownloadGuidelinePdf={downloadGuidelinePdf}
                onOpenGuidelinePdf={openGuidelinePdf}
                project={project}
              />

              <ProjectDatasetSection
                onDownloadDatasetFile={(datasetItemId, fallbackFileName) =>
                  void downloadDatasetFile(datasetItemId, fallbackFileName)
                }
                onOpenDatasetFile={(datasetItemId) => void openDatasetFile(datasetItemId)}
                project={project}
              />
            </CardContent>
          </Card>

          {project.projectType !== 'SEQ2SEQ' && <ProjectLabelsSection project={project} />}
        </div>
      )}
    </PageContainer>
  );
}
