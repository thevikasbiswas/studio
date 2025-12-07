
'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

interface LoginModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onOpenChange }) => {
  const auth = useAuth();

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      onOpenChange(false);
    } catch (error) {
      console.error('Error signing in with Google', error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <div className="flex flex-col items-center justify-center pt-6">
          <img 
            src="https://i.ibb.co/ML1CYgY/Chat-GPT-Image-Dec-6-2025-11-01-50-PM-1.png"
            alt="Pindown Logo" 
            className="h-14 w-auto object-contain mb-4"
            onError={(e : any) => {
              e.target.onerror = null; 
              e.target.src = "https://placehold.co/100x48/F87171/FFFFFF?text=Pindown"
            }}
          />
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center">
              Welcome to Pindown
            </DialogTitle>
            <DialogDescription className="text-center px-4 text-sm">
              Download Free AI Images & Videos, 100% Royalty-Free AI Content for Commercial Use
            </DialogDescription>
          </DialogHeader>
        </div>
        <div className="py-4 px-6 pb-8">
          <Button
            onClick={handleGoogleSignIn}
            className="w-full bg-red-600 text-white hover:bg-red-700"
          >
            Continue with Google
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LoginModal;
