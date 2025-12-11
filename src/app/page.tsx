
'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Heart,
  Search,
  Sparkles,
  TrendingUp,
  Image,
  Video,
  X,
  MoreVertical,
  UserPlus,
  HelpCircle,
  Shield,
  FileText,
  Info,
  BookText,
  Upload,
  LogOut,
  UserCircle as UserCircleIcon,
} from 'lucide-react';
import { PinCard } from '@/components/PinCard';
import { Button } from '@/components/ui/button';
import LoginModal from '@/components/LoginModal';
import { slugify } from '@/lib/utils';
import { saveSearchQuery } from '@/lib/search-history';
import { saveMissedSearchQuery } from '@/lib/missed-search-history';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuGroup,
  DropdownMenuTrigger,
  DropdownMenuClose,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"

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
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem('userPins') || '[]').map(pin => ({
      ...pin,
      slug: pin.slug || slugify(pin.title),
      viewCount: pin.viewCount || 0,
    }));
  } catch (error) {
    console.error("Failed to parse user pins from localStorage", error);
    return [];
  }
}

type SearchSortFilter = 'new' | 'top';
type SearchTypeFilter = 'image' | 'video';

export function PageHeader({ initialQuery, onSearch, onClear, onFilterChange, activeFilters }) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [siteSettings, setSiteSettings] = useState<{logo?: string, name?: string}>({});
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchableTerms, setSearchableTerms] = useState<string[]>([]);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const [isClient, setIsClient] = useState(false);

  // Mock user state
  const [user, setUser] = useState<any>(null);
  const [isUserLoading, setIsUserLoading] = useState(true);

  useEffect(() => {
    setIsClient(true);
    const handleStorageChange = (e: StorageEvent) => {
        if (e.key === 'siteSettings') {
            const newSettings = JSON.parse(e.newValue || '{}');
            setSiteSettings(newSettings);
        }
    };

    const savedSettings = JSON.parse(localStorage.getItem('siteSettings') || '{}');
    setSiteSettings(savedSettings);
    window.addEventListener('storage', handleStorageChange);

    const pinsData = getAllPins();
    const terms = new Set<string>();
    pinsData.forEach(pin => {
      terms.add(pin.title.toLowerCase());
      pin.tags.forEach(tag => terms.add(tag.toLowerCase()));
    });
    setSearchableTerms(Array.from(terms));

    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    
    // Mock user auth check
    const adminAuth = sessionStorage.getItem('isAdminAuthenticated');
    if (adminAuth) {
      setUser({ name: sessionStorage.getItem('userName') });
    }
    setIsUserLoading(false);

    return () => {
        window.removeEventListener('storage', handleStorageChange);
        document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    onSearch(searchQuery);
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = e.target.value;
    setSearchQuery(newQuery);

    if (newQuery.trim()) {
      const newSuggestions = searchableTerms
        .filter(term => term.includes(newQuery.toLowerCase()))
        .slice(0, 5);
      setSuggestions(newSuggestions);
      setShowSuggestions(newSuggestions.length > 0);
    } else {
      setShowSuggestions(false);
      onSearch(''); // Trigger a search for empty query
    }
  }

  const handleSuggestionClick = (suggestion: string) => {
    setSearchQuery(suggestion);
    setShowSuggestions(false);
    onSearch(suggestion);
  };
  
  const handleLogoClick = () => {
    setSearchQuery('');
    onClear();
  };

  const handleSignOut = () => {
    sessionStorage.removeItem('isAdminAuthenticated');
    sessionStorage.removeItem('adminRole');
    sessionStorage.removeItem('uploaderId');
    sessionStorage.removeItem('userName');
    setUser(null);
    router.refresh();
  };

  const renderAuthButtons = () => {
    if (!isClient || isUserLoading) {
       return (
         <div className="flex items-center gap-2">
           <div className="w-28 h-12 bg-gray-200 rounded-full animate-pulse"></div>
           <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse"></div>
         </div>
       );
    }
    
    if (!user) {
      return (
        <div className="flex items-center gap-2">
            <Button
              onClick={() => setLoginModalOpen(true)}
              variant="default"
              className="rounded-full px-6 py-3 text-base font-bold transition-colors"
            >
              Login
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full focus-visible:ring-0 focus-visible:ring-offset-0">
                  <MoreVertical className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[220px]">
                  <DropdownMenuLabel>Get Started</DropdownMenuLabel>
                  <DropdownMenuItem onSelect={() => setLoginModalOpen(true)} className="text-sm py-1.5 cursor-pointer">
                    Log in or Join
                  </DropdownMenuItem>
                   <DropdownMenuItem onSelect={() => router.push('/admin')} className="text-sm py-1.5 cursor-pointer">
                    Admin / Manager Access
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Company</DropdownMenuLabel>
                    <DropdownMenuItem onSelect={() => {}} className="text-sm py-1.5 cursor-pointer">
                      About us
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => window.open('https://creativecommons.org/publicdomain/zero/1.0/', '_blank')} className="text-sm py-1.5 cursor-pointer">
                      License
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
        </div>
      );
    }
    
    return (
      <div className="flex items-center gap-2">
         <Button onClick={() => router.push('/admin')} className="bg-primary text-white rounded-full px-6 py-3 text-base font-bold hover:bg-primary/90 transition-colors">
          Upload
        </Button>
        <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <div className="h-10 w-10 rounded-full bg-gray-300 cursor-pointer flex items-center justify-center">
              <UserCircleIcon className="h-6 w-6 text-white" />
            </div>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[200px]">
          <DropdownMenuItem onSelect={handleSignOut} className="text-sm py-1.5 cursor-pointer focus:bg-accent focus:text-accent-foreground">
            <LogOut className="mr-2 h-4 w-4" />
            <span>Sign Out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      </div>
    );
  }

  const renderFilterBar = () => {
    if (!initialQuery) return null;

    return (
      <div className="bg-white py-2">
        <div className="container mx-auto px-4 flex items-center justify-center">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button 
                variant={activeFilters.sort === 'new' ? 'primary-black' : 'secondary'} 
                onClick={() => onFilterChange('new', 'sort')}
                className="rounded-md h-9 px-4 flex items-center gap-2"
            >
                <Sparkles size={16} />
                <span>New</span>
            </Button>
            <Button 
                variant={activeFilters.sort === 'top' ? 'primary-black' : 'secondary'} 
                onClick={() => onFilterChange('top', 'sort')}
                className="rounded-md h-9 px-4 flex items-center gap-2"
            >
                <TrendingUp size={16} />
                <span>Top</span>
            </Button>
            <Button 
                variant={activeFilters.type === 'image' ? 'primary-black' : 'secondary'} 
                onClick={() => onFilterChange('image', 'type')}
                className="rounded-md h-9 px-4 flex items-center gap-2"
            >
                <Image size={16} />
                <span>Image</span>
            </Button>
            <Button 
                variant={activeFilters.type === 'video' ? 'primary-black' : 'secondary'} 
                onClick={() => onFilterChange('video', 'type')}
                className="rounded-md h-9 px-4 flex items-center gap-2"
            >
                <Video size={16} />
                <span>Video</span>
            </Button>
            <Button variant="ghost" size="icon" onClick={onClear}>
                <X size={20} />
            </Button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <LoginModal isOpen={isLoginModalOpen} onOpenChange={setLoginModalOpen} />
      <header className="sticky top-0 z-40 bg-white p-4 w-full">
        <div className="flex items-center gap-4 w-full">
          <div onClick={handleLogoClick} className="w-32 h-14 flex items-center justify-center cursor-pointer flex-shrink-0">
             <div className="w-full h-full flex items-center justify-center">
              {isClient && siteSettings.logo ? (
                <img 
                  src={siteSettings.logo}
                  alt={siteSettings.name || 'Site Logo'}
                  className="h-12 w-auto object-contain"
                />
              ) : (
                <div className="w-32 h-12 bg-gray-200 rounded-md"></div>
              )}
            </div>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex-1" ref={searchContainerRef}>
            <div className="relative flex-1 bg-gray-100 hover:bg-gray-200 transition-colors h-12 rounded-2xl flex items-center px-4 gap-3">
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
          
          <div className="flex items-center gap-2">
            {renderAuthButtons()}
          </div>
        </div>
      </header>
      {renderFilterBar()}
    </>
  );
}

function HomePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  
  const [allPins, setAllPins] = useState<Pin[]>([]);
  const [pinsToDisplay, setPinsToDisplay] = useState<Pin[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [submittedQuery, setSubmittedQuery] = useState(initialQuery);
  const [activeFilters, setActiveFilters] = useState<{ sort: SearchSortFilter | null, type: SearchTypeFilter | null }>({ sort: null, type: null });

  useEffect(() => {
    // This effect runs only on the client
    const pinsData = getAllPins();
    setAllPins(pinsData);
    setIsLoading(false);
  }, []);
  
  useEffect(() => {
    // This effect handles filtering and sorting whenever data or filters change
    if (isLoading) return;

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
        processedPins.sort((a, b) => parseInt(b.id.split('-')[1]) - parseInt(a.id.split('-')[1]));
    }
    
    if (hasSearchQuery && processedPins.length === 0) {
        saveMissedSearchQuery(submittedQuery);
    }

    setPinsToDisplay(processedPins);

  }, [submittedQuery, allPins, isLoading, activeFilters]);

  const handleSearch = (query: string) => {
    const trimmedQuery = query.trim();
    setSubmittedQuery(trimmedQuery);
    if(trimmedQuery) {
        saveSearchQuery(trimmedQuery);
        router.push(`/?q=${encodeURIComponent(trimmedQuery)}`, { scroll: false });
    } else {
        router.push(`/`, { scroll: false });
    }
  };
  
  const handleClearSearch = () => {
    setSubmittedQuery('');
    setActiveFilters({ sort: null, type: null });
    router.push('/', { scroll: false });
  };

  const handleFilterChange = (filter: SearchSortFilter | SearchTypeFilter, group: 'sort' | 'type') => {
    setActiveFilters(prev => {
        const currentFilterValue = prev[group];
        const newFilterValue = currentFilterValue === filter ? null : filter;
        return { ...prev, [group]: newFilterValue };
    });
  }

  if (isLoading) {
    return (
        <div className="flex flex-col h-screen w-full bg-white font-sans text-gray-900">
            <PageHeader initialQuery={initialQuery} onSearch={handleSearch} onClear={handleClearSearch} onFilterChange={handleFilterChange} activeFilters={activeFilters} />
             <main className="flex-1 overflow-y-auto">
                <div className="py-16 text-center text-gray-500">
                    <p>Loading content...</p>
                </div>
            </main>
        </div>
    )
  }

  return (
    <div className="flex flex-col h-screen w-full bg-white font-sans text-gray-900">
      <PageHeader initialQuery={submittedQuery} onSearch={handleSearch} onClear={handleClearSearch} onFilterChange={handleFilterChange} activeFilters={activeFilters}/>
      <main className="flex-1 overflow-y-auto">
        <div className="container mx-auto px-4 pt-2 pb-4">
          {pinsToDisplay.length > 0 ? (
            <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 2xl:columns-6 gap-4">
              {pinsToDisplay.map((pin) => (
                <div key={pin.id} className="mb-4 break-inside-avoid">
                  <PinCard pin={pin} />
                </div>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center text-gray-500">
                {submittedQuery ? (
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
              }
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default HomePage;

    