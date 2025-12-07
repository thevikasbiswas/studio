
'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  Plus, 
  Search
} from 'lucide-react';
import { PinCard } from '@/components/PinCard';
import { useUser } from '@/firebase';
import LoginModal from '@/components/LoginModal';
import { Button } from '@/components/ui/button';
import UploadDialog from '@/components/UploadDialog';

const getInitialPins = () => {
    if (typeof window !== 'undefined') {
        try {
            const pins = JSON.parse(localStorage.getItem('userPins') || '[]');
            // Ensure all pins have a non-random viewCount
            return pins.map(pin => ({
                ...pin,
                viewCount: pin.viewCount || 0
            }));
        } catch (error) {
            console.error("Failed to parse user pins from localStorage", error);
        }
    }
    return [];
}

const INITIAL_LOAD_COUNT = 15;
const BATCH_SIZE = 10;

function HomePageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get('q') || '';
  const { user, isUserLoading } = useUser();
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);
  const [isUploadModalOpen, setUploadModalOpen] = useState(false);

  const [allPins, setAllPins] = useState([]);
  const [pinsToDisplay, setPinsToDisplay] = useState([]);
  const [pinsForInfiniteScroll, setPinsForInfiniteScroll] = useState([]);

  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const pinsLoadedCount = useRef(0);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  
  const fetchPins = useCallback(() => {
    setInitialLoading(true);
    const pinsData = getInitialPins();
    setAllPins(pinsData);
    setPinsForInfiniteScroll(pinsData);
    setPinsToDisplay(pinsData.slice(0, INITIAL_LOAD_COUNT));
    pinsLoadedCount.current = INITIAL_LOAD_COUNT;
    setHasMore(pinsData.length > INITIAL_LOAD_COUNT);
    setInitialLoading(false);
  }, []);

  useEffect(() => {
    fetchPins();
  }, [fetchPins]);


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

  const handleScroll = useCallback((e: React.UIEvent<HTMLElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    
    const isNearBottom = scrollTop + clientHeight >= scrollHeight - 500;

    if (isNearBottom) {
      loadMorePins();
    }
  }, [loadMorePins]); 


  useEffect(() => {
    if (initialLoading) return;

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
  }, [searchQuery, allPins, initialLoading]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // The search is already happening live, but we can update the URL
    router.push(`/?q=${encodeURIComponent(searchQuery.trim())}`, { scroll: false });
  }

  const handlePinUploaded = () => {
    fetchPins(); // Refetch all pins
  }

  const renderAuthButtons = () => {
    if (isUserLoading) {
      return <div className="w-24 h-12 flex items-center justify-center"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div></div>
    }
    if (user) {
      return (
        <Link href="/profile">
          <img src={user.photoURL || 'https://placehold.co/48x48'} alt="User profile" className="w-12 h-12 rounded-full cursor-pointer" />
        </Link>
      );
    }
    return (
      <Button onClick={() => setLoginModalOpen(true)} className="bg-red-600 text-white rounded-full px-6 py-3 text-base font-bold hover:bg-red-700 transition-colors">
        Join
      </Button>
    )
  }

  return (
    <>
      <LoginModal isOpen={isLoginModalOpen} onOpenChange={setLoginModalOpen} />
      <UploadDialog isOpen={isUploadModalOpen} onOpenChange={setUploadModalOpen} onPinUploaded={handlePinUploaded} />
      <div className="flex h-screen w-full bg-white font-sans text-gray-900 overflow-hidden">
        <main 
          className="flex-1 h-full overflow-y-auto" 
          onScroll={handleScroll}
        >
          
          <header className="sticky top-0 z-40 bg-white p-4 border-b">
            
            <div className="flex items-center gap-4 w-full">
              <Link href="/" passHref>
                <div className="w-32 h-14 flex items-center justify-center cursor-pointer flex-shrink-0">
                  <img 
                    src="https://i.ibb.co/ML1CYgY/Chat-GPT-Image-Dec-6-2025-11-01-50-PM-1.png"
                    alt="Pindown Logo" 
                    className="h-12 w-auto object-contain"
                    onError={(e : any) => {
                      e.target.onerror = null; 
                      e.target.src = "https://placehold.co/100x48/F87171/FFFFFF?text=Pindown"
                    }}
                  />
                </div>
              </Link>

              <form onSubmit={handleSearchSubmit} className="flex-1">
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
              </form>
              
              <div className="flex items-center gap-4">
                {renderAuthButtons()}
              </div>
            </div>
          </header>

          <div className="px-4 pt-8 pb-12">
            {initialLoading ? (
               <div className="h-96 flex items-center justify-center">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-red-600"></div>
                </div>
            ) : (
              <>
                <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4">
                  {pinsToDisplay.map((pin) => (
                    <div key={pin.id} className="mb-4 break-inside-avoid">
                      <PinCard pin={pin} />
                    </div>
                  ))}
                </div>

                {searchQuery && pinsToDisplay.length === 0 && (
                  <div className="py-8 text-center text-gray-500">
                      No results found for &quot;{searchQuery}&quot;. Try a different keyword.
                  </div>
                )}
                
                {!searchQuery && pinsToDisplay.length === 0 && allPins.length === 0 && (
                    <div className="py-16 text-center text-gray-500">
                        <h2 className="text-2xl font-semibold mb-2">Your gallery is empty.</h2>
                        <p className="mb-4">Upload your first image or video to see it here.</p>
                        <Button onClick={() => setUploadModalOpen(true)} className="bg-red-600 text-white rounded-full px-6 py-3 text-base font-bold hover:bg-red-700 transition-colors">Upload media</Button>
                    </div>
                )}
              </>
            )}

            {loading && !initialLoading && (
              <div className="py-8 flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-4 border-red-600 border-t-transparent"></div>
              </div>
            )}
            
            {!hasMore && !searchQuery && pinsToDisplay.length > 0 && (
              <div className="py-8 text-center text-gray-500 text-sm italic">
                — You've reached the end of your feed. —
              </div>
            )}
          </div>

          <Button
            onClick={() => setUploadModalOpen(true)}
            className="fixed bottom-6 right-6 w-16 h-16 bg-red-600 text-white rounded-full shadow-lg hover:bg-red-700 transition-colors flex items-center justify-center z-50"
          >
            <Plus size={32} />
          </Button>

        </main>
      </div>
    </>
  );
}

export default function HomePage() {
  return (
    <React.Suspense fallback={<div>Loading...</div>}>
      <HomePageContent />
    </React.Suspense>
  );
}
