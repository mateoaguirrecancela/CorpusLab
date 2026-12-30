import { useEffect } from 'react';
import { RouterProvider } from 'react-router';
import { Toaster } from '@/components/ui/sonner';
import { preloadPages, router } from '@/app/router/router';

// Leaves time for the first page to download its own code and data.
const PRELOAD_DELAY_MS = 3000;

export default function App() {
  useEffect(() => {
    const timeoutId = setTimeout(preloadPages, PRELOAD_DELAY_MS);
    return () => clearTimeout(timeoutId);
  }, []);

  return (
    <>
      <RouterProvider router={router} />
      <Toaster position="bottom-right" richColors />
    </>
  );
}
