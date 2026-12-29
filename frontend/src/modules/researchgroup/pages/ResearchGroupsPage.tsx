import { Mail, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CreateResearchGroupDialog } from '@/modules/researchgroup/components/CreateResearchGroupDialog';
import { ResearchGroupsListContent } from '@/modules/researchgroup/components/ResearchGroupsListContent';
import { ResearchGroupInvitationsDialog } from '@/modules/researchgroup/components/ResearchGroupInvitationsDialog';
import { useResearchGroupsPage } from '@/modules/researchgroup/hooks/useResearchGroupsPage';

export default function ResearchGroupsPage() {
  const { t } = useTranslation();
  const { errorMessage, groups, invitations, isLoading, openResearchGroup } =
    useResearchGroupsPage();

  const actions = (
    <>
      <ResearchGroupInvitationsDialog
        trigger={
          <Button type="button" variant="outline">
            <Mail className="size-4" />
            {t('researchGroup.invitations')}
            {invitations.length > 0 && (
              <Badge className="min-w-4.5 bg-foreground px-1.25 text-background">
                {invitations.length}
              </Badge>
            )}
          </Button>
        }
      />

      <CreateResearchGroupDialog
        trigger={
          <Button type="button">
            <Plus className="size-4" />
            {t('researchGroup.newGroup')}
          </Button>
        }
      />
    </>
  );

  return (
    <PageContainer>
      <PageHeader actions={actions} title={t('researchGroup.title')} />

      <Card>
        <CardContent>
          <ResearchGroupsListContent
            errorMessage={errorMessage}
            groups={groups}
            isLoading={isLoading}
            onOpenResearchGroup={openResearchGroup}
          />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
