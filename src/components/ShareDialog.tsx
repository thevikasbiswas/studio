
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
  slug: string;
  title: string;
}

interface ShareDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  pin: Pin;
  toast: ReturnType<typeof useToast>['toast'];
  onShared: () => void;
}

// Inline SVGs for social icons
const WhatsAppIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
        <path d="M16.75 13.96c.25.41.41.83.41 1.3c0 .41-.08.83-.25 1.22c-.17.41-.42.75-.75 1.02c-.33.25-.75.41-1.22.41h-.08c-.5 0-1-.08-1.5-.25c-.5-.17-1-.42-1.5-.75c-.5-.33-1-.75-1.5-1.22c-.5-.5-1-1-1.5-1.5c-.42-.5-.75-1-1.02-1.5c-.25-.5-.41-1-.41-1.5c0-.5.08-1,.25-1.5c.17-.5.42-.92.75-1.22c.33-.33.75-.5 1.22-.5h.08c.5 0 .92.08 1.3.25c.41.17.75.42 1.02.75l.25.41c.17.25.25.5.25.83c0 .25-.08.5-.25.75l-.5.83c-.08.17-.17.25-.25.33c-.08.08-.17.17-.25.17c-.08.08-.17 0-.25-.08c-.08-.08-.17-.17-.25-.25c-.17-.17-.33-.33-.5-.5c-.17-.17-.42-.42-.67-.67c-.25-.25-.5-.5-.75-.67c-.25-.17-.5-.25-.75-.25c-.25,0-.5,.08-.67,.25c-.17,.17-.25,.33-.25,.58c0,.17,.08,.42,.25,.67c.17,.25,.42,.58,.75,.92c.33,.33,.67,.67,1.02,1.02c.33,.33,.67,.58,1.02,.75c.33,.17,.67,.25,1.02,.25h.08c.5,0,.92-.17,1.22-.42c.33-.25,.58-.58,.75-.92c.17-.33,.25-.67,.25-1.02c0-.33-.08-.67-.25-1.02l-.41-1.02c-.17-.25-.25-.5-.25-.75c0-.33,.08-.58,.25-.75c.17-.17,.42-.25,.75-.25h.58c.41,0,.83,.17,1.14,.41c.33,.25,.58,.58,.75,.92c.17,.33,.25,.75,.25,1.22c0,.41-.08,.83-.25,1.22c-.17,.41-.42,.75-.75,1.02c-.33,.25-.75,.41-1.22,.41h-1.5c-1.33,0-2.58-.33-3.75-1c-1.17-.67-2.17-1.5-3-2.5c-.83-1-1.5-2.08-2.08-3.25c-.58-1.17-.92-2.42-.92-3.75v-1.22c0-.58,.17-1.17,.5-1.67c.33-.5,.75-.92,1.22-1.22c.5-.33,1-.5,1.5-.5h.33c.58,0,1.17,.17,1.67,.5c.5,.33,.92,.75,1.22,1.22c.33,.5,.5,.92,.5,1.22c0,.33,0,.67-.08,1c-.08,.33-.25,.67-.41,.92l-.5,.83c-.17,.25-.25,.5-.25,.75c0,.33,.08,.58,.25,.75c.17,.17,.42,.25,.75,.25h.5c.58,0,1.17-.25,1.67-.67c.5-.42,.92-.92,1.22-1.5c.33-.58,.5-1.17,.5-1.75c0-.58-.17-1.17-.5-1.67c-.33-.5-.75-.92-1.22-1.22c-.5-.33-1-.5-1.5-.5h-1.5c-1.08,0-2.08,.25-3,.75c-.92,.5-1.75,1.17-2.5,2c-.75,.83-1.33,1.75-1.75,2.75c-.42,1-.67,2.08-.67,3.25v.75c0,1.58,.42,3.08,1.22,4.5c.83,1.42,1.83,2.67,3.08,3.75c1.25,1.08,2.58,1.92,4,2.58c1.42,.67,2.92,1,4.5,1h1.75c1.08,0,2.08-.25,3-.75c.92-.5,1.75-1.17,2.5-2c.75-.83,1.33-1.75,1.75-2.75c.42-1-0.67-2.08-0.67-3.25v-1.02c0-.58-.17-1.17-.5-1.67c-.33-.5-.75-.92-1.22-1.22c-.5-.33-1-.5-1.5-.5h-1c-.58,0-1.17,.17-1.67,.5c-.5,.33-.92,.75-1.22,1.22c-.33,.5-.5,.92-.5,1.22Z"></path>
    </svg>
);


const FacebookIcon = () => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="28" 
        height="28" 
        viewBox="0 0 24 24" 
        fill="currentColor">
        <path d="M15.12,5.32H17V2.14A26.11,26.11,0,0,0,14.26,2C11.54,2,9.68,3.66,9.68,6.7V9.5H6.5v3.89H9.68V22h3.89V13.39h3.32l.52-3.89H13.57V7.06c0-1.11.31-1.87,1.9-1.87Z"></path>
    </svg>
);


const XIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="28"
      height="28"
      viewBox="0 0 16 16"
      fill="currentColor"
    >
        <path d="M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.601.75Zm-.86 13.028h1.36L4.323 2.145H2.865l8.875 11.633Z"></path>
    </svg>
)


const ShareDialog: React.FC<ShareDialogProps> = ({ isOpen, onOpenChange, pin, toast, onShared }) => {
  if (!pin) return null;

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/download/${pin.slug}` : '';
  const shareText = `Check out this: ${pin.title}`;

  const handleShare = (shareAction: () => void) => {
    shareAction();
    onShared();
    onOpenChange(false);
  }

  const shareOptions = [
    {
      name: 'Copy Link',
      icon: <Copy size={28} />,
      action: () => handleShare(() => {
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
      }),
    },
    {
      name: 'WhatsApp',
      icon: <WhatsAppIcon />,
      action: () => handleShare(() => {
        window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`, '_blank');
      }),
    },
    {
      name: 'Facebook',
      icon: <FacebookIcon />,
      action: () => handleShare(() => {
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank');
      }),
    },
    {
      name: 'X',
      icon: <XIcon />,
      action: () => handleShare(() => {
        window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`, '_blank');
      }),
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="text-xl font-bold text-center">Share this Media</DialogTitle>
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
