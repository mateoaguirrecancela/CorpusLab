import { Download, ExternalLink, FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileRow } from '@/modules/project/shared/components/FileRow';
import { type ProjectDetail } from '@/modules/project/shared/types/project';

type ProjectGuidelineSectionProps = Readonly<{
  guidelinePdfMetadata: string;
  project: ProjectDetail;
  onDownloadGuidelinePdf: () => Promise<void>;
  onOpenGuidelinePdf: () => Promise<void>;
}>;

export function ProjectGuidelineSection({
  guidelinePdfMetadata,
  project,
  onDownloadGuidelinePdf,
  onOpenGuidelinePdf,
}: ProjectGuidelineSectionProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2 className="flex items-center gap-2">
            <FileText className="size-5" />
            {t('project.detail.guidelineTitle')}
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {project.guidelineText && (
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {project.guidelineText}
          </p>
        )}

        {!project.guidelineText && project.guidelinePdfAvailable && (
          <FileRow
            details={guidelinePdfMetadata || t('project.detail.guidelinePdfFile')}
            name={t('project.detail.guidelineDocument')}
          >
            <Button
              onClick={() => void onDownloadGuidelinePdf()}
              size="sm"
              type="button"
              variant="outline"
            >
              <Download />
              {t('project.detail.downloadDatasetFile')}
            </Button>
            <Button
              onClick={() => void onOpenGuidelinePdf()}
              size="sm"
              type="button"
              variant="outline"
            >
              <ExternalLink />
              {t('project.detail.openDatasetFile')}
            </Button>
          </FileRow>
        )}

        {!project.guidelineText && !project.guidelinePdfAvailable && (
          <p className="text-sm text-muted-foreground">{t('project.detail.noGuideline')}</p>
        )}
      </CardContent>
    </Card>
  );
}
