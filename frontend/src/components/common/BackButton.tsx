import { ChevronLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { cn } from '@/shared/utils/cn';
import { Button } from '@/components/ui/button';

type BackButtonProps = {
  fallbackTo?: string;
  /** Navigation state for the page it returns to. */
  state?: unknown;
  className?: string;
  disabled?: boolean;
  onBeforeNavigate?: () => Promise<boolean | void> | boolean | void;
};

export function BackButton({
  fallbackTo,
  className,
  disabled = false,
  onBeforeNavigate,
  state,
}: Readonly<BackButtonProps>) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleClick = async () => {
    if (disabled) {
      return;
    }

    if (onBeforeNavigate) {
      const shouldNavigate = await onBeforeNavigate();
      if (shouldNavigate === false) {
        return;
      }
    }

    if (fallbackTo) {
      navigate(fallbackTo, { state });
      return;
    }

    navigate(-1);
  };

  return (
    <Button
      aria-label={t('common.actions.goBack')}
      className={cn('-ml-2.5', className)}
      disabled={disabled}
      onClick={handleClick}
      size="icon"
      title={t('common.actions.goBack')}
      type="button"
      variant="ghost"
    >
      <ChevronLeft className="size-5" />
    </Button>
  );
}
