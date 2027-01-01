import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/card';
import { ProjectCreateStepLayout } from '@/modules/project/setup/components/ProjectCreateStepLayout';
import { SelectedFileRow } from '@/modules/project/setup/components/SelectedFileRow';
import {
  UploadDropzone,
  type UploadDropzoneAccept,
  type UploadDropzoneFileRejection,
} from '@/modules/project/shared/components/UploadDropzone';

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
  annotationTargetField: ReactNode;
  selectedFiles: File[];
  canContinue: boolean;
  hasCsvFile: boolean;
  onBack: () => void;
  onContinue: () => void;
  onFilesRejected: (fileRejections: UploadDropzoneFileRejection[]) => void;
  onFilesSelected: (files: File[]) => void;
  onRemoveFile: (fileName: string, index: number) => void;
}>;

export function ProjectCreateDatasetStep({
  annotationTargetField,
  selectedFiles,
  canContinue,
  hasCsvFile,
  onBack,
  onContinue,
  onFilesRejected,
  onFilesSelected,
  onRemoveFile,
}: ProjectCreateDatasetStepProps) {
  const { t } = useTranslation();

  // A CSV has to be the only file of the dataset.
  const canAddFiles = !hasCsvFile;

  return (
    <ProjectCreateStepLayout
      canContinue={canContinue}
      onBack={onBack}
      onContinue={onContinue}
      title={t('project.create.steps.dataset')}
    >
      <div className="space-y-3">
        {canAddFiles && (
          <UploadDropzone
            accept={DATASET_ACCEPT}
            description={t('project.create.fileFormats')}
            multiple
            onFilesChange={onFilesSelected}
            onFilesRejected={onFilesRejected}
            title={t(
              selectedFiles.length > 0
                ? 'project.create.selectMoreFiles'
                : 'project.create.selectFiles',
            )}
          />
        )}

        {selectedFiles.length > 0 && (
          <Card className="gap-0 divide-y py-1">
            {selectedFiles.map((file, index) => (
              <SelectedFileRow
                file={file}
                key={`${file.name}-${file.size}-${index}`}
                onRemove={() => onRemoveFile(file.name, index)}
              />
            ))}
          </Card>
        )}

        {annotationTargetField}
      </div>
    </ProjectCreateStepLayout>
  );
}
