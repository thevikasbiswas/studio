
'use client';

import {
  ref,
  uploadBytes,
  getDownloadURL,
  getStorage,
} from 'firebase/storage';
import {
  collection,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { getFirebase } from '..';

interface ImagePostData {
  title: string;
  description: string;
  tags: string[];
  ownerId: string;
}

export const uploadImageAndCreatePost = async (
  file: File,
  postData: ImagePostData
) => {
  const { firestore } = getFirebase();
  const storage = getStorage();

  if (!firestore) throw new Error('Firestore not initialized');

  // 1. Upload the file to Firebase Storage
  const filePath = `images/${postData.ownerId}/${Date.now()}-${file.name}`;
  const storageRef = ref(storage, filePath);
  const uploadResult = await uploadBytes(storageRef, file);
  const imageUrl = await getDownloadURL(uploadResult.ref);

  // 2. Create a new document in the 'images' collection in Firestore
  const imageDoc = {
    ...postData,
    imageUrl,
    createdAt: serverTimestamp(),
    likesCount: 0,
    downloadsCount: 0,
    status: 'approved', // Default to approved for now
  };

  const docRef = await addDoc(collection(firestore, 'images'), imageDoc);
  return { id: docRef.id, ...imageDoc };
};
