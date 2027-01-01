import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { FileAction, FileRow } from '@/modules/project/shared/components/FileRow';
import { formatFileSize } from '@/modules/project/shared/utils/projectDisplayUtils';
import { getFileExtension } from '@/modules/project/shared/utils/projectFileUtils';

type SelectedFileRowProps = Readonly<{
  file: File;
  onRemove: () => void;
}>;

/** File chosen in the wizard, not uploaded yet. */
export function SelectedFileRow({ file, onRemove }: SelectedFileRowProps) {
  const { t } = useTranslation();

  return (
    <div className="px-4 py-2.5">
      <FileRow
        details={[getFileExtension(file.name).toUpperCase(), formatFileSize(file.size)]
          .filter(Boolean)
          .join(', ')}
        name={file.name}
      >
        <FileAction icon={<X />} label={t('project.create.removeFile')} onClick={onRemove} />
      </FileRow>
    </div>
  );
}
