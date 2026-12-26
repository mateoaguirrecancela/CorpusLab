import { useEffect, useState } from 'react';
import { RESEND_COOLDOWN_SECONDS } from '@/modules/auth/constants/resetPassword';
import { usePasswordResetStore } from '@/modules/auth/stores/usePasswordResetStore';

/** Seconds left until another code can be requested, or 0. */
export function useResendCooldown(): number {
  const codeSentAt = usePasswordResetStore((state) => state.codeSentAt);
  const [now, setNow] = useState(() => Date.now());

  const secondsLeft = Math.ceil((codeSentAt - now) / 1000) + RESEND_COOLDOWN_SECONDS;
  const cooldown = Math.min(Math.max(secondsLeft, 0), RESEND_COOLDOWN_SECONDS);
  const isCoolingDown = cooldown > 0;

  useEffect(() => {
    if (!isCoolingDown) {
      return;
    }

    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [isCoolingDown]);

  return cooldown;
}
