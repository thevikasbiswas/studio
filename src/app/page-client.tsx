
'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  Heart,
  Search,
  Sparkles,
  TrendingUp,
  Image,
  Video,
  X
} from 'lucide-react';
import { PinCard } from '@/components/PinCard';
import { Button } from '@/components/ui/button';
import { useUser } from '@/firebase';
import LoginModal from '@/components/LoginModal';
import { slugify } from '@/lib/utils';
import { saveSearchQuery } from '@/lib/search-history';
import { saveMissedSearchQuery } from '@/lib/missed-search-history';


// Define the structure of a Pin
interface Pin {
  id: string;
  slug: string;
  title: string;
  description: string;
  tags: string[];
  imageUrl: string;
  mediaType: 'image' | 'video';
  viewCount?: number;
}

function getAllPins(): Pin[] {
  if (typeof window !== 'undefined') {
    try {
      return JSON.parse(localStorage.getItem('userPins') || '[]').map(pin => ({
        ...pin,
        slug: pin.slug || slugify(pin.title),
        viewCount: pin.viewCount || 0,
      }));
    } catch (error) {
      console.error("Failed to parse user pins from localStorage", error);
    }
  }
  return [];
}

type SearchSortFilter = 'new' | 'top';
type SearchTypeFilter = 'image' | 'video';

export default function HomePageContent({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();

  const [allPins, setAllPins] = useState<Pin[]>([]);
  const [pinsToDisplay, setPinsToDisplay] = useState<Pin[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery);
  const [activeFilters, setActiveFilters] = useState<{ sort: SearchSortFilter | null, type: SearchTypeFilter | null }>({ sort: null, type: null });

  const [siteSettings, setSiteSettings] = useState<{logo?: string, name?: string}>({});

  const { user, isUserLoading } = useUser();
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);

  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchableTerms, setSearchableTerms] = useState<string[]>([]);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleStorageChange = () => {
        const savedSettings = JSON.parse(localStorage.getItem('siteSettings') || '{}');
        setSiteSettings(savedSettings);
    };

    handleStorageChange(); // Initial load
    window.addEventListener('storage', handleStorageChange);

    const pinsData = getAllPins();
    setAllPins(pinsData);

    const terms = new Set<string>();
    pinsData.forEach(pin => {
      terms.add(pin.title.toLowerCase());
      pin.tags.forEach(tag => terms.add(tag.toLowerCase()));
    });
    setSearchableTerms(Array.from(terms));

    setInitialLoading(false);

     const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    
    return () => {
        window.removeEventListener('storage', handleStorageChange);
        document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (initialLoading) return;

    let processedPins = [...allPins];
    const hasSearchQuery = submittedQuery.trim();

    if (hasSearchQuery) {
      const lowerCaseQuery = submittedQuery.toLowerCase();
      processedPins = processedPins.filter(pin => {
        const titleMatch = pin.title.toLowerCase().includes(lowerCaseQuery);
        const descriptionMatch = pin.description.toLowerCase().includes(lowerCaseQuery);
        const tagsMatch = pin.tags.some(tag => tag.toLowerCase().includes(lowerCaseQuery));
        return titleMatch || descriptionMatch || tagsMatch;
      });
    }

    if (activeFilters.type) {
      processedPins = processedPins.filter(p => p.mediaType === activeFilters.type);
    }

    if (activeFilters.sort) {
      switch(activeFilters.sort) {
        case 'new':
          processedPins.sort((a, b) => parseInt(b.id.split('-')[1]) - parseInt(a.id.split('-')[1]));
          break;
        case 'top':
          processedPins.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
          break;
      }
    } else {
        // Default sort (newest first) if no sort is active
        processedPins.sort((a, b) => parseInt(b.id.split('-')[1]) - parseInt(a.id.split('-')[1]));
    }
    
    // After all filtering, check for no results
    if (hasSearchQuery && processedPins.length === 0) {
        saveMissedSearchQuery(submittedQuery);
    }

    setPinsToDisplay(processedPins);

  }, [submittedQuery, allPins, initialLoading, activeFilters]);

  const handleFilterClick = (filter: SearchSortFilter | SearchTypeFilter, group: 'sort' | 'type') => {
    setActiveFilters(prev => {
        const currentFilterValue = prev[group];
        const newFilterValue = currentFilterValue === filter ? null : filter;
        return { ...prev, [group]: newFilterValue };
    });
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedQuery = searchQuery.trim();
    if (trimmedQuery) {
        saveSearchQuery(trimmedQuery);
    }
    setSubmittedQuery(trimmedQuery);
    setShowSuggestions(false);
    router.push(`/?q=${encodeURIComponent(trimmedQuery)}`, { scroll: false });
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = e.target.value;
    setSearchQuery(newQuery);

    if (newQuery.trim()) {
      const newSuggestions = searchableTerms
        .filter(term => term.includes(newQuery.toLowerCase()))
        .slice(0, 5); // Limit suggestions
      setSuggestions(newSuggestions);
      setShowSuggestions(newSuggestions.length > 0);
    } else {
      setShowSuggestions(false);
      setSubmittedQuery('');
      router.push(`/`, { scroll: false });
    }
  }

  const handleSuggestionClick = (suggestion: string) => {
    setSearchQuery(suggestion);
    setSubmittedQuery(suggestion);
    saveSearchQuery(suggestion);
    setShowSuggestions(false);
    router.push(`/?q=${encodeURIComponent(suggestion)}`, { scroll: false });
  };
  
  const handleClearSearch = () => {
    setSearchQuery('');
    setSubmittedQuery('');
    setActiveFilters({ sort: null, type: null });
    router.push('/', { scroll: false });
  };
  
  const handleLogoClick = () => {
    handleClearSearch();
  };

  const renderAuthButtons = () => {
    if (isUserLoading) {
      return <div className="w-24 h-12 flex items-center justify-center"></div>;
    }

    if (!user) {
      return (
        <a href="https://github.com/sponsors/google" target="_blank" rel="noopener noreferrer" className="group">
          <Button variant="outline" className="bg-white text-black rounded-full px-4 py-3 text-base font-bold hover:bg-gray-100 transition-colors flex items-center gap-2 border-gray-300">
              <Heart className="w-5 h-5 text-black fill-black group-hover:text-primary group-hover:fill-primary transition-colors" />
              <span>Donate</span>
          </Button>
        </a>
      );
    }
    
    return (
      <Button onClick={() => router.push('/admin')} className="bg-primary text-white rounded-full px-6 py-3 text-base font-bold hover:bg-primary/90 transition-colors border-none">
        Upload
      </Button>
    );
  }

  return (
    <>
      <LoginModal isOpen={isLoginModalOpen} onOpenChange={setLoginModalOpen} />
      <div className="flex h-screen w-full bg-white font-sans text-gray-900 overflow-hidden">
        <main className="flex-1 h-full overflow-y-auto">
          <header className="sticky top-0 z-40 bg-white p-4 border-b">
            <div className="flex items-center gap-4 w-full">
              <div onClick={handleLogoClick} className="w-32 h-14 flex items-center justify-center cursor-pointer flex-shrink-0">
                {siteSettings.logo ? (
                  <img 
                    src={siteSettings.logo}
                    alt={siteSettings.name || 'Site Logo'}
                    className="h-12 w-auto object-contain"
                  />
                ) : (
                  <div className="w-full h-full bg-gray-200 rounded-md"></div>
                )}
              </div>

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
            {submittedQuery && (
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
                <Button variant="ghost" size="icon" onClick={handleClearSearch}>
                    <X size={20} />
                </Button>
              </div>
            )}
          </header>

          <div className="px-4 pt-8 pb-12">
            {!initialLoading && pinsToDisplay.length > 0 ? (
              <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 2xl:columns-6 gap-4">
                {pinsToDisplay.map((pin) => (
                  <div key={pin.id} className="mb-4 break-inside-avoid">
                    <PinCard pin={pin} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-16 text-center text-gray-500">
                {!initialLoading && (
                  submittedQuery ? (
                    <>
                      <h2 className="text-2xl font-semibold mb-2">No results found for &quot;{submittedQuery}&quot;.</h2>
                      <p>Try a different keyword or adjust your filters.</p>
                    </>
                  ) : (
                    <>
                      <h2 className="text-2xl font-semibold mb-2">No content to display.</h2>
                      <p>Upload some content to get started.</p>
                    </>
                  )
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
}
