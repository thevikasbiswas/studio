
'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Eye } from 'lucide-react';

export const PinCard = ({ pin }) => {
  const [hovered, setHovered] = useState(false);
  const [viewCount, setViewCount] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const handleMouseEnter = () => {
    setHovered(true);

    try {
        const counts = JSON.parse(localStorage.getItem('pinViewCounts') || '{}');
        const pinId = pin.id.split('-')[0];
        setViewCount(counts[pinId] || 0);
    } catch (error) {
        console.error("Failed to read view counts from localStorage", error);
    }
    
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

  const handleCardClick = () => {
    if (typeof window !== 'undefined') {
        try {
            const counts = JSON.parse(localStorage.getItem('pinViewCounts') || '{}');
            const pinId = pin.id.split('-')[0];
            counts[pinId] = (counts[pinId] || 0) + 1;
            localStorage.setItem('pinViewCounts', JSON.stringify(counts));
        } catch (error) {
            console.error("Failed to update view counts in localStorage", error);
        }
    }
  }

  const MediaElement = () => {
    if (pin.mediaType === 'video') {
      return (
        <div className={`w-full flex items-center justify-center overflow-hidden`}>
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
      <img 
        src={pin.imageUrl} 
        alt={pin.title}
        className={`w-full object-cover`}
        style={{ display: 'block' }}
      />
    );
  };

  return (
    <Link href={`/download/${pin.id.split('-')[0]}`} passHref>
      <div 
        className="relative break-inside-avoid rounded-2xl overflow-hidden cursor-pointer group" 
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleCardClick}
      >
        <MediaElement />

        {hovered && (
          <div className="absolute inset-0 bg-black/40 transition-opacity duration-200 p-3 flex flex-col justify-center items-center">
             <div className="flex items-center justify-center text-white font-semibold">
                <Eye size={18} className="mr-2" />
                <span>{viewCount.toLocaleString()}</span>
             </div>
          </div>
        )}
      </div>
    </Link>
  );
};
