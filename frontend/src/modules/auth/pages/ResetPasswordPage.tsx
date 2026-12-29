import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router';
import { AuthCard } from '@/modules/auth/components/AuthCard';
import { ResetPasswordForm } from '@/modules/auth/components/ResetPasswordForm';
import { VerifyResetCodeForm } from '@/modules/auth/components/VerifyResetCodeForm';
import { usePasswordResetStore } from '@/modules/auth/stores/usePasswordResetStore';

export default function ResetPasswordPage() {
  const { t } = useTranslation();
  // Read once: the store is cleared on success, just before navigating to the login.
  const [email] = useState(() => usePasswordResetStore.getState().email);
  const [verifiedCode, setVerifiedCode] = useState('');
  const [codeErrorMessage, setCodeErrorMessage] = useState('');

  const handleCodeRejected = (errorMessage: string) => {
    setCodeErrorMessage(errorMessage);
    setVerifiedCode('');
  };

  if (!email) {
    return <Navigate replace to="/auth/forgot-password" />;
  }

  return (
    <AuthCard title={t(verifiedCode ? 'auth.resetPassword.title' : 'auth.resetPassword.codeTitle')}>
      {verifiedCode ? (
        <ResetPasswordForm code={verifiedCode} email={email} onCodeRejected={handleCodeRejected} />
      ) : (
        <VerifyResetCodeForm
          email={email}
          initialErrorMessage={codeErrorMessage}
          onVerified={setVerifiedCode}
        />
      )}
    </AuthCard>
  );
}
