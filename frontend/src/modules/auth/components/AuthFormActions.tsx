import { Link } from 'react-router';
import { LoadingButton } from '@/components/common/LoadingButton';

type AuthSubmitButtonProps = {
  canSubmit: boolean;
  idleLabel: string;
  isSubmitting: boolean;
  submittingLabel: string;
};

type AuthDividerProps = {
  label: string;
};

type AuthLinkPromptProps = {
  message: string;
  linkLabel: string;
  to: string;
};

export function AuthSubmitButton({
  canSubmit,
  idleLabel,
  isSubmitting,
  submittingLabel,
}: Readonly<AuthSubmitButtonProps>) {
  return (
    <LoadingButton
      className="mt-2 w-full"
      disabled={!canSubmit}
      isLoading={isSubmitting}
      loadingLabel={submittingLabel}
      size="lg"
      type="submit"
    >
      {idleLabel}
    </LoadingButton>
  );
}

export function AuthDivider({ label }: Readonly<AuthDividerProps>) {
  return (
    <div className="flex items-center gap-3 pt-2 text-[0.8125rem] text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      <span>{label}</span>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

export function AuthLinkPrompt({ message, linkLabel, to }: Readonly<AuthLinkPromptProps>) {
  return (
    <p className="pt-2 text-center text-sm text-muted-foreground">
      {message}{' '}
      <Link className="font-medium text-link hover:underline" to={to}>
        {linkLabel}
      </Link>
    </p>
  );
}
