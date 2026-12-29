import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { FileRow } from '@/modules/project/shared/components/FileRow';
import {
  UploadDropzone,
  type UploadDropzoneAccept,
  type UploadDropzoneFileRejection,
} from '@/modules/project/shared/components/UploadDropzone';
import { formatFileSize } from '@/modules/project/shared/utils/projectDisplayUtils';

const DATASET_ACCEPT: UploadDropzoneAccept = {
  'text/plain': ['.txt'],
  'application/json': ['.json'],
  'text/csv': ['.csv'],
  'application/pdf': ['.pdf'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
};

type ProjectCreateDatasetStepProps = Readonly<{
  selectedFiles: File[];
  canContinue: boolean;
  onBack: () => void;
  onContinue: () => void;
  onFilesRejected: (fileRejections: UploadDropzoneFileRejection[]) => void;
  onFilesSelected: (files: File[]) => void;
  onRemoveFile: (fileName: string, index: number) => void;
}>;

export function ProjectCreateDatasetStep({
  selectedFiles,
  canContinue,
  onBack,
  onContinue,
  onFilesRejected,
  onFilesSelected,
  onRemoveFile,
}: ProjectCreateDatasetStepProps) {
  const { t } = useTranslation();

  return (
    <div className="mt-8 space-y-3">
      <p className="text-label">{t('project.create.steps.dataset')} *</p>

      <UploadDropzone
        accept={DATASET_ACCEPT}
        description={t('project.create.selectFilesHint')}
        multiple
        onFilesChange={onFilesSelected}
        onFilesRejected={onFilesRejected}
        title={t('project.create.selectFiles')}
      />

      {selectedFiles.length > 0 && (
        <div className="space-y-3">
          {selectedFiles.map((file, index) => (
            <FileRow
              details={`${file.type || 'application/octet-stream'} - ${formatFileSize(file.size)}`}
              key={`${file.name}-${file.size}-${index}`}
              name={file.name}
            >
              <Button
                aria-label={t('project.create.removeFile')}
                onClick={() => onRemoveFile(file.name, index)}
                size="icon"
                type="button"
                variant="ghost"
              >
                <X className="size-4" />
              </Button>
            </FileRow>
          ))}
        </div>
      )}

      <div className="flex justify-end gap-3">
        <Button onClick={onBack} type="button" variant="outline">
          {t('project.create.previousStepSimple')}
        </Button>
        <Button disabled={!canContinue} onClick={onContinue} type="button">
          {t('project.create.nextStepSimple')}
        </Button>
      </div>
    </div>
  );
}
