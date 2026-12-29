import { useCallback } from 'react';
import { Upload } from 'lucide-react';
import { useDropzone, type Accept, type FileRejection } from 'react-dropzone';
import { cn } from '@/shared/utils/cn';

export type UploadDropzoneAccept = Accept;
export type UploadDropzoneFileRejection = FileRejection;

type UploadDropzoneProps = Readonly<{
  accept: Accept;
  /** For adding more files when there are some already. */
  isCompact?: boolean;
  multiple?: boolean;
  onFilesChange: (files: File[]) => void;
  onFilesRejected?: (fileRejections: FileRejection[]) => void;
  title: string;
}>;

export function UploadDropzone({
  accept,
  isCompact = false,
  multiple = false,
  onFilesChange,
  onFilesRejected,
  title,
}: UploadDropzoneProps) {
  const handleDrop = useCallback(
    (acceptedFiles: File[], fileRejections: FileRejection[]) => {
      if (acceptedFiles.length > 0) {
        onFilesChange(acceptedFiles);
      }

      if (fileRejections.length > 0) {
        onFilesRejected?.(fileRejections);
      }
    },
    [onFilesChange, onFilesRejected],
  );
  const { getInputProps, getRootProps, isDragAccept, isDragActive, isDragReject, isFocused } =
    useDropzone({
      accept,
      multiple,
      onDrop: handleDrop,
    });

  const rootProps = getRootProps({
    'aria-label': title,
    className: cn(
      'flex cursor-pointer items-center justify-center gap-3.5 rounded-xl border border-dashed border-input bg-card/60 p-6 text-center transition-colors outline-none',
      isCompact ? 'min-h-16 py-3' : 'min-h-52 flex-col',
      isDragAccept ? 'border-primary bg-accent' : 'hover:bg-accent',
      isDragReject ? 'border-destructive bg-destructive/10' : '',
      isDragActive && !isDragAccept && !isDragReject ? 'border-primary bg-accent' : '',
      isFocused ? 'ring-3 ring-ring/50' : '',
    ),
    role: 'button',
  });
  const inputProps = getInputProps({
    className: 'hidden',
    multiple,
  });

  return (
    <div {...rootProps}>
      <span className="grid size-9 shrink-0 place-items-center rounded-md bg-card shadow-outline">
        <Upload aria-hidden className="size-4.5" />
      </span>
      <p className="text-sm font-medium">{title}</p>
      <input {...inputProps} />
    </div>
  );
}
