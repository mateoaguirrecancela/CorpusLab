import { Download, ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CardScroll } from '@/components/common/CardScroll';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileAction, FileRow } from '@/modules/project/shared/components/FileRow';
import { type ProjectDetail } from '@/modules/project/shared/types/project';
import { getFileExtension } from '@/modules/project/shared/utils/projectFileUtils';
import { formatFileSize, isCsvFile } from '@/modules/project/shared/utils/projectDisplayUtils';
import { cn } from '@/shared/utils/cn';

type ProjectDatasetSectionProps = Readonly<{
  project: ProjectDetail;
  onDownloadDatasetFile: (datasetItemId: number, fallbackFileName: string) => void;
  onOpenDatasetFile: (datasetItemId: number) => void;
}>;

export function ProjectDatasetSection({
  project,
  onDownloadDatasetFile,
  onOpenDatasetFile,
}: ProjectDatasetSectionProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>
            {t('project.detail.datasetTitle')}{' '}
            {project.datasetItems.length > 0 && (
              <span className="ml-2 font-normal text-muted-foreground">
                {project.datasetItems.length}
              </span>
            )}
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {project.datasetItems.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('project.detail.datasetEmpty')}</p>
        ) : (
          <CardScroll>
            <div
              className={cn(
                'grid grid-cols-1 gap-x-6 gap-y-2',
                project.datasetItems.length > 1 && 'lg:grid-cols-2',
              )}
            >
              {project.datasetItems.map((item) => (
                <FileRow
                  details={[
                    getFileExtension(item.fileName).toUpperCase(),
                    formatFileSize(item.sizeBytes),
                  ]
                    .filter(Boolean)
                    .join(', ')}
                  key={item.id}
                  name={item.fileName}
                >
                  {!isCsvFile(item.mimeType || '', item.fileName) && (
                    <FileAction
                      icon={<ExternalLink />}
                      label={t('project.detail.openDatasetFile')}
                      onClick={() => onOpenDatasetFile(item.id)}
                    />
                  )}
                  <FileAction
                    icon={<Download />}
                    label={t('project.detail.downloadDatasetFile')}
                    onClick={() => onDownloadDatasetFile(item.id, item.fileName)}
                  />
                </FileRow>
              ))}
            </div>
          </CardScroll>
        )}
      </CardContent>
    </Card>
  );
}
