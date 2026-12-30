import { BookOpen, StickyNote, X, type LucideIcon } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { SegmentedControl } from '@/components/common/SegmentedControl';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/shared/utils/cn';
import { type AnnotationSidePanelView } from '@/modules/project/annotation/stores/useAnnotationUIStore';

type AnnotationSidePanelProps = Readonly<{
  /** Marked entities, only in projects that have them. */
  entityList: ReactNode;
  guideline: ReactNode;
  isGuidelinePdf: boolean;
  isReviewMode: boolean;
  notes: string;
  view: AnnotationSidePanelView | null;
  onNotesChange: (notes: string) => void;
  onViewChange: (view: AnnotationSidePanelView | null) => void;
}>;

/** Notes and guideline beside the text. When closed, only its two buttons are left. */
export function AnnotationSidePanel({
  entityList,
  guideline,
  isGuidelinePdf,
  isReviewMode,
  notes,
  view,
  onNotesChange,
  onViewChange,
}: AnnotationSidePanelProps) {
  const { t } = useTranslation();
  const notesId = useId();
  const hasEntities = entityList != null;

  if (view == null) {
    return (
      <aside
        aria-label={t('project.annotationPage.panelLabel')}
        className="flex shrink-0 gap-2 max-md:order-2 max-md:mx-2 md:flex-col md:gap-1 md:self-start md:rounded-3xl md:p-2.5 md:glass"
      >
        <PanelButton
          icon={StickyNote}
          label={t(
            hasEntities
              ? 'project.annotationPage.notesAndEntities'
              : 'project.annotationPage.notesTab',
          )}
          onClick={() => onViewChange('notes')}
        >
          {notes.trim().length > 0 && (
            <span
              aria-label={t('project.annotationPage.hasNotes')}
              className="size-2 rounded-full bg-link md:absolute md:top-1.5 md:right-1.5"
              role="img"
            />
          )}
        </PanelButton>
        <PanelButton
          icon={BookOpen}
          label={t('project.annotationPage.guideTab')}
          onClick={() => onViewChange('guide')}
        />
      </aside>
    );
  }

  return (
    <aside
      aria-label={t('project.annotationPage.panelLabel')}
      className={cn(
        'flex shrink-0 flex-col gap-5 rounded-xl bg-card p-4 shadow-card max-md:order-2 max-md:mx-2 scroll-inset md:overflow-y-auto',
        view === 'guide' && isGuidelinePdf ? 'md:w-140 md:max-w-[44vw]' : 'md:w-80',
      )}
    >
      <div className="flex items-center gap-2">
        <SegmentedControl
          className="flex-1"
          label={t('project.annotationPage.panelLabel')}
          onValueChange={onViewChange}
          options={[
            {
              label: t(
                hasEntities
                  ? 'project.annotationPage.annotationTitle'
                  : 'project.annotationPage.notesTab',
              ),
              value: 'notes',
            },
            { label: t('project.annotationPage.guideTab'), value: 'guide' },
          ]}
          value={view}
        />
        <Button
          aria-label={t('project.annotationPage.closePanel')}
          className="-mr-1.5"
          onClick={() => onViewChange(null)}
          size="icon"
          title={t('project.annotationPage.closePanel')}
          type="button"
          variant="ghost"
        >
          <X aria-hidden />
        </Button>
      </div>

      {view === 'guide' ? (
        guideline
      ) : (
        <>
          <section>
            <label className="mb-2 block text-heading" htmlFor={notesId}>
              {t('project.annotationPage.notesTitle')}
            </label>
            <Textarea
              className="min-h-24"
              id={notesId}
              onChange={(event) => onNotesChange(event.currentTarget.value)}
              placeholder={
                isReviewMode ? undefined : t('project.annotationPage.fields.notesPlaceholder')
              }
              readOnly={isReviewMode}
              value={notes}
            />
          </section>
          {entityList}
        </>
      )}
    </aside>
  );
}

type PanelButtonProps = Readonly<{
  children?: ReactNode;
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}>;

function PanelButton({ children, icon: Icon, label, onClick }: PanelButtonProps) {
  return (
    <button
      className="relative flex cursor-pointer items-center justify-center gap-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 max-md:h-11 max-md:flex-1 max-md:rounded-full max-md:bg-card max-md:shadow-card md:size-10 md:rounded-lg md:text-muted-foreground md:hover:bg-accent md:hover:text-foreground"
      onClick={onClick}
      title={label}
      type="button"
    >
      <Icon aria-hidden className="size-4.5" />
      <span className="md:sr-only">{label}</span>
      {children}
    </button>
  );
}
