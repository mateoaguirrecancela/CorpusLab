import { useTranslation } from 'react-i18next';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Field, FieldError } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import { SelectedFileRow } from '@/modules/project/setup/components/SelectedFileRow';
import {
  UploadDropzone,
  type UploadDropzoneFileRejection,
} from '@/modules/project/shared/components/UploadDropzone';
import { GUIDELINE_PDF_ACCEPT } from '@/modules/project/setup/utils/projectSetupGuidelineUtils';

const TEXT_ERROR_ID = 'project-guideline-text-error';
const PDF_ERROR_ID = 'project-guideline-pdf-error';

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
    <Tabs className="gap-3" onValueChange={onGuidelineModeChange} value={guidelineMode}>
      <TabsList aria-label={t('project.create.guidelineSectionTitle')}>
        <TabsTrigger value="TEXT">{t('project.create.guidelineWriteTab')}</TabsTrigger>
        <TabsTrigger value="PDF">{t('project.create.guidelineUploadTab')}</TabsTrigger>
      </TabsList>

      <TabsContent value="TEXT">
        <Field data-invalid={Boolean(guidelineTextErrorMessage)}>
          <Textarea
            aria-describedby={guidelineTextErrorMessage ? TEXT_ERROR_ID : undefined}
            aria-invalid={Boolean(guidelineTextErrorMessage)}
            aria-label={t('project.create.guidelineSectionTitle')}
            className="max-h-none min-h-80 leading-relaxed"
            id="project-guideline-text"
            maxLength={5000}
            onChange={(event) => onGuidelineTextChange(event.target.value)}
            required
            value={guidelineText}
          />
          <FieldError id={TEXT_ERROR_ID}>{guidelineTextErrorMessage}</FieldError>
        </Field>
      </TabsContent>

      <TabsContent className="space-y-3" value="PDF">
        {guidelinePdfFile ? (
          <Card className="gap-0 py-1">
            <SelectedFileRow file={guidelinePdfFile} onRemove={onGuidelinePdfRemove} />
          </Card>
        ) : (
          <UploadDropzone
            accept={GUIDELINE_PDF_ACCEPT}
            errorId={guidelinePdfErrorMessage ? PDF_ERROR_ID : undefined}
            onFilesChange={onGuidelinePdfSelected}
            onFilesRejected={onGuidelinePdfRejected}
            title={t('project.create.guidelineUploadTitle')}
          />
        )}

        <FieldError id={PDF_ERROR_ID}>{guidelinePdfErrorMessage}</FieldError>
      </TabsContent>
    </Tabs>
  );
}
