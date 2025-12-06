
'use client';

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { getFirebase } from '..';

export const createUserWithEmail = async (email: string, password: string) => {
  const { auth } = getFirebase();
  return createUserWithEmailAndPassword(auth, email, password);
};

export const signInWithEmail = async (email: string, password: string) => {
  const { auth } = getFirebase();
  return signInWithEmailAndPassword(auth, email, password);
};

export const signInWithGoogle = async () => {
  const { auth } = getFirebase();
  const provider = new GoogleAuthProvider();
  return signInWithPopup(auth, provider);
};

export const signOut = async () => {
  const { auth } = getFirebase();
  return firebaseSignOut(auth);
};
