'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';

export function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="text-secondary">Please try again or return later.</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}

export default Error;
