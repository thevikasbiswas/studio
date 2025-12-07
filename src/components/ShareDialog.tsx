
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
        fill="currentColor"
    >
        <path
        d="M16.75 13.96c.25.25.25.65 0 .9l-1.4 1.4c-.25.25-.65.25-.9 0l-1.3-1.3c-.25-.25-.65-.25-.9 0l-1.4 1.4c-.25.25-.65.25-.9 0l-1.4-1.4c-.25-.25-.65-.25-.9 0l-1.3 1.3c-.25.25-.65.25-.9 0l-1.4-1.4c-.25-.25-.25-.65 0-.9l1.4-1.4c.25-.25.65-.25.9 0l1.3 1.3c.25.25.65.25.9 0l1.4-1.4c.25-.25.65-.25.9 0l1.4 1.4c.25.25.65.25.9 0l1.3-1.3c.25-.25.65-.25.9 0zm-3.5-6.8c.25.25.25.65 0 .9l-1.4 1.4c-.25.25-.65.25-.9 0l-1.3-1.3c-.25-.25-.65-.25-.9 0l-1.4 1.4c-.25.25-.65.25-.9 0l-1.4-1.4c-.25-.25-.25-.65 0-.9l1.4-1.4c.25-.25.65-.25.9 0l1.3 1.3c.25.25.65.25.9 0l1.4-1.4c.25-.25.65-.25.9 0l1.4 1.4c.25.25.65.25.9 0l1.3-1.3c.25-.25.65-.25.9 0zm-3.5-6.8c.25.25.25.65 0 .9l-1.4 1.4c-.25.25-.65.25-.9 0l-1.3-1.3c-.25-.25-.65-.25-.9 0l-1.4 1.4c-.25.25-.65.25-.9 0l-1.4-1.4c-.25-.25-.25-.65 0-.9l1.4-1.4c.25-.25.65-.25.9 0l1.3 1.3c.25.25.65.25.9 0l1.4-1.4c.25-.25.65-.25.9 0l1.4 1.4c.25.25.65.25.9 0l1.3-1.3c.25-.25.65-.25.9 0zM12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"
        />
    </svg>
);


const FacebookIcon = () => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="28" 
        height="28" 
        viewBox="0 0 24 24" 
        fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5c0-2.07 1.25-3.5 3-3.5h2.5v3H14c-.55 0-1 .45-1 1v2h2.5l-.5 3h-2v6.8c4.56-.93 8-5.06 8-9.8C22 6.48 17.52 2 12 2z"></path>
    </svg>
);


const XIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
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
