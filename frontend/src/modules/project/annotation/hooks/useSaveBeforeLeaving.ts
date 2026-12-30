import { useEffect, useEffectEvent } from 'react';
import { useBlocker } from 'react-router';
import { useAppShellStore } from '@/components/layout/useAppShellStore';
import { getSessionToken } from '@/modules/auth/services/sessionService';

type UseSaveBeforeLeavingParams = Readonly<{
  hasUnsavedChanges: () => boolean;
  /** Returns whether the user can leave. When it cannot save, the page stays open. */
  save: () => Promise<boolean>;
}>;

/** Keeps the changes when the user leaves by a link, the back button of the browser, the tab or the log out. */
export function useSaveBeforeLeaving({ hasUnsavedChanges, save }: UseSaveBeforeLeavingParams) {
  // After logging out, nothing can be saved and the user must not be kept here.
  const blocker = useBlocker(() => getSessionToken() !== null && hasUnsavedChanges());
  const saveChanges = useEffectEvent(save);
  const saveBeforeLogout = useEffectEvent(async () => !hasUnsavedChanges() || (await save()));
  const warnAboutChanges = useEffectEvent((event: BeforeUnloadEvent) => {
    if (hasUnsavedChanges()) {
      event.preventDefault();
    }
  });

  useEffect(() => {
    if (blocker.state !== 'blocked') {
      return;
    }

    let isCancelled = false;
    void saveChanges().then((canLeave) => {
      if (isCancelled) {
        return;
      }

      if (canLeave) {
        blocker.proceed();
      } else {
        blocker.reset();
      }
    });

    return () => {
      isCancelled = true;
    };
  }, [blocker]);

  useEffect(() => {
    useAppShellStore.setState({ saveBeforeLogout: () => saveBeforeLogout() });
    return () => useAppShellStore.setState({ saveBeforeLogout: null });
  }, []);

  // A request may not finish while the tab closes, so the browser asks first.
  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => warnAboutChanges(event);
    globalThis.addEventListener('beforeunload', handleBeforeUnload);
    return () => globalThis.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);
}
