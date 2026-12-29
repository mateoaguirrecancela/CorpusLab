import { type ComponentProps } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

type LoadingButtonProps = ComponentProps<typeof Button> & {
  isLoading: boolean;
  loadingLabel: string;
};

/** Button that shows a spinner and is disabled while its action runs. */
export function LoadingButton({
  children,
  disabled,
  isLoading,
  loadingLabel,
  ...props
}: LoadingButtonProps) {
  return (
    <Button disabled={disabled || isLoading} type="button" {...props}>
      {isLoading ? (
        <>
          <Spinner aria-hidden data-icon="inline-start" />
          {loadingLabel}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
