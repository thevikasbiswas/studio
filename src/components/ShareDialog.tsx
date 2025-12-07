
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
    <path fill-rule="evenodd" clip-rule="evenodd" d="M12 24C18.6274 24 24 18.6274 24 12C24 5.37258 18.6274 0 12 0C5.37258 0 0 5.37258 0 12C0 18.6274 5.37258 24 12 24Z" fill="#25D366"/>
    <path fill-rule="evenodd" clip-rule="evenodd" d="M19.2319 4.84375C17.2023 2.82397 14.6976 1.6875 11.9999 1.6875C6.30752 1.6875 1.6875 6.30752 1.6875 12C1.6875 14.708 2.81643 17.2255 4.82397 19.248L3.375 22.3125L6.55554 20.8988C8.51343 22.6329 11.0478 23.5855 13.7513 23.2384C19.4437 22.4222 23.218 17.2189 22.3125 11.5151C21.7371 8.08643 20.443 5.48054 19.2319 4.84375ZM11.9999 20.5875C9.75471 20.5875 7.55627 19.7212 5.86877 18.1762L5.61377 17.9287L3.92627 18.3337L4.34627 16.6837L4.08377 16.4212C2.56495 14.7431 1.76239 12.5694 1.7625 10.275C1.7625 6.2794 4.99518 3.04688 9 3.04688C10.9841 3.04688 12.8716 3.8294 14.3438 5.28938C15.8159 6.74938 16.6023 8.63685 16.6023 10.625C16.6023 14.6168 13.3658 17.8594 9.375 17.8594C10.5843 20.5875 11.9999 20.5875 11.9999 20.5875Z" fill="white"/>
    <path d="M14.6119 12.3063C14.4713 12.6375 13.6701 13.0182 13.1976 13.2375C12.7251 13.4569 12.1801 13.4907 11.9438 13.4026C11.7076 13.3144 10.9838 13.0838 10.125 12.2531C9.10002 11.2669 8.44127 10.1063 8.28377 9.83753C8.12627 9.56878 8.28752 9.36378 8.42627 9.22503C8.54627 9.10503 8.69627 8.92878 8.81252 8.79003C8.92877 8.65128 8.97377 8.54628 9.06002 8.37003C9.14627 8.19378 9.06002 8.04378 8.99252 7.90503C8.92502 7.76628 8.45252 6.54378 8.25002 6.09003C8.04752 5.63628 7.84127 5.66628 7.69127 5.66253C7.55627 5.65878 7.37627 5.65878 7.20002 5.65878C7.02377 5.65878 6.75377 5.72253 6.52127 5.95878C6.28877 6.19503 5.69627 6.72003 5.69627 7.78128C5.69627 8.84253 6.54752 9.84003 6.66002 9.97878C6.77252 10.1175 8.16752 12.4201 10.4138 13.3126C12.2175 14.0176 12.6601 13.8301 13.1101 13.7813C13.5601 13.7326 14.5051 13.1738 14.6926 12.6038C14.8801 12.0338 14.8801 11.5576 14.8126 11.4451C14.7451 11.3326 14.6119 12.3063 14.6119 12.3063Z" fill="white"/>
  </svg>
);

const FacebookIcon = () => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="28" 
        height="28" 
        viewBox="0 0 24 24"
    >
        <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm3.033 7.955h-1.638c-.33 0-.58.25-.58.58v1.275h2.218l-.29 2.218H12.815V19.5H9.46V12.028H7.5V9.81h1.96V8.22c0-1.63 1.32-2.95 2.95-2.95h1.663v2.685z" fill="#1877F2"/>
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
