
'use client';

import React, { useMemo, type ReactNode, useEffect, useState } from 'react';
import { FirebaseProvider } from '@/firebase/provider';
import { initializeFirebase } from '@/firebase';
import { getAuth } from 'firebase/auth';

interface FirebaseClientProviderProps {
  children: ReactNode;
}

// This provider is now much simpler. It initializes Firebase but does not
// manage auth state itself, as the app doesn't require Firebase user auth
// for its core features.
export function FirebaseClientProvider({ children }: FirebaseClientProviderProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    // Initialize Firebase on mount
    initializeFirebase();
  }, []);

  const firebaseServices = useMemo(() => {
    // The services can be initialized, but we will not use them for auth state.
    // This is safe because initializeApp is idempotent.
    return initializeFirebase();
  }, []);

  if (!isMounted) {
    return null;
  }

  return (
    <FirebaseProvider
      firebaseApp={firebaseServices.firebaseApp}
      auth={firebaseServices.auth}
      firestore={firebaseServices.firestore}
    >
      {children}
    </FirebaseProvider>
  );
}

    