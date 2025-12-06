
'use client';

import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getFirebase } from '..';

interface UserProfileData {
    uid: string;
    email: string;
    displayName?: string | null;
    photoURL?: string | null;
}

export const createUserProfile = async (userData: UserProfileData) => {
    const { firestore } = getFirebase();
    if (!firestore) throw new Error('Firestore not initialized');

    const userRef = doc(firestore, 'users', userData.uid);
    const { uid, email, displayName, photoURL } = userData;

    return setDoc(userRef, {
        uid,
        email,
        displayName: displayName || email.split('@')[0],
        photoURL: photoURL || `https://i.pravatar.cc/150?u=${uid}`,
        bio: '',
        createdAt: serverTimestamp()
    }, { merge: true });
};
