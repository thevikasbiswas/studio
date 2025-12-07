
'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Copy } from 'lucide-react';
import { useToast } from './ui/use-toast';

// Define the structure of a Pin
interface Pin {
  id: string;
  title: string;
}

interface ShareDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  pin: Pin;
  toast: ReturnType<typeof useToast>['toast'];
}

// Inline SVGs for social icons
const WhatsAppIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="28"
    height="28"
    viewBox="0 0 24 24"
    fill="none"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M18.4 5.6A10.3 10.3 0 0 0 12 1.7C5.8 1.7 0.9 6.6 0.9 12.8c0 2.1 0.6 4.2 1.7 6l-1.8 6.5 6.7-1.7c1.8 1 3.8 1.6 5.9 1.6h.1c6.2 0 11.1-4.9 11.1-11.1 0-2.8-1-5.4-2.8-7.2zM12 23.2h-.1c-1.9 0-3.8-.5-5.5-1.5L2 22.9l1.2-4.4c-1.2-1.7-1.9-3.8-1.9-5.9C1.3 7 6.2 2.1 12.4 2.1c3.1 0 6 1.2 8.2 3.4s3.4 5.1 3.4 8.2c0 6.2-4.9 11.1-11.1 11.1v-1.6z"
      fill="#fff"
    />
    <path
      d="M19.6 4.4A11.9 11.9 0 0 0 12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12h.01c4.2 0 7.9-2.1 10-5.4A11.9 11.9 0 0 0 19.6 4.4z"
      fill="#25D366"
    />
    <path
      d="m17.5 14.3c-.2-.1-1.2-.6-1.4-.7s-.4-.1-.5.1c-.2.2-.5.7-.7.8s-.3.2-.5.1a5.8 5.8 0 0 1-3.3-3c-.4-.7-.8-1.5-.9-1.8s0-.4.1-.5c.1-.1.3-.3.4-.4.1-.1.2-.2.3-.4.1-.2 0-.3 0-.5C11 7.4 9.6 4 9.4 3.5s-.3-.4-.5-.4h-.5c-.2 0-.4.1-.6.3s-.7.7-.7 1.7.7 2.8 1.7 4.1c1.2 1.5 2.6 3.2 5 4.3.6.3 1.1.4 1.5.4.7 0 1.2-.5 1.4-1 .2-.6.2-1.1.1-1.2s-.2-.2-.4-.3z"
      fill="#fff"
    />
  </svg>
);

const FacebookIcon = () => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="28" 
        height="28" 
        viewBox="0 0 24 24"
    >
      <circle cx="12" cy="12" r="12" fill="#1877F2"/>
      <path d="M13.59 21.5v-7.95h2.66l.4-3.1h-3.06V8.4c0-.9.25-1.51 1.54-1.51h1.64V4.13c-.28-.04-.84-.13-1.9-.13-1.93 0-3.25 1.18-3.25 3.34v2.29H7.5v3.1h2.13v7.95h4.05z" fill="#FFF"/>
    </svg>
);

const XIcon = () => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="28" 
        height="28" 
        viewBox="0 0 24 24" 
        fill="currentColor">
        <rect width="24" height="24" rx="12" fill="#000000"/>
        <path d="M16.99 7.707l-2.838 4.028 3.25 4.609h-3.018l-1.928-2.73-2.22 2.73H7l3.05-4.32-3.41-4.04h3.11l1.64 2.37 1.9-2.37h3.61zm-1.25 7.64h.69l-4.88-6.96h-.78l4.97 6.96z" fill="#FFFFFF"/>
    </svg>
)


const ShareDialog: React.FC<ShareDialogProps> = ({ isOpen, onOpenChange, pin, toast }) => {
  if (!pin) return null;

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/download/${pin.id}` : '';
  const shareText = `Check out this pin: ${pin.title}`;

  const shareOptions = [
    {
      name: 'Copy Link',
      icon: <Copy size={28} />,
      action: () => {
        navigator.clipboard.writeText(shareUrl).then(() => {
            toast({
              title: "Copied!",
              description: "Link copied to clipboard.",
            });
        }).catch(err => {
          console.error('Failed to copy: ', err);
            toast({
              variant: "destructive",
              title: "Oops!",
              description: "Failed to copy link.",
            });
        });
        onOpenChange(false);
      },
    },
    {
      name: 'WhatsApp',
      icon: <WhatsAppIcon />,
      action: () => {
        window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`, '_blank');
        onOpenChange(false);
      },
    },
    {
      name: 'Facebook',
      icon: <FacebookIcon />,
      action: () => {
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank');
        onOpenChange(false);
      },
    },
    {
      name: 'X',
      icon: <XIcon />,
      action: () => {
        window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`, '_blank');
        onOpenChange(false);
      },
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="text-xl font-bold text-center">Share this Pin</DialogTitle>
        </DialogHeader>
        <div className="p-6 pt-2">
          <div className="grid grid-cols-4 gap-4">
            {shareOptions.map((option) => (
              <div key={option.name} className="flex flex-col items-center gap-2">
                <Button
                  variant="outline"
                  className="w-16 h-16 rounded-full bg-gray-100 hover:bg-gray-200 border-none flex items-center justify-center p-0"
                  onClick={option.action}
                  aria-label={`Share via ${option.name}`}
                >
                  {option.icon}
                </Button>
                <span className="text-xs font-medium text-gray-700">{option.name}</span>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareDialog;
