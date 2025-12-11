
'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Eye, Trash2, Play, Pencil, Heart, Send, ArrowDownToLine, ExternalLink } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import ConfirmationDialog from './ConfirmationDialog';
import { Button } from './ui/button';

const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    const millions = num / 1000000;
    return millions.toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (num >= 1000) {
    const thousands = num / 1000;
    return thousands.toFixed(1).replace(/\.0$/, '') + 'k';
  }
  return num.toString();
};

export const AdminPinCard = ({ pin, onPinDeleted, onEdit, userRole, loggedInUploaderId }) => {
  const [hovered, setHovered] = useState(false);
  const [isDeleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  const handleMouseEnter = () => {
    setHovered(true);
    
    if (pin.mediaType === 'video' && videoRef.current) {
      setTimeout(() => {
        videoRef.current?.play().catch(error => {
          if (error.name !== 'NotAllowedError') {
            console.error("Video playback error:", error);
          }
        });
      }, 100); 
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    if (pin.mediaType === 'video' && videoRef.current) {
      videoRef.current.pause();
    }
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteConfirmOpen(true);
  };

  const handleEditClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onEdit();
  };

  const handleDeleteConfirm = () => {
    const allPins = JSON.parse(localStorage.getItem('userPins') || '[]');
    const updatedPins = allPins.filter(p => p.id !== pin.id);
    localStorage.setItem('userPins', JSON.stringify(updatedPins));
    toast({
      title: "Media Deleted",
      description: "The media has been permanently removed.",
    });
    onPinDeleted(pin.id);
  };
  
  const MediaElement = () => {
    if (pin.mediaType === 'video') {
      return (
        <div className={`w-full flex items-center justify-center overflow-hidden`}>
          <video 
            ref={videoRef}
            src={pin.imageUrl} 
            className="w-full h-full object-cover transition-transform duration-5000 ease-in-out group-hover:scale-105" 
            preload="auto"
            loop 
            muted 
            playsInline
            style={{ display: 'block' }}
            onError={(e) => {
              console.error("Video loading failed:", (e.target as HTMLVideoElement).error, (e.target as HTMLVideoElement).src);
            }}
          />
        </div>
      );
    }
    
    return (
      <img 
        src={pin.imageUrl} 
        alt={pin.title}
        className={`w-full object-cover transition-transform duration-5000 ease-in-out group-hover:scale-105`}
        style={{ display: 'block' }}
      />
    );
  };

  const canManage = userRole === 'superadmin' || pin.uploaderId === loggedInUploaderId;

  return (
    <>
    <ConfirmationDialog
        isOpen={isDeleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleDeleteConfirm}
        title="Delete Media"
        description="Are you sure you want to permanently delete this media? This action cannot be undone."
      />
    <div 
        className="relative break-inside-avoid rounded-2xl overflow-hidden group" 
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
    >
        <Link href={`/download/${pin.slug}`}>
          <div className="cursor-pointer"><MediaElement /></div>
        </Link>

        {pin.mediaType === 'video' && !hovered && (
           <div className="absolute inset-0 flex items-center justify-center bg-black/20 pointer-events-none transition-opacity duration-300">
            <Play className="text-white h-8 w-8" fill="white" />
          </div>
        )}
        
        {hovered && (
          <div className="absolute inset-0 bg-black/30 transition-opacity duration-200 p-3 flex flex-col justify-between">
             <div className="w-full flex justify-end">
                <div className="flex items-center gap-2 pointer-events-auto">
                    <Link href={`/download/${pin.slug}`} target="_blank" passHref>
                      <Button
                          asChild
                          variant="ghost"
                          size="icon"
                          className="p-2 bg-black/50 hover:bg-green-600/70 rounded-full text-white hover:text-white transition-colors h-8 w-8"
                          aria-label="Preview media"
                      >
                          <span><ExternalLink size={16} /></span>
                      </Button>
                    </Link>
                    {canManage && (
                      <>
                        <Button
                            onClick={handleEditClick}
                            variant="ghost"
                            size="icon"
                            className="p-2 bg-black/50 hover:bg-blue-600/70 rounded-full text-white hover:text-white transition-colors h-8 w-8"
                            aria-label="Edit media"
                            >
                            <Pencil size={16} />
                        </Button>
                        <Button
                            onClick={handleDeleteClick}
                            variant="ghost"
                            size="icon"
                            className="p-2 bg-black/50 hover:bg-red-600/70 rounded-full text-white hover:text-white transition-colors h-8 w-8"
                            aria-label="Delete media"
                            >
                            <Trash2 size={16} />
                        </Button>
                      </>
                    )}
                </div>
             </div>
             
             <div className="absolute bottom-3 left-3 right-3">
                 <div className="flex items-center justify-evenly gap-4 text-white text-xs font-semibold bg-black/50 rounded-lg px-4 py-2">
                    <div className="flex items-center gap-1.5">
                        <Eye size={14} />
                        <span>{formatNumber(pin.viewCount || 0)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Heart size={14} />
                        <span>{formatNumber(pin.likes || 0)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Send size={14} />
                        <span>{formatNumber(pin.shares || 0)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <ArrowDownToLine size={14} />
                        <span>{formatNumber(pin.downloads || 0)}</span>
                    </div>
                 </div>
            </div>
          </div>
        )}
    </div>
    </>
  );
};
