import { Download, ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CardScroll } from '@/components/common/CardScroll';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileAction, FileRow } from '@/modules/project/shared/components/FileRow';
import { formatFileSize } from '@/modules/project/shared/utils/projectDisplayUtils';
import { type ProjectDetail } from '@/modules/project/shared/types/project';

type ProjectGuidelineSectionProps = Readonly<{
  project: ProjectDetail;
  onDownloadGuidelinePdf: () => Promise<void>;
  onOpenGuidelinePdf: () => Promise<void>;
}>;

export function ProjectGuidelineSection({
  project,
  onDownloadGuidelinePdf,
  onOpenGuidelinePdf,
}: ProjectGuidelineSectionProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>{t('project.detail.guidelineTitle')}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {project.guidelineText && (
          <CardScroll>
            <p className="max-w-3xl text-sm wrap-anywhere leading-relaxed whitespace-pre-wrap text-muted-foreground">
              {project.guidelineText}
            </p>
          </CardScroll>
        )}

        {!project.guidelineText && project.guidelinePdfAvailable && (
          <FileRow
            details={
              project.guidelinePdfSizeBytes > 0
                ? `PDF, ${formatFileSize(project.guidelinePdfSizeBytes)}`
                : 'PDF'
            }
            name={t('project.detail.guidelineDocument')}
          >
            <FileAction
              icon={<ExternalLink />}
              label={t('project.detail.openDatasetFile')}
              onClick={() => void onOpenGuidelinePdf()}
            />
            <FileAction
              icon={<Download />}
              label={t('project.detail.downloadDatasetFile')}
              onClick={() => void onDownloadGuidelinePdf()}
            />
          </FileRow>
        )}

        {!project.guidelineText && !project.guidelinePdfAvailable && (
          <p className="text-sm text-muted-foreground">{t('project.detail.noGuideline')}</p>
        )}
      </CardContent>
    </Card>
  );
}
