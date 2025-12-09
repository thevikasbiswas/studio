
'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  Heart,
  Search,
  Sparkles,
  TrendingUp,
  Image,
  Video
} from 'lucide-react';
import { PinCard } from '@/components/PinCard';
import { useUser } from '@/firebase';
import LoginModal from '@/components/LoginModal';
import { Button } from '@/components/ui/button';
import UploadDialog from '@/components/UploadDialog';
import { slugify } from '@/lib/utils';
import AdCard from '@/components/AdCard';
import VerticalAdCard from '@/components/VerticalAdCard';

const getInitialPins = () => {
    if (typeof window !== 'undefined') {
        try {
            const pins = JSON.parse(localStorage.getItem('userPins') || '[]');
            // Ensure all pins have a non-random viewCount and a slug
            return pins.map(pin => ({
                ...pin,
                slug: pin.slug || slugify(pin.title),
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

type SortFilter = 'new' | 'top';
type TypeFilter = 'image' | 'video';

function HomePageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get('q') || '';
  const { user, isUserLoading } = useUser();
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);
  const [isUploadModalOpen, setUploadModalOpen] = useState(false);

  const [allPins, setAllPins] = useState<(any | {isAd: boolean, isVertical?: boolean})[]>([]);
  const [pinsToDisplay, setPinsToDisplay] = useState<(any | {isAd: boolean, isVertical?: boolean})[]>([]);
  const [pinsForInfiniteScroll, setPinsForInfiniteScroll] = useState<(any | {isAd: boolean, isVertical?: boolean})[]>([]);

  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const pinsLoadedCount = useRef(0);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [activeFilters, setActiveFilters] = useState<{ sort: SortFilter | null, type: TypeFilter | null }>({ sort: null, type: null });

  const [siteSettings, setSiteSettings] = useState<{logo?: string, name?: string, loadingAnimation?: string}>({});

  // Search Suggestions State
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchableTerms, setSearchableTerms] = useState<string[]>([]);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  
  const fetchPins = useCallback(() => {
    setInitialLoading(true);
    const pinsData = getInitialPins();
    
    // Intersperse ads
    const itemsWithAds = [];
    for (let i = 0; i < pinsData.length; i++) {
        itemsWithAds.push(pinsData[i]);
        if (i === 2) { // Vertical ad after 2nd item
            itemsWithAds.push({ isAd: true, isVertical: true, id: `ad-ver-${i}` });
        } else if (i > 2 && (i + 1) % 12 === 0) { // Square ad every 12 items after that
            itemsWithAds.push({ isAd: true, isVertical: false, id: `ad-sq-${i}` });
        }
    }

    setAllPins(itemsWithAds);
    setPinsForInfiniteScroll(itemsWithAds);
    setPinsToDisplay(itemsWithAds.slice(0, INITIAL_LOAD_COUNT));
    pinsLoadedCount.current = INITIAL_LOAD_COUNT;
    setHasMore(itemsWithAds.length > INITIAL_LOAD_COUNT);

    const terms = new Set<string>();
    pinsData.forEach(pin => {
      terms.add(pin.title.toLowerCase());
      pin.tags.forEach(tag => terms.add(tag.toLowerCase()));
    });
    setSearchableTerms(Array.from(terms));

    setInitialLoading(false);
  }, []);

  useEffect(() => {
    fetchPins();
    const settings = JSON.parse(localStorage.getItem('siteSettings') || '{}');
    setSiteSettings(settings);
    
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);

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
        // Reset to initial infinite scroll state with ads
        pinsLoadedCount.current = INITIAL_LOAD_COUNT;
        setPinsForInfiniteScroll(allPins);
        setPinsToDisplay(allPins.slice(0, INITIAL_LOAD_COUNT));
        setHasMore(allPins.length > INITIAL_LOAD_COUNT);
        setActiveFilters({ sort: null, type: null });
        setShowSuggestions(false); // Hide suggestions when query is empty
      } else {
        // Update suggestions
        const newSuggestions = searchableTerms
          .filter(term => term.includes(searchQuery.toLowerCase()))
          .slice(0, 5); // Limit suggestions
        setSuggestions(newSuggestions);
        setShowSuggestions(true);

        // Filter out ads during search
        const pinsOnly = allPins.filter(item => !item.isAd);
        const lowerCaseQuery = searchQuery.toLowerCase();
        let filtered = pinsOnly.filter(pin => {
          const titleMatch = pin.title.toLowerCase().includes(lowerCaseQuery);
          const descriptionMatch = pin.description.toLowerCase().includes(lowerCaseQuery);
          const tagsMatch = pin.tags.some(tag => tag.toLowerCase().includes(lowerCaseQuery));
          return titleMatch || descriptionMatch || tagsMatch;
        });

        // Apply type filter
        if (activeFilters.type) {
            filtered = filtered.filter(p => p.mediaType === activeFilters.type);
        }

        // Apply sort filter
        if (activeFilters.sort) {
            // Create a mutable copy for sorting
            filtered = [...filtered];
            switch(activeFilters.sort) {
                case 'new':
                    filtered.sort((a, b) => {
                        const dateA = parseInt(a.id.split('-')[1]);
                        const dateB = parseInt(b.id.split('-')[1]);
                        return dateB - dateA;
                    });
                    break;
                case 'top':
                    filtered.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
                    break;
            }
        }

        setPinsToDisplay(filtered);
        setHasMore(false); // Disable infinite scroll during search
      }
    };
    
    const debounceTimer = setTimeout(performSearch, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchQuery, allPins, initialLoading, activeFilters, searchableTerms]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    // The search is already happening live, but we can update the URL
    router.push(`/?q=${encodeURIComponent(searchQuery.trim())}`, { scroll: false });
  }

  const handlePinUploaded = () => {
    fetchPins(); // Refetch all pins
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };
  
  const handleSuggestionClick = (suggestion: string) => {
    setSearchQuery(suggestion);
    setShowSuggestions(false);
    router.push(`/?q=${encodeURIComponent(suggestion)}`);
  };

  const renderAuthButtons = () => {
    if (isUserLoading) {
      return <div className="w-24 h-12 flex items-center justify-center"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div></div>;
    }

    if (!user) {
      return (
        <a href="https://github.com/sponsors/google" target="_blank" rel="noopener noreferrer" className="group">
          <Button variant="outline" className="bg-white text-black rounded-full px-4 py-3 text-base font-bold hover:bg-gray-100 transition-colors flex items-center gap-2 border-gray-300">
              <Heart className="w-5 h-5 text-black fill-black group-hover:text-red-500 group-hover:fill-red-500 transition-colors" />
              <span>Donate</span>
          </Button>
        </a>
      );
    }
    
    return (
      <Button onClick={() => setUploadModalOpen(true)} className="bg-red-600 text-white rounded-full px-6 py-3 text-base font-bold hover:bg-red-700 transition-colors border-none">
        Upload
      </Button>
    );
  }

  const handleFilterClick = (filter: SortFilter | TypeFilter, group: 'sort' | 'type') => {
    setActiveFilters(prev => {
        const currentFilterValue = prev[group];
        const newFilterValue = currentFilterValue === filter ? null : filter;
        return { ...prev, [group]: newFilterValue };
    });
  }

  const renderLoadingScreen = () => {
    const customAnimation = siteSettings.loadingAnimation;
    if (customAnimation) {
      return (
        <img
          src={customAnimation}
          alt="Loading..."
          className="h-24 w-24 object-contain"
        />
      );
    }
    return (
      <div className="h-16 w-16 animate-spin rounded-full border-4 border-solid border-red-600 border-r-transparent" role="status"></div>
    );
  };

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
                    src={siteSettings.logo || "https://i.ibb.co/ML1CYgY/Chat-GPT-Image-Dec-6-2025-11-01-50-PM-1.png"}
                    alt={(siteSettings.name || "Pindown") + " Logo"}
                    className="h-12 w-auto object-contain"
                    onError={(e : any) => {
                      e.target.onerror = null; 
                      e.target.src = "https://placehold.co/100x48/F87171/FFFFFF?text=Pindown"
                    }}
                  />
                </div>
              </Link>

              <form onSubmit={handleSearchSubmit} className="flex-1" ref={searchContainerRef}>
                <div className="relative flex-1 bg-gray-100 hover:bg-gray-200 transition-colors h-12 rounded-full flex items-center px-4 gap-3">
                  <Search className="text-gray-500" size={20} />
                  <input 
                    type="text" 
                    placeholder="Search" 
                    className="bg-transparent border-none outline-none w-full text-base placeholder-gray-500 font-normal"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    onFocus={() => setShowSuggestions(suggestions.length > 0 && searchQuery.length > 0)}
                  />
                </div>
                {showSuggestions && (
                  <div className="absolute mt-2 w-full max-w-lg lg:max-w-xl xl:max-w-2xl bg-white rounded-lg shadow-lg border z-50">
                    <ul>
                      {suggestions.map((s, index) => (
                        <li 
                          key={index} 
                          className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                          onClick={() => handleSuggestionClick(s)}
                        >
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </form>
              
              <div className="flex items-center gap-4">
                {renderAuthButtons()}
              </div>
            </div>
            {searchQuery && (
              <div className="flex items-center justify-center gap-4 mt-4">
                <Button 
                    variant={activeFilters.sort === 'new' ? 'default' : 'secondary'} 
                    onClick={() => handleFilterClick('new', 'sort')}
                    className="rounded-md h-9 px-4 flex items-center gap-2"
                >
                    <Sparkles size={16} />
                    <span>New</span>
                </Button>
                <Button 
                    variant={activeFilters.sort === 'top' ? 'default' : 'secondary'} 
                    onClick={() => handleFilterClick('top', 'sort')}
                    className="rounded-md h-9 px-4 flex items-center gap-2"
                >
                    <TrendingUp size={16} />
                    <span>Top</span>
                </Button>
                <Button 
                    variant={activeFilters.type === 'image' ? 'default' : 'secondary'} 
                    onClick={() => handleFilterClick('image', 'type')}
                    className="rounded-md h-9 px-4 flex items-center gap-2"
                >
                    <Image size={16} />
                    <span>Image</span>
                </Button>
                <Button 
                    variant={activeFilters.type === 'video' ? 'default' : 'secondary'} 
                    onClick={() => handleFilterClick('video', 'type')}
                    className="rounded-md h-9 px-4 flex items-center gap-2"
                >
                    <Video size={16} />
                    <span>Video</span>
                </Button>
              </div>
            )}
          </header>

          <div className="px-4 pt-8 pb-12">
            {initialLoading ? (
               <div className="h-96 flex items-center justify-center">
                  {/* This loader is intentionally left to show while the first batch of pins is organized */}
                  {renderLoadingScreen()}
                </div>
            ) : (
              <>
                <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4">
                  {pinsToDisplay.map((item) => (
                    <div key={item.id} className="mb-4 break-inside-avoid">
                      {item.isAd ? (
                        item.isVertical ? <VerticalAdCard /> : <AdCard />
                      ) : (
                        <PinCard pin={item} />
                      )}
                    </div>
                  ))}
                </div>

                {pinsToDisplay.length === 0 && !searchQuery && (
                   <div className="py-16 text-center text-gray-500">
                    <h2 className="text-2xl font-semibold mb-2">No content to display.</h2>
                    <p>Try adjusting your filters or upload some content.</p>
                  </div>
                )}


                {searchQuery && pinsToDisplay.length === 0 && (
                  <div className="py-8 text-center text-gray-500">
                      No results found for &quot;{searchQuery}&quot;. Try a different keyword.
                  </div>
                )}
                
              </>
            )}

            {loading && !initialLoading && (
              <div className="py-8 flex justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-solid border-red-600 border-r-transparent" role="status"></div>
              </div>
            )}
            
            {!hasMore && !searchQuery && pinsToDisplay.length > 0 && (
              <div className="py-8 text-center text-gray-500 text-sm italic">
                — You've reached the end of your feed. —
              </div>
            )}
          </div>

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
