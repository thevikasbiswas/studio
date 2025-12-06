
'use client';

import { useState, useEffect, useMemo } from 'react';
import { onSnapshot, type Query, type DocumentData, type QuerySnapshot } from 'firebase/firestore';

interface CollectionState<T> {
  data: T[] | null;
  isLoading: boolean;
  error: Error | null;
}

export const useCollection = <T extends DocumentData>(
  query: Query<T> | null
): CollectionState<T> => {
  const [state, setState] = useState<CollectionState<T>>({
    data: null,
    isLoading: true,
    error: null,
  });

  // Memoize the query path to prevent re-running the effect on every render.
  const queryPath = useMemo(() => query?.path, [query]);

  useEffect(() => {
    if (!query) {
      setState({ data: [], isLoading: false, error: null });
      return;
    }

    const unsubscribe = onSnapshot(
      query,
      (snapshot: QuerySnapshot<T>) => {
        const data: T[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setState({ data, isLoading: false, error: null });
      },
      (error) => {
        console.error("Error fetching collection: ", error);
        setState({ data: null, isLoading: false, error });
      }
    );

    return () => unsubscribe();
  }, [queryPath]);


  return state;
};
