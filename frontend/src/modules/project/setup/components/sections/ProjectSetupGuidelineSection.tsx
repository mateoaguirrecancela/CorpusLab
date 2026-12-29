import { FileText, FileUp, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Field, FieldError } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import { FileRow } from '@/modules/project/shared/components/FileRow';
import {
  UploadDropzone,
  type UploadDropzoneFileRejection,
} from '@/modules/project/shared/components/UploadDropzone';
import { formatFileSize } from '@/modules/project/shared/utils/projectDisplayUtils';
import { GUIDELINE_PDF_ACCEPT } from '@/modules/project/setup/utils/projectSetupGuidelineUtils';

type GuidelineMode = 'TEXT' | 'PDF';

type ProjectSetupGuidelineSectionProps = Readonly<{
  guidelineMode: GuidelineMode;
  guidelinePdfErrorMessage: string | undefined;
  guidelinePdfFile: File | null;
  guidelineText: string;
  guidelineTextErrorMessage: string | undefined;
  onGuidelineModeChange: (mode: GuidelineMode) => void;
  onGuidelinePdfRejected: (fileRejections: UploadDropzoneFileRejection[]) => void;
  onGuidelinePdfRemove: () => void;
  onGuidelinePdfSelected: (files: File[]) => void;
  onGuidelineTextChange: (nextText: string) => void;
}>;

/** Folder-like tabs: joined to the box, with the active one underlined on its bottom line. */
const TAB_CLASS_NAME =
  'h-auto flex-none rounded-none border-0 border-r border-border px-4 py-3 text-label data-active:bg-card data-active:text-primary after:bg-primary data-active:after:opacity-100 group-data-horizontal/tabs:after:bottom-0 sm:px-6';

export function ProjectSetupGuidelineSection({
  guidelineMode,
  guidelinePdfErrorMessage,
  guidelinePdfFile,
  guidelineText,
  guidelineTextErrorMessage,
  onGuidelineModeChange,
  onGuidelinePdfRejected,
  onGuidelinePdfRemove,
  onGuidelinePdfSelected,
  onGuidelineTextChange,
}: ProjectSetupGuidelineSectionProps) {
  const { t } = useTranslation();

  return (
    <section className="space-y-3">
      <p className="text-label">{t('project.create.guidelineSectionTitle')}</p>

      <Tabs
        className="gap-0 overflow-hidden rounded-lg border"
        onValueChange={onGuidelineModeChange}
        value={guidelineMode}
      >
        <TabsList
          aria-label={t('project.create.guidelineSectionTitle')}
          className="w-full justify-start rounded-none border-b bg-muted/50 p-0 group-data-horizontal/tabs:h-auto"
        >
          <TabsTrigger className={TAB_CLASS_NAME} value="TEXT">
            <FileText />
            {t('project.create.guidelineWriteTab')}
          </TabsTrigger>
          <TabsTrigger className={TAB_CLASS_NAME} value="PDF">
            <FileUp />
            {t('project.create.guidelineUploadTab')}
          </TabsTrigger>
        </TabsList>

        <TabsContent className="p-4 sm:p-6" value="TEXT">
          <Field data-invalid={Boolean(guidelineTextErrorMessage)}>
            <Textarea
              className="min-h-24"
              aria-invalid={Boolean(guidelineTextErrorMessage)}
              id="project-guideline-text"
              maxLength={5000}
              onChange={(event) => onGuidelineTextChange(event.target.value)}
              placeholder={t('project.create.guidelineTextPlaceholder')}
              required
              value={guidelineText}
            />
            <FieldError>{guidelineTextErrorMessage}</FieldError>
          </Field>
        </TabsContent>

        <TabsContent className="space-y-3 p-4 sm:p-6" value="PDF">
          <UploadDropzone
            accept={GUIDELINE_PDF_ACCEPT}
            description={t('project.create.guidelinePdfHint')}
            onFilesChange={onGuidelinePdfSelected}
            onFilesRejected={onGuidelinePdfRejected}
            title={t('project.create.guidelineUploadTitle')}
          />

          <FieldError>{guidelinePdfErrorMessage}</FieldError>

          {guidelinePdfFile && (
            <FileRow
              details={`${guidelinePdfFile.type || 'application/pdf'} - ${formatFileSize(guidelinePdfFile.size)}`}
              name={guidelinePdfFile.name}
            >
              <Button
                aria-label={t('project.create.removeFile')}
                onClick={onGuidelinePdfRemove}
                size="icon"
                type="button"
                variant="ghost"
              >
                <X className="size-4" />
              </Button>
            </FileRow>
          )}
        </TabsContent>
      </Tabs>
    </section>
  );
}
