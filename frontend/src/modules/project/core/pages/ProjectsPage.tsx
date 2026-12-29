import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ProjectsListContent } from '@/modules/project/core/components/ProjectsListContent';
import { ArchivedFilter } from '@/modules/project/shared/components/ArchivedFilter';
import { useProjectsPage } from '@/modules/project/core/hooks/useProjectsPage';

export default function ProjectsPage() {
  const { t } = useTranslation();
  const {
    errorMessage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    loadMoreProjects,
    openCreateProject,
    openProject,
    projects,
    showArchived,
    toggleArchived,
  } = useProjectsPage();

  const actions = (
    <>
      <ArchivedFilter onToggle={toggleArchived} showArchived={showArchived} />

      <Button onClick={openCreateProject} type="button">
        <Plus className="size-4" />
        {t('project.list.newProject')}
      </Button>
    </>
  );

  return (
    <PageContainer>
      <PageHeader actions={actions} title={t('project.list.pageTitle')} />

      <Card>
        <CardContent>
          <ProjectsListContent
            errorMessage={errorMessage}
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            isLoading={isLoading}
            onLoadMore={loadMoreProjects}
            onOpenProject={openProject}
            projects={projects}
            showArchived={showArchived}
          />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
