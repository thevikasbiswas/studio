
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
    <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAYAAADimHc4AAAACXBIWXMAAAsTAAALEwEAmpwYAAAH50lEQVR4nO2de8yXUxzAP+/b+6JCSsncirIkJoncppClpUkkXdZiWqtUbpW2GENhmEt0sSzKZbEst0mIWMhcSnIthZguEirU+z527Ptu7971/s73/J7zPM/51fPZzvb+dc73nPP8zvnezveFnJycnJycnJycnJycsGgGdAdGAQ8DC4HlwGpgM/APsBP4Dfge+AJ4A5gGXAf0AlpmPYlSYl+gJ3Av8DFQBUQemtmYR4B+QOOsJxkipwAPAhs8LXihth2YB/QGKtmLqQSGAqtSWPT62jpgDNCIvYh9gJFyZkeBNPPLm7Q3HE9dgZUBLHhUT1sPDGEP5FDg6QAWOFI2o221YQ/hXODnABY1cmx/AAMoYSqAOzyokpuA+cDtwEDRmI4Bmsp9Uil/twY6Af2Bm0XT+cXDRkwHGlJi7A+8FmPSnwHjgI5AeUxZjgNGA+/HkOcDoDklghH0wyImuQ14CDgpQdnaApOBLUXI9xXQisA5EviyiLN2MtAiRTkPBCYAG4vQkjoQKAcXYVS9JJuWFU3FAt8luAnmvgmKxnJOaifxozjZQuFU4GvH4yiYO8Fckq86CP9KSMLX4gBgruPFHIR2dIuD0LcBZYTNaAfV2aiombsWNOdntfjnS4VLgB3KTTC2SSY0V1q4VVkKGYMLgL8V8/tdDMPUmaX8QsZSulys/IW/nrZgZ8mxYhPMuCJKndHKD61vmj6e5cqvIq4bIRTmKoM7qQR2hiiEMXfDIcr+2gEjxDKdIP2bTQ5NRdXYCROTFqRc6Wq4SNnfTfWofDMIj9MU6umvSdsG/RSL/4Kyr7EWzSlEn8sMxfyvSVKAZQqP5lGKfrpIPk9UoE0lTH/XJovca4EGSQzeQbH7Dyj6qRBfSmRpW+XsDY2JCtmNDeGdeyyDmiy1IxT9DFZMIJJmLufQaCLGVyG5Z/setIG4YQsN+riyr4UOG/A5YXKX4tfr9TI+U7FYZyuPn+0OGxAB5xAexyrk7uNzwEmWwb5TejnbOS5+BDxLmNjCria86o23PLkczihiA/4NNMO5kBpt2gpfAzVUuGaNWzqpDYiAQYTH8RaZq30FnjpZBtouaeUa2hSx+FWBGmVlYvkWkv1CHwMNtAyy2KGvCsmCcNmAWYTLcxbZTeZ1bG7zbLG6qKGfSpJXqNxqkd+86onNM5ZBjL/chWHKxV+vNOyyxHY6mI8tNm9aBunh2N9BymPoPMLnVMscTNwkcQdc5yL6vE+xAR0In6Mtc1jjYxCb48wYV8W8ftxk6XdRCaSwtFC8vInNT5ZBDi+y3zGKX8GVhM1+FvmN/RQbmxOu2IzhCsXxtiXj3FGNkWqzkWKz2jJInHTydsBflv6XyZcWIi0tshtDLTYrPbkh6mOE4iiaE+h90NYi97dpOOLiul3LJE3dtgmPBrgJNt/WJ2nkxLgaYvXl6a9RbMLUInONKuS4852nNFSRCR6bO1MKv52suA9qJmU2zCWaV/Ne7QdxI/t6kD3FIuv9PgYZnGLYsLcyF3O1POArdpE2SpDJWOVxsB2dw0nBHb3Lc0reKMUG1ARqpli+5j6WHNatEt8tJuDTQBGc74YHKiXfJ800jBuVm1CTkzlsNzEJ8wv5U9nHDvFcuhiVXSx97pQMCtLQhGbin3EOmxCJwXiD3A/t5R1a5Ni2OJQouFnxhCm1Z0ibEqq9M1yRQee7afNabTmy5umtN2z3gLfw227oLiXJ0toAk4IT1w1t2vl4pEzxk36e5GgnWQZJL36VUsWdpvCCVqadmmi0jRNJjkp5P/BPghvwkbL0znYPObLe0zDSSqLqLLHiJDbgWk/BpGKCVCqWKH7CRgNJmnIxEDVZ1tq2RMrfFOIohUruJQxZ6NWgbSILSI9yqQ063+Fd7+7aPKV7Yr6ir4EhPFFKJD/eQhOJoC1yKL6xUV60aLysvRT9fZPU44zaXFYCaeWHiqdypsQzar/tMnbFUrnQTdkaDS2V1beuIgXKRFsoJIi5JEOiUtTLZkW4pMulHHKkOPtTe91pE8iorHsKdysWv1r5PiK1bOks7oAkGKm8S7Svg7zQwyLMjlDq6MRkiLJszfqUy639X9m8kEBGCyl1xigXv8q3z0eDrU7EeEqXBooPrHYzUbVUaamokmI8p6XIYcDbDou/IItiJIMUXkCbUM0k9tuZcOireO1Su72X1T032yKYeUtQl1bit5kmRlHNL6hanHdZFslu41hwMJI5mI8oE2yJusPEJW3Ut6ckDUQTXJ+dcjp6a/kgNCXJ6lr45qjKBE2tiDgOsWrgRdEqkvCnlEsl9zmy6a7yveuYj5T6u1ifbQPwmPxDnziJuY3EKLxH+Wusr80PwbZ5OcUNiOocUSYc+SRwveT6dJOs7FaSvt5e4rS9pDzmdPliXY+Yum2nqNWZ56Tu45Bjs6e0H9P079joGsCCRCm1KrmgMz3v63JHAAsTpdBMOvnpBIhLZfT6kmmfAK6W/2jRX/67XRRIM3fMFaGW2WzqWF9/lwRkTLmWywvozeVigS7OcOGXyqWe+SVbiEstkzA5Mu/IMdXTIcxXmxMkS3ldCou+VmQ1v8SSYHqdCWyWvPjxksZnS+VwoUyceZPEMaZ5sGFr26RkwARRVYM8ZgqxWJ4pjZAvNc0JVIi+P0C+2jkSb1gh98pPYmCtkteUi8QFMkmOv46eP5CcnJycnJycnJycnBzi8h+mgYwBxjLykQAAAABJRU5ErkJggg==" alt="whatsapp--v1" width="28" height="28" />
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
