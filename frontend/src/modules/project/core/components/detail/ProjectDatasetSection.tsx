import { Download, ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { FileAction, FileRow } from '@/modules/project/shared/components/FileRow';
import { type ProjectDetail } from '@/modules/project/shared/types/project';
import { getFileExtension } from '@/modules/project/shared/utils/projectFileUtils';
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
    <section className="min-w-0">
      <h2 className="mb-3 text-heading">{t('project.detail.datasetTitle')}</h2>
      {project.datasetItems.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('project.detail.datasetEmpty')}</p>
      ) : (
        <div className="max-h-72 space-y-2 overflow-y-auto">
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
      )}
    </section>
  );
}
