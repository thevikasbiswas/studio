
'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { 
  Plus, 
  Search, 
  Download
} from 'lucide-react';
import MOCK_PINS_DATA from '@/lib/pins.json';

// Using a reliable, common video format/source for placeholders to avoid codec errors.
const RELIABLE_VIDEO_URL = "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4";

// Base Mock Data
const MOCK_PINS = MOCK_PINS_DATA.map(pin => ({
  ...pin,
  // Ensure videos in mock data use a reliable source if needed
  imageUrl: pin.mediaType === 'video' ? RELIABLE_VIDEO_URL : pin.imageUrl,
}))


const getInitialPins = () => {
    let allPins = [...MOCK_PINS];
    if (typeof window !== 'undefined') {
        try {
            const userPins = JSON.parse(localStorage.getItem('userPins') || '[]');
            // Prepend user pins so they appear first
            allPins = [...userPins, ...allPins];
        } catch (error) {
            console.error("Failed to parse user pins from localStorage", error);
        }
    }
    
    // Duplicate MOCK_PINS to create a large dataset for infinite scroll simulation
    const BASE_PINS = [...allPins];
    const ALL_PINS_DATA = [];
    const NUM_DUPLICATES = 5; 
    for (let i = 0; i < NUM_DUPLICATES; i++) {
      ALL_PINS_DATA.push(...BASE_PINS.map(pin => ({
        ...pin,
        id: `${pin.id}-${i}`,
        title: i > 0 ? `${pin.title}` : pin.title,
      })));
    }
    return ALL_PINS_DATA;
}


const PinCard = ({ pin }) => {
  const [hovered, setHovered] = useState(false);
  const videoRef = useRef(null);
  
  const handleDownload = (e) => {
    e.preventDefault(); // Stop Link navigation
    e.stopPropagation(); // Stop Link navigation

    const fileExtension = pin.mediaType === 'video' ? '.mp4' : '.jpg';
    const filename = `${pin.title.replace(/\s+/g, '_')}${fileExtension}`;

    const link = document.createElement('a');
    link.href = pin.imageUrl;
    link.download = filename; 
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    console.log(`Download triggered for: ${filename}`);
  };

  const handleMouseEnter = () => {
    setHovered(true);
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
    if (pin.mediaType === 'video' && videoRef.current) {
      videoRef.current.pause();
    }
  };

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
        className={`w-full object-cover`}
        style={{ display: 'block' }}
      />
    );
  };

  return (
    <Link href={`/pin/${pin.id.split('-')[0]}`} passHref>
      <div 
        className="mb-4 relative break-inside-avoid rounded-2xl overflow-hidden cursor-pointer group" 
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <MediaElement />

        {hovered && (
          <div className="absolute inset-0 bg-black/40 transition-opacity duration-200 p-3">
            <div className="flex justify-end">
              <button 
                className="bg-red-600 text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-red-700 transition-colors shadow-lg"
                onClick={handleDownload} 
                title={`Download ${pin.mediaType === 'video' ? 'Video' : 'Image'}`}
              >
                <Download size={20} />
              </button>
            </div>
          </div>
        )}
      </div>
    </Link>
  );
};

const INITIAL_LOAD_COUNT = 15;
const BATCH_SIZE = 10;

export default function HomePage() {
  const [allPins, setAllPins] = useState([]);
  const [pinsToDisplay, setPinsToDisplay] = useState([]);
  const [pinsForInfiniteScroll, setPinsForInfiniteScroll] = useState([]);

  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const pinsLoadedCount = useRef(0);
  const [searchQuery, setSearchQuery] = useState('');
  
  useEffect(() => {
    const pinsData = getInitialPins();
    setAllPins(pinsData);
    setPinsForInfiniteScroll(pinsData);
    setPinsToDisplay(pinsData.slice(0, INITIAL_LOAD_COUNT));
    pinsLoadedCount.current = INITIAL_LOAD_COUNT;
    if (pinsData.length <= INITIAL_LOAD_COUNT) {
        setHasMore(false);
    }
  }, []);


  const loadMorePins = useCallback(() => {
    if (loading || !hasMore || searchQuery) return;

    setLoading(true);
    
    setTimeout(() => {
      const start = pinsLoadedCount.current;
      const end = start + BATCH_SIZE;
      const newPins = pinsForInfiniteScroll.slice(start, end);

      if (newPins.length === 0) {
        setHasMore(false);
      } else {
        setPinsToDisplay(prevPins => [...prevPins, ...newPins]);
        pinsLoadedCount.current = end;
      }
      
      setLoading(false);
    }, 800);
  }, [loading, hasMore, pinsForInfiniteScroll, searchQuery]);

  const handleScroll = useCallback((e) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;
    
    const isNearBottom = scrollTop + clientHeight >= scrollHeight - 500;

    if (isNearBottom) {
      loadMorePins();
    }
  }, [loadMorePins]); 


  useEffect(() => {
    const performSearch = () => {
      if (searchQuery.trim() === '') {
        // Reset to initial infinite scroll state
        pinsLoadedCount.current = INITIAL_LOAD_COUNT;
        setPinsForInfiniteScroll(allPins);
        setPinsToDisplay(allPins.slice(0, INITIAL_LOAD_COUNT));
        setHasMore(allPins.length > INITIAL_LOAD_COUNT);
      } else {
        const lowerCaseQuery = searchQuery.toLowerCase();
        const filtered = allPins.filter(pin => {
          const titleMatch = pin.title.toLowerCase().includes(lowerCaseQuery);
          const descriptionMatch = pin.description.toLowerCase().includes(lowerCaseQuery);
          const tagsMatch = pin.tags.some(tag => tag.toLowerCase().includes(lowerCaseQuery));
          return titleMatch || descriptionMatch || tagsMatch;
        });
        setPinsToDisplay(filtered);
        setHasMore(false); // Disable infinite scroll during search
      }
    };
    
    const debounceTimer = setTimeout(performSearch, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchQuery, allPins]);


  return (
    <div className="flex h-screen w-full bg-white font-sans text-gray-900 overflow-hidden">
      
      <main 
        className="flex-1 h-full overflow-y-auto" 
        onScroll={handleScroll}
      >
        
        <header className="sticky top-0 z-40 bg-white p-4">
          
          <div className="flex items-center gap-4 w-full">
            
            <div className="w-32 h-14 flex items-center justify-center cursor-pointer flex-shrink-0">
              <img 
                src="https://i.ibb.co/ML1CYgY/Chat-GPT-Image-Dec-6-2025-11-01-50-PM-1.png"
                alt="Clipik Logo" 
                className="h-12 w-auto object-contain"
                onError={(e) => {
                  e.target.onerror = null; 
                  e.target.src = "https://placehold.co/100x48/F87171/FFFFFF?text=Clipik"
                }}
              />
              <div className="hidden h-14 items-center justify-center text-red-600 font-extrabold text-xl tracking-tighter italic leading-none" style={{display: 'none'}}>
                Clipik
              </div>
            </div>

            <div className="flex-1 bg-gray-100 hover:bg-gray-200 transition-colors h-12 rounded-full flex items-center px-4 gap-3">
              <Search className="text-gray-500" size={20} />
              <input 
                type="text" 
                placeholder="Search" 
                className="bg-transparent border-none outline-none w-full text-base placeholder-gray-500 font-normal"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
          </div>
        </header>

        <div className="px-4 pb-12">
          <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 space-y-4">
            {pinsToDisplay.map((pin) => (
              <PinCard key={pin.id} pin={pin} />
            ))}
          </div>

          {searchQuery && pinsToDisplay.length === 0 && (
             <div className="py-8 text-center text-gray-500">
                No results found for &quot;{searchQuery}&quot;. Try a different keyword.
             </div>
          )}
          
          {loading && (
            <div className="py-8 flex justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-4 border-red-600 border-t-transparent"></div>
            </div>
          )}
          
          {!hasMore && !searchQuery && (
            <div className="py-8 text-center text-gray-500 text-sm italic">
              — You've reached the end of the Clipik feed. —
            </div>
          )}
        </div>

      </main>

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
