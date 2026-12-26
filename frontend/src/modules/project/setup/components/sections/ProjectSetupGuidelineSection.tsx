import { FileText, FileUp, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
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
      <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
        {t('project.create.guidelineSectionTitle')}
      </p>

      <Tabs onValueChange={onGuidelineModeChange} value={guidelineMode}>
        <TabsList aria-label={t('project.create.guidelineSectionTitle')}>
          <TabsTrigger value="TEXT">
            <FileText />
            {t('project.create.guidelineWriteTab')}
          </TabsTrigger>
          <TabsTrigger value="PDF">
            <FileUp />
            {t('project.create.guidelineUploadTab')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="TEXT">
          <Textarea
            aria-invalid={Boolean(guidelineTextErrorMessage)}
            id="project-guideline-text"
            maxLength={5000}
            onChange={(event) => onGuidelineTextChange(event.target.value)}
            placeholder={t('project.create.guidelineTextPlaceholder')}
            required
            value={guidelineText}
          />
          {guidelineTextErrorMessage ? (
            <p className="mt-2 text-xs text-destructive">{guidelineTextErrorMessage}</p>
          ) : null}
        </TabsContent>

        <TabsContent value="PDF">
          <UploadDropzone
            accept={GUIDELINE_PDF_ACCEPT}
            description={t('project.create.guidelinePdfHint')}
            onFilesChange={onGuidelinePdfSelected}
            onFilesRejected={onGuidelinePdfRejected}
            title={t('project.create.guidelineUploadTitle')}
          />

          {guidelinePdfErrorMessage ? (
            <p className="mt-2 text-xs text-destructive">{guidelinePdfErrorMessage}</p>
          ) : null}

          {guidelinePdfFile && (
            <div className="mt-4 flex items-center justify-between gap-4 rounded-lg border border-border bg-surface-base p-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-danger-soft text-danger-border">
                  <FileText className="size-5 text-red-600 dark:text-red-400" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {guidelinePdfFile.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {guidelinePdfFile.type || 'application/pdf'} -{' '}
                    {formatFileSize(guidelinePdfFile.size)}
                  </p>
                </div>
              </div>
              <Button
                aria-label={t('project.create.removeFile')}
                onClick={onGuidelinePdfRemove}
                size="icon-lg"
                type="button"
                variant="ghost"
              >
                <X className="size-4" />
              </Button>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </section>
  );
}
