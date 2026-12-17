'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { setToken } from '@/lib/api';

function OAuthCallbackInner() {
  const router = useRouter();
  const params = useSearchParams();

  useEffect(() => {
    const token = params.get('token');
    if (token) {
      setToken(token);
    }
    router.replace('/');
  }, [params, router]);

  return (
    <div className="grid min-h-screen place-items-center bg-canvas p-6 text-center">
      <div className="rounded-xl border border-[#E2DFD7] bg-surface p-8 shadow-sm">
        <h1 className="font-display text-lg font-bold text-ink">Completing sign-in...</h1>
        <p className="mt-1 text-sm text-[#5A606B]">
          Storing your JWT session and redirecting back to WorkAtlas.
        </p>
      </div>
    </div>
  );
}

export default function OAuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center bg-canvas text-sm text-[#5A606B]">
          Signing you in...
        </div>
      }
    >
      <OAuthCallbackInner />
    </Suspense>
  );
}
