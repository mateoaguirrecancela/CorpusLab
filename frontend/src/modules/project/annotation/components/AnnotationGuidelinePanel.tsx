import { ChevronDown, ChevronUp } from 'lucide-react';
import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type AnnotationGuidelinePanelProps = Readonly<{
  children: ReactNode;
  isCollapsed: boolean;
  onToggleCollapsed: () => void;
}>;

export function AnnotationGuidelinePanel({
  children,
  isCollapsed,
  onToggleCollapsed,
}: AnnotationGuidelinePanelProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>{t('project.annotationPage.guidelineTitle')}</h2>
        </CardTitle>
        <CardAction>
          <Button
            aria-controls="annotation-guideline-content"
            aria-expanded={!isCollapsed}
            size="icon-sm"
            onClick={onToggleCollapsed}
            type="button"
            variant="ghost"
          >
            {isCollapsed ? (
              <ChevronDown aria-hidden className="size-4" />
            ) : (
              <ChevronUp aria-hidden className="size-4" />
            )}
          </Button>
        </CardAction>
      </CardHeader>

      {!isCollapsed && <CardContent id="annotation-guideline-content">{children}</CardContent>}
    </Card>
  );
}
