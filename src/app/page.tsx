'use client';

import React, { useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { 
  Plus, 
  Search, 
  Download
} from 'lucide-react';

// Using a reliable, common video format/source for placeholders to avoid codec errors.
const RELIABLE_VIDEO_URL = "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4";

// Base Mock Data
const MOCK_PINS = [
  {
    id: 1,
    title: "Krishna Art",
    imageUrl: "https://images.unsplash.com/photo-1583089892943-e02e5b017b6a?auto=format&fit=crop&q=80&w=600",
    height: "h-96", // Tall
    color: "bg-blue-900",
    mediaType: 'image'
  },
  {
    id: 2,
    title: "Purple Icon App Video (Reel)",
    imageUrl: RELIABLE_VIDEO_URL, 
    height: "h-[480px]", // <-- Reel Size (Ultra Tall)
    color: "bg-purple-200",
    mediaType: 'video' 
  },
  {
    id: 3,
    title: "Client Roadmap",
    imageUrl: "https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&q=80&w=600",
    height: "h-72",
    color: "bg-blue-800",
    mediaType: 'image'
  },
  {
    id: 4,
    title: "Wood Octopus",
    imageUrl: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=600",
    height: "h-80", // Tall
    color: "bg-orange-100",
    mediaType: 'image'
  },
  {
    id: 5,
    title: "Blue Landscape",
    imageUrl: "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?auto=format&fit=crop&q=80&w=600",
    height: "h-48", // Short landscape
    color: "bg-blue-300",
    mediaType: 'image'
  },
  {
    id: 6,
    title: "Traveller Poster Video (Reel)",
    imageUrl: RELIABLE_VIDEO_URL, 
    height: "h-[480px]", // <-- Reel Size (Ultra Tall)
    color: "bg-teal-600",
    mediaType: 'video' 
  },
  {
    id: 7,
    title: "Classic T-Shirt Gym",
    imageUrl: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&q=80&w=600",
    height: "h-96",
    color: "bg-gray-800",
    mediaType: 'image'
  },
  {
    id: 8,
    title: "Industrial Ceiling",
    imageUrl: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=600",
    height: "h-80",
    color: "bg-gray-200",
    mediaType: 'image'
  },
  {
    id: 9,
    title: "Planters LED",
    imageUrl: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&q=80&w=600",
    height: "h-88",
    color: "bg-green-900",
    mediaType: 'image'
  },
  {
    id: 10,
    title: "Business Card Mockup",
    imageUrl: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=600",
    height: "h-64",
    color: "bg-white",
    mediaType: 'image'
  },
  {
    id: 11,
    title: "Abstract Art",
    imageUrl: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=600",
    height: "h-72",
    color: "bg-pink-200",
    mediaType: 'image'
  },
  {
    id: 12,
    title: "Minimal Interior",
    imageUrl: "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&q=80&w=600",
    height: "h-96",
    color: "bg-white",
    mediaType: 'image'
  },
   {
    id: 13,
    title: "Forest Walk",
    imageUrl: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=600",
    height: "h-64",
    color: "bg-green-800",
    mediaType: 'image'
  },
  {
    id: 14,
    title: "Modern Architecture",
    imageUrl: "https://images.unsplash.com/photo-1486325212027-8081e485255e?auto=format&fit=crop&q=80&w=600",
    height: "h-80",
    color: "bg-blue-100",
    mediaType: 'image'
  }
];

// Duplicate MOCK_PINS 5 times to create a large dataset for infinite scroll simulation
const BASE_PINS = [...MOCK_PINS];
const ALL_PINS = [];
const NUM_DUPLICATES = 5; 
for (let i = 0; i < NUM_DUPLICATES; i++) {
  ALL_PINS.push(...BASE_PINS.map(pin => ({
    ...pin,
    // Ensure unique IDs across all duplicated items
    id: pin.id + i * BASE_PINS.length,
    title: `${pin.title} (Page ${i + 1})`
  })));
}

const PinCard = ({ pin }) => {
  const [hovered, setHovered] = useState(false);
  const videoRef = useRef(null);
  
  // Implemented actual file download logic
  const handleDownload = () => {
    // Determine the correct file extension
    const fileExtension = pin.mediaType === 'video' ? '.mp4' : '.jpg';
    
    // Create a user-friendly filename (replace spaces with underscores)
    const filename = `${pin.title.replace(/\s+/g, '_')}${fileExtension}`;

    // Create a temporary link element
    const link = document.createElement('a');
    link.href = pin.imageUrl;
    link.download = filename; // This attribute forces download and sets the file name
    
    // Programmatically click the link
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    console.log(`Download triggered for: ${filename}`);
  };

  const handleMouseEnter = () => {
    setHovered(true);
    // If it's a video, attempt to play it on hover
    if (pin.mediaType === 'video' && videoRef.current) {
      setTimeout(() => {
        videoRef.current.play().catch(error => {
          if (error.name !== 'NotAllowedError') {
            console.error("Video playback error:", error);
          }
        });
      }, 100); 
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    // If it's a video, pause it on mouse out
    if (pin.mediaType === 'video' && videoRef.current) {
      videoRef.current.pause();
    }
  };

  const MediaElement = () => {
    const heightClass = pin.height;

    if (pin.mediaType === 'video') {
      return (
        <div className={`w-full ${heightClass} flex items-center justify-center overflow-hidden`}>
          <video 
            ref={videoRef} // Attach ref here
            src={pin.imageUrl} 
            className="w-full h-full object-cover" 
            preload="auto"
            loop 
            muted 
            playsInline
            style={{ display: 'block' }}
            onError={(e) => {
              console.error("Video loading failed:", e.target.error, e.target.src);
            }}
          />
        </div>
      );
    }
    
    return (
      <img 
        src={pin.imageUrl} 
        alt={pin.title}
        className={`w-full ${heightClass} object-cover`}
        style={{ display: 'block' }}
      />
    );
  };

  return (
    <div 
      // Changed cursor-zoom-in to cursor-default (arrow)
      className="mb-4 relative break-inside-avoid rounded-2xl overflow-hidden cursor-default group" 
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Media Element (Image or Video) */}
      <MediaElement />

      {/* Hover Overlay: Only shows the download button */}
      {hovered && (
        <div className="absolute inset-0 bg-black/40 transition-opacity duration-200 p-3">
          
          {/* Download Button (Top Right) */}
          <div className="flex justify-end">
            <button 
              // Added cursor-pointer (hyperlink finger) explicitly
              className="bg-red-600 text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-red-700 transition-colors shadow-lg cursor-pointer"
              onClick={handleDownload} 
              title={`Download ${pin.mediaType === 'video' ? 'Video' : 'Image'}`}
            >
              <Download size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Configuration for infinite scroll
const INITIAL_LOAD_COUNT = 15;
const BATCH_SIZE = 10;

export default function HomePage() {
  const [pins, setPins] = useState(ALL_PINS.slice(0, INITIAL_LOAD_COUNT));
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(ALL_PINS.length > INITIAL_LOAD_COUNT);
  const pinsLoadedCount = useRef(INITIAL_LOAD_COUNT);
  // Removed isAdmin state and related toggle logic.

  const loadMorePins = useCallback(() => {
    // Prevent multiple simultaneous loads or loading if no more content exists
    if (loading || !hasMore) return;

    setLoading(true);
    
    // Simulate network delay for fetching new data
    setTimeout(() => {
      const start = pinsLoadedCount.current;
      const end = start + BATCH_SIZE;
      const newPins = ALL_PINS.slice(start, end);

      if (newPins.length === 0) {
        setHasMore(false);
      } else {
        setPins(prevPins => [...prevPins, ...newPins]);
        pinsLoadedCount.current = end;
      }
      
      setLoading(false);
    }, 800); // 800ms delay to clearly show the loading spinner
  }, [loading, hasMore]);

  const handleScroll = useCallback((e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    
    // Trigger load when the user scrolls within 500px of the bottom
    const isNearBottom = scrollTop + clientHeight >= scrollHeight - 500;

    if (isNearBottom) {
      loadMorePins();
    }
  }, [loadMorePins]); 

  return (
    <div className="flex h-screen w-full bg-white font-sans text-gray-900 overflow-hidden">
      
      {/* --- Main Content Area (Scrollable) --- */}
      <main 
        className="flex-1 h-full overflow-y-auto" 
        onScroll={handleScroll} // Attach scroll handler here
      >
        
        {/* Sticky Header - Contains Logo and Full-Width Search Bar */}
        <header className="sticky top-0 z-40 bg-white p-4">
          
          {/* Top Bar: Logo and Search */}
          <div className="flex items-center gap-4 w-full">
            
            {/* Logo - Size h-12, container w-32 h-14, centered */}
            <div className="w-32 h-14 flex items-center justify-center cursor-pointer flex-shrink-0">
              {/* Logo source updated to the new URL */}
              <img 
                src="https://i.ibb.co/ML1CYgY/Chat-GPT-Image-Dec-6-2025-11-01-50-PM-1.png"
                alt="Clipik Logo" 
                className="h-12 w-auto object-contain"
                // Fallback to text if the image asset is not available
                onError={(e) => {
                  e.target.onerror = null; 
                  e.target.src = "https://placehold.co/100x48/F87171/FFFFFF?text=Clipik"
                }}
              />
              {/* Text Fallback (hidden by default) */}
              {/* Note: The image fallback now uses a placeholder image URL instead of the text fallback to maintain layout size */}
              <div className="hidden h-14 items-center justify-center text-red-600 font-extrabold text-xl tracking-tighter italic leading-none" style={{display: 'none'}}>
                Clipik
              </div>
            </div>

            {/* The search bar takes all available space */}
            <div className="flex-1 bg-gray-100 hover:bg-gray-200 transition-colors h-12 rounded-full flex items-center px-4 gap-3">
              <Search className="text-gray-500" size={20} />
              <input 
                type="text" 
                placeholder="Search" 
                className="bg-transparent border-none outline-none w-full text-base placeholder-gray-500 font-normal"
              />
            </div>
            
          </div>
        </header>

        {/* Masonry Grid Content */}
        <div className="px-4 pb-12">
          <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 space-y-4">
            {/* Render items from the state */}
            {pins.map((pin) => (
              <PinCard key={pin.id} pin={pin} />
            ))}
          </div>
          
          {/* Loading Indicator */}
          {loading && (
            <div className="py-8 flex justify-center">
              {/* Simple spinner */}
              <div className="animate-spin rounded-full h-8 w-8 border-b-4 border-red-600 border-t-transparent"></div>
            </div>
          )}
          
          {/* End of content message */}
          {!hasMore && (
            <div className="py-8 text-center text-gray-500 text-sm italic">
              — You've reached the end of the Clipik feed. —
            </div>
          )}
        </div>

      </main>

      {/* Floating Upload Button (Bottom Right - Always visible) */}
      <div className="fixed bottom-6 right-6 z-50">
        <Link href="/upload" passHref>
          <button 
              className="w-14 h-14 bg-red-600 text-white shadow-xl rounded-full flex items-center justify-center hover:bg-red-700 transition-colors"
              title="Upload Pin"
          >
            <Plus size={28} />
          </button>
        </Link>
      </div>
    </div>
  );
}
