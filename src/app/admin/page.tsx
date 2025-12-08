
'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  Search,
  Sparkles,
  TrendingUp,
  Image,
  Video,
  MoreVertical,
  LogOut,
  BarChart,
  Heart,
  Send,
  ArrowDownToLine
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { AdminPinCard } from '@/components/AdminPinCard';
import { Button } from '@/components/ui/button';
import UploadDialog from '@/components/UploadDialog';
import { slugify } from '@/lib/utils';
import AdminAuth from '@/components/AdminAuth';
import ManagerDialog from '@/components/ManagerDialog';
import InsightDialog from '@/components/InsightDialog';


const getInitialPins = () => {
    if (typeof window !== 'undefined') {
        try {
            const pins = JSON.parse(localStorage.getItem('userPins') || '[]');
            // Ensure all pins have a non-random viewCount and a slug
            return pins.map(pin => ({
                ...pin,
                slug: pin.slug || slugify(pin.title),
                viewCount: pin.viewCount || 0,
                likes: pin.likes || 0,
                shares: pin.shares || 0,
                downloads: pin.downloads || 0,
            }));
        } catch (error) {
            console.error("Failed to parse user pins from localStorage", error);
        }
    }
    return [];
}

const INITIAL_LOAD_COUNT = 15;
const BATCH_SIZE = 10;

type SortFilter = 'new' | 'top' | 'liked' | 'shared' | 'downloaded';
type TypeFilter = 'image' | 'video';

function AdminPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get('q') || '';
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isUploadModalOpen, setUploadModalOpen] = useState(false);
  const [isManagerModalOpen, setManagerModalOpen] = useState(false);
  const [isInsightModalOpen, setInsightModalOpen] = useState(false);
  const [pinToEdit, setPinToEdit] = useState(null);

  const [allPins, setAllPins] = useState([]);
  const [pinsToDisplay, setPinsToDisplay] = useState([]);
  const [pinsForInfiniteScroll, setPinsForInfiniteScroll] = useState([]);

  const [initialLoading, setInitialLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const pinsLoadedCount = useRef(0);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [activeFilters, setActiveFilters] = useState<{ sort: SortFilter | null, type: TypeFilter | null }>({ sort: null, type: null });
  const [userRole, setUserRole] = useState<string | null>(null);
  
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
    const role = sessionStorage.getItem('adminRole');
    if (isAuthenticated) {
        setUserRole(role);
        fetchPins();
    }
  }, [fetchPins, isAuthenticated]);

  const handleSignOut = () => {
    sessionStorage.removeItem('isAdminAuthenticated');
    sessionStorage.removeItem('adminRole');
    setUserRole(null);
    setIsAuthenticated(false);
  }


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
    if (initialLoading || !isAuthenticated) return;

    const performSearch = () => {
      if (searchQuery.trim() === '') {
        // Reset to initial infinite scroll state
        pinsLoadedCount.current = INITIAL_LOAD_COUNT;
        setPinsForInfiniteScroll(allPins);
        setPinsToDisplay(allPins.slice(0, INITIAL_LOAD_COUNT));
        setHasMore(allPins.length > INITIAL_LOAD_COUNT);
        setActiveFilters({ sort: null, type: null });
      } else {
        const lowerCaseQuery = searchQuery.toLowerCase();
        let filtered = allPins.filter(pin => {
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
                case 'liked':
                    filtered.sort((a, b) => (b.likes || 0) - (a.likes || 0));
                    break;
                case 'shared':
                    filtered.sort((a, b) => (b.shares || 0) - (a.shares || 0));
                    break;
                case 'downloaded':
                    filtered.sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
                    break;
            }
        }
        
        setPinsToDisplay(filtered);
        setHasMore(false); // Disable infinite scroll during search
      }
    };
    
    const debounceTimer = setTimeout(performSearch, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchQuery, allPins, initialLoading, activeFilters, isAuthenticated]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/admin?q=${encodeURIComponent(searchQuery.trim())}`, { scroll: false });
  }

  const handlePinDeleted = (deletedPinId: string) => {
    const updatedPins = allPins.filter(p => p.id !== deletedPinId);
    setAllPins(updatedPins);
    // Also update the currently displayed pins to reflect deletion immediately
    setPinsToDisplay(pinsToDisplay.filter(p => p.id !== deletedPinId));
    // If we were in a search, refilter/search. For simplicity, just refetching
    if (searchQuery.trim()){
      const lowerCaseQuery = searchQuery.toLowerCase();
      const filtered = updatedPins.filter(pin => pin.title.toLowerCase().includes(lowerCaseQuery));
      setPinsToDisplay(filtered);
    }
  }
  
  const handlePinUploadedOrUpdated = () => {
    fetchPins(); // Refetch all pins
  }

  const handleOpenUploadModal = (pin = null) => {
    setPinToEdit(pin);
    setUploadModalOpen(true);
  }
  
  const handleFilterClick = (filter: SortFilter | TypeFilter, group: 'sort' | 'type') => {
    setActiveFilters(prev => {
        const currentFilterValue = prev[group];
        const newFilterValue = currentFilterValue === filter ? null : filter;
        return { ...prev, [group]: newFilterValue };
    });
  }

  const renderAuthButtons = () => {
    return (
      <>
       <Button onClick={() => handleOpenUploadModal()} className="bg-red-600 text-white rounded-full px-6 py-3 text-base font-bold hover:bg-red-700 transition-colors">
          Upload
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="rounded-full">
            <MoreVertical className="h-5 w-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setInsightModalOpen(true)}>
              <BarChart className="mr-2 h-4 w-4" />
              <span>Insight</span>
          </DropdownMenuItem>
          {userRole === 'superadmin' && (
            <DropdownMenuItem onSelect={() => setManagerModalOpen(true)}>
              <Sparkles className="mr-2 h-4 w-4" />
              <span>Managers</span>
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={handleSignOut}>
            <LogOut className="mr-2 h-4 w-4" />
            <span>Sign Out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      </>
    );
  }

  if (!isAuthenticated) {
    return <AdminAuth onAuthenticated={() => setIsAuthenticated(true)} />;
  }

  return (
    <>
      <UploadDialog 
        isOpen={isUploadModalOpen} 
        onOpenChange={setUploadModalOpen} 
        onPinUploaded={handlePinUploadedOrUpdated}
        pinToEdit={pinToEdit}
      />
      <ManagerDialog 
        isOpen={isManagerModalOpen}
        onOpenChange={setManagerModalOpen}
      />
      <InsightDialog
        isOpen={isInsightModalOpen}
        onOpenChange={setInsightModalOpen}
        pins={allPins}
      />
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
              
              <div className="flex items-center gap-2">
                {renderAuthButtons()}
              </div>
            </div>
            {searchQuery && (
              <div className="flex items-center justify-center gap-2 mt-4 flex-wrap">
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
                    variant={activeFilters.sort === 'liked' ? 'default' : 'secondary'} 
                    onClick={() => handleFilterClick('liked', 'sort')}
                    className="rounded-md h-9 px-4 flex items-center gap-2"
                >
                    <Heart size={16} />
                    <span>Most Liked</span>
                </Button>
                <Button 
                    variant={activeFilters.sort === 'shared' ? 'default' : 'secondary'} 
                    onClick={() => handleFilterClick('shared', 'sort')}
                    className="rounded-md h-9 px-4 flex items-center gap-2"
                >
                    <Send size={16} />
                    <span>Most Shared</span>
                </Button>
                <Button 
                    variant={activeFilters.sort === 'downloaded' ? 'default' : 'secondary'} 
                    onClick={() => handleFilterClick('downloaded', 'sort')}
                    className="rounded-md h-9 px-4 flex items-center gap-2"
                >
                    <ArrowDownToLine size={16} />
                    <span>Most Downloaded</span>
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
                  <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-red-600"></div>
                </div>
            ) : (
              <>
                <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4">
                  {pinsToDisplay.map((pin) => (
                    <div key={pin.id} className="mb-4 break-inside-avoid">
                      <AdminPinCard pin={pin} onPinDeleted={handlePinDeleted} onEdit={() => handleOpenUploadModal(pin)} />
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

        </main>
      </div>
    </>
  );
}

export default function AdminPage() {
  return (
    <React.Suspense fallback={<div>Loading...</div>}>
      <AdminPageContent />
    </React.Suspense>
  );
}
