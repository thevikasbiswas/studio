
'use client';

import { useState, useEffect, useContext } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AuthContext } from '../provider';

interface AuthState {
  user: User | null;
  status: 'loading' | 'authenticated' | 'unauthenticated';
}

export const useUser = (): AuthState => {
  const auth = useContext(AuthContext);
  const [state, setState] = useState<AuthState>({
    user: null,
    status: 'loading',
  });

  useEffect(() => {
    if (!auth) {
      // This can happen in server components or if the provider is not set up.
      setState({ user: null, status: 'unauthenticated' });
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setState({ user, status: 'authenticated' });
      } else {
        setState({ user: null, status: 'unauthenticated' });
      }
    });

    return () => unsubscribe();
  }, [auth]);

  return state;
};
