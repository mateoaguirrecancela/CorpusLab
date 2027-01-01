import { useCallback, useId } from 'react';
import { Upload } from 'lucide-react';
import { useDropzone, type Accept, type FileRejection } from 'react-dropzone';
import { cn } from '@/shared/utils/cn';

export type UploadDropzoneAccept = Accept;
export type UploadDropzoneFileRejection = FileRejection;

type UploadDropzoneProps = Readonly<{
  accept: Accept;
  description?: string;
  /** Element with the error of this field, when there is one. */
  errorId?: string;
  multiple?: boolean;
  onFilesChange: (files: File[]) => void;
  onFilesRejected?: (fileRejections: FileRejection[]) => void;
  title: string;
}>;

export function UploadDropzone({
  accept,
  description,
  errorId,
  multiple = false,
  onFilesChange,
  onFilesRejected,
  title,
}: UploadDropzoneProps) {
  const descriptionId = useId();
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
    'aria-describedby':
      [description && descriptionId, errorId].filter(Boolean).join(' ') || undefined,
    'aria-label': title,
    className: cn(
      'flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-input bg-card/60 px-6 py-4 text-center transition-colors outline-none',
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
      <span className="mb-2.5 grid size-9 shrink-0 place-items-center rounded-md bg-card shadow-outline">
        <Upload aria-hidden className="size-4.5" />
      </span>
      <div className="space-y-0.5">
        <p className="text-sm font-medium">{title}</p>
        {description && (
          <p className="text-xs text-muted-foreground" id={descriptionId}>
            {description}
          </p>
        )}
      </div>
      <input {...inputProps} />
    </div>
  );
}
