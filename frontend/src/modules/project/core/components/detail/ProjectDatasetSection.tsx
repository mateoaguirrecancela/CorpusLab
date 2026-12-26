import { Database, Download, ExternalLink, FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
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
    <section className="rounded-xl border border-border bg-surface-base p-6 sm:p-8">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-primary">
        <Database className="size-5" />
        {t('project.detail.datasetTitle')}
      </h2>

      {project.datasetItems.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('project.detail.datasetEmpty')}</p>
      ) : (
        <div className="space-y-3">
          {project.datasetItems.map((item) => (
            <div
              className="flex items-center justify-between gap-4 rounded-lg border border-border bg-surface-base p-4"
              key={item.id}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-danger-soft text-danger-border">
                  <FileText className="size-5 text-red-600 dark:text-red-400" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{item.fileName}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.mimeType || 'application/octet-stream'} - {formatFileSize(item.sizeBytes)}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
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
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
