import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

type DialogActionButtonProps = Readonly<{
  disabled: boolean;
  isPending: boolean;
  label: string;
  loadingLabel: string;
  onClick: () => void;
}>;

export function DialogActionButton({
  disabled,
  isPending,
  label,
  loadingLabel,
  onClick,
}: DialogActionButtonProps) {
  return (
    <Button disabled={disabled} onClick={onClick} size="wide" type="button">
      {isPending ? (
        <span className="inline-flex items-center gap-2">
          <Spinner aria-hidden className="size-4" />
          {loadingLabel}
        </span>
      ) : (
        label
      )}
    </Button>
  );
}
