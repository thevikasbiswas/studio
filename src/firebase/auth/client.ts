
'use client';

import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  type UserCredential,
} from 'firebase/auth';
import { getFirebase } from '..';
import { createUserProfile } from '../firestore/user';

const handleUserCreation = async (userCredential: UserCredential) => {
    const user = userCredential.user;
    // Check if it's a new user
    const isNewUser = userCredential.additionalUserInfo?.isNewUser;

    if (isNewUser) {
        await createUserProfile({
            uid: user.uid,
            email: user.email!,
            displayName: user.displayName,
            photoURL: user.photoURL,
        });
    }
    return userCredential;
}


export const createUserWithEmail = async (email: string, password: string) => {
  const { auth } = getFirebase();
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  return handleUserCreation(userCredential);
};

export const signInWithEmail = async (email: string, password: string) => {
  const { auth } = getFirebase();
  return signInWithEmailAndPassword(auth, email, password);
};

export const signInWithGoogle = async () => {
  const { auth } = getFirebase();
  const provider = new GoogleAuthProvider();
  const userCredential = await signInWithPopup(auth, provider);
  return handleUserCreation(userCredential);
};

export const signOut = async () => {
  const { auth } = getFirebase();
  return firebaseSignOut(auth);
};
