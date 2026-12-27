import { Database, Download, ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileRow } from '@/modules/project/shared/components/FileRow';
import { type ProjectDetail } from '@/modules/project/shared/types/project';
import { formatFileSize, isCsvFile } from '@/modules/project/shared/utils/projectDisplayUtils';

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
          <h2 className="flex items-center gap-2">
            <Database className="size-5" />
            {t('project.detail.datasetTitle')}
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {project.datasetItems.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t('project.detail.datasetEmpty')}</p>
        ) : (
          <div className="space-y-3">
            {project.datasetItems.map((item) => (
              <FileRow
                details={`${item.mimeType || 'application/octet-stream'} - ${formatFileSize(item.sizeBytes)}`}
                key={item.id}
                name={item.fileName}
              >
                <Button
                  onClick={() => onDownloadDatasetFile(item.id, item.fileName)}
                  size="sm"
                  type="button"
                  variant="outline"
                >
                  <Download />
                  {t('project.detail.downloadDatasetFile')}
                </Button>
                {!isCsvFile(item.mimeType || '', item.fileName) && (
                  <Button
                    onClick={() => onOpenDatasetFile(item.id)}
                    size="sm"
                    type="button"
                    variant="outline"
                  >
                    <ExternalLink />
                    {t('project.detail.openDatasetFile')}
                  </Button>
                )}
              </FileRow>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
