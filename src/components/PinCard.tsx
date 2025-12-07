
'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Eye, Play } from 'lucide-react';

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

export const PinCard = ({ pin }) => {
  const [hovered, setHovered] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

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

  const MediaElement = () => {
    if (pin.mediaType === 'video') {
      return (
        <div className={`w-full aspect-square flex items-center justify-center overflow-hidden`}>
          <video 
            ref={videoRef}
            src={pin.imageUrl} 
            className="w-full h-full object-cover" 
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
       <div className="w-full aspect-square overflow-hidden">
        <img 
            src={pin.imageUrl} 
            alt={pin.title}
            className={`w-full h-full object-cover`}
            style={{ display: 'block' }}
        />
       </div>
    );
  };

  return (
    <Link href={`/download/${pin.id}`} passHref>
      <div 
        className="relative break-inside-avoid rounded-2xl overflow-hidden cursor-pointer group" 
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <MediaElement />

        {pin.mediaType === 'video' && !hovered && (
           <div className="absolute inset-0 flex items-center justify-center bg-black/20 pointer-events-none transition-opacity duration-300">
            <Play className="text-white h-8 w-8" fill="white" />
          </div>
        )}

        {hovered && (
          <div className="absolute inset-0 bg-black/40 transition-opacity duration-200 p-3 flex flex-col justify-center items-center">
             <div className="flex items-center justify-center text-white font-semibold">
                <Eye size={18} className="mr-2" />
                <span>{formatNumber(pin.viewCount || 0)}</span>
             </div>
          </div>
        )}
      </div>
    </Link>
  );
};
