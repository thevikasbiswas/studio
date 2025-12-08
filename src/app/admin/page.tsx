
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
  Grid,
  Heart,
  Send,
  ArrowDownToLine,
  Eye,
  X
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

const getInitialPins = () => {
    if (typeof window !== 'undefined') {
        try {
            const pins = JSON.parse(localStorage.getItem('userPins') || '[]');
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

type SearchSortFilter = 'new' | 'top';
type SearchTypeFilter = 'image' | 'video';

type InsightSortFilter = 'views' | 'likes' | 'shares' | 'downloads';
type InsightTypeFilter = 'all' | 'image' | 'video';


function AdminPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get('q') || '';
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isUploadModalOpen, setUploadModalOpen] = useState(false);
  const [isManagerModalOpen, setManagerModalOpen] = useState(false);
  const [pinToEdit, setPinToEdit] = useState(null);

  const [allPins, setAllPins] = useState<any[]>([]);
  const [pinsToDisplay, setPinsToDisplay] = useState<any[]>([]);
  
  const [initialLoading, setInitialLoading] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [activeSearchFilters, setActiveSearchFilters] = useState<{ sort: SearchSortFilter | null, type: SearchTypeFilter | null }>({ sort: null, type: null });

  const [isInsightView, setIsInsightView] = useState(false);
  const [activeInsightSort, setActiveInsightSort] = useState<InsightSortFilter>('views');
  const [activeInsightType, setActiveInsightType] = useState<InsightTypeFilter>('all');
  
  const [userRole, setUserRole] = useState<string | null>(null);
  
  const fetchPins = useCallback(() => {
    setInitialLoading(true);
    const pinsData = getInitialPins();
    setAllPins(pinsData);
    setInitialLoading(false);
  }, []);

  useEffect(() => {
    const role = sessionStorage.getItem('adminRole');
    const authStatus = sessionStorage.getItem('isAdminAuthenticated') === 'true';
    if (authStatus) {
      setIsAuthenticated(true);
      setUserRole(role);
      fetchPins();
    }
  }, [fetchPins]);

  const handleSignOut = () => {
    sessionStorage.removeItem('isAdminAuthenticated');
    sessionStorage.removeItem('adminRole');
    setUserRole(null);
    setIsAuthenticated(false);
  }

  const handleSearchFilterClick = (filter: SearchSortFilter | SearchTypeFilter, group: 'sort' | 'type') => {
    setActiveSearchFilters(prev => {
        const currentFilterValue = prev[group];
        const newFilterValue = currentFilterValue === filter ? null : filter;
        return { ...prev, [group]: newFilterValue };
    });
  }

  const toggleInsightView = () => {
    const enteringInsightView = !isInsightView;
    setIsInsightView(enteringInsightView);
    if (enteringInsightView) {
        setSearchQuery(''); // Clear search when entering insight view
    }
  };

  useEffect(() => {
    if (initialLoading || !isAuthenticated) return;

    const performFilterAndSort = () => {
        let processedPins = [...allPins];

        // Mode 1: Insight View
        if (isInsightView) {
            // Filter by type
            if (activeInsightType !== 'all') {
                processedPins = processedPins.filter(p => p.mediaType === activeInsightType);
            }
            // Sort results
            processedPins.sort((a, b) => (b[activeInsightSort] || 0) - (a[activeInsightSort] || 0));

        // Mode 2: Search View
        } else if (searchQuery.trim()) {
            const lowerCaseQuery = searchQuery.toLowerCase();
            processedPins = processedPins.filter(pin => {
                const titleMatch = pin.title.toLowerCase().includes(lowerCaseQuery);
                const descriptionMatch = pin.description.toLowerCase().includes(lowerCaseQuery);
                const tagsMatch = pin.tags.some(tag => tag.toLowerCase().includes(lowerCaseQuery));
                return titleMatch || descriptionMatch || tagsMatch;
            });
            
            // Apply search-specific filters
            if (activeSearchFilters.type) {
                processedPins = processedPins.filter(p => p.mediaType === activeSearchFilters.type);
            }
            if (activeSearchFilters.sort) {
                switch(activeSearchFilters.sort) {
                    case 'new':
                        processedPins.sort((a, b) => parseInt(b.id.split('-')[1]) - parseInt(a.id.split('-')[1]));
                        break;
                    case 'top':
                        processedPins.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
                        break;
                }
            }
        // Mode 3: Default View (Newest first)
        } else {
             processedPins.sort((a, b) => parseInt(b.id.split('-')[1]) - parseInt(a.id.split('-')[1]));
        }

        setPinsToDisplay(processedPins);
    };

    const debounceTimer = setTimeout(performFilterAndSort, 200);
    return () => clearTimeout(debounceTimer);

  }, [searchQuery, allPins, initialLoading, isAuthenticated, activeSearchFilters, isInsightView, activeInsightSort, activeInsightType]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsInsightView(false);
    router.push(`/admin?q=${encodeURIComponent(searchQuery.trim())}`, { scroll: false });
  }

  const handlePinDeleted = (deletedPinId: string) => {
    const updatedPins = allPins.filter(p => p.id !== deletedPinId);
    setAllPins(updatedPins);
  }
  
  const handlePinUploadedOrUpdated = () => {
    fetchPins(); // Refetch all pins
  }

  const handleOpenUploadModal = (pin = null) => {
    setPinToEdit(pin);
    setUploadModalOpen(true);
  }
  
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = e.target.value;
    // If user starts typing, exit insight view
    if (newQuery.trim() !== '' && isInsightView) {
      setIsInsightView(false);
    }
    setSearchQuery(newQuery);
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
          <DropdownMenuItem onSelect={toggleInsightView}>
            <BarChart className="mr-2 h-4 w-4" />
            <span>Insights</span>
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
    return <AdminAuth onAuthenticated={() => {
        setIsAuthenticated(true)
        const role = sessionStorage.getItem('adminRole');
        setUserRole(role);
        fetchPins();
    }} />;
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
      <div className="flex h-screen w-full bg-white font-sans text-gray-900 overflow-hidden">
        <main 
          className="flex-1 h-full overflow-y-auto"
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
                    placeholder="Search by title, description, or tag..." 
                    className="bg-transparent border-none outline-none w-full text-base placeholder-gray-500 font-normal"
                    value={searchQuery}
                    onChange={handleSearchChange}
                  />
                </div>
              </form>
              
              <div className="flex items-center gap-2">
                {renderAuthButtons()}
              </div>
            </div>
            
            {/* Search Filters */}
            {searchQuery && !isInsightView && (
              <div className="flex items-center justify-center gap-4 mt-4">
                <Button 
                    variant={activeSearchFilters.sort === 'new' ? 'default' : 'secondary'} 
                    onClick={() => handleSearchFilterClick('new', 'sort')}
                    className="rounded-md h-9 px-4 flex items-center gap-2"
                >
                    <Sparkles size={16} />
                    <span>New</span>
                </Button>
                <Button 
                    variant={activeSearchFilters.sort === 'top' ? 'default' : 'secondary'} 
                    onClick={() => handleSearchFilterClick('top', 'sort')}
                    className="rounded-md h-9 px-4 flex items-center gap-2"
                >
                    <TrendingUp size={16} />
                    <span>Top</span>
                </Button>
                <Button 
                    variant={activeSearchFilters.type === 'image' ? 'default' : 'secondary'} 
                    onClick={() => handleSearchFilterClick('image', 'type')}
                    className="rounded-md h-9 px-4 flex items-center gap-2"
                >
                    <Image size={16} />
                    <span>Image</span>
                </Button>
                <Button 
                    variant={activeSearchFilters.type === 'video' ? 'default' : 'secondary'} 
                    onClick={() => handleSearchFilterClick('video', 'type')}
                    className="rounded-md h-9 px-4 flex items-center gap-2"
                >
                    <Video size={16} />
                    <span>Video</span>
                </Button>
              </div>
            )}
            
            {/* Insight Filters */}
            {isInsightView && (
              <div className="flex flex-col gap-4 mt-4">
                  <div className="flex items-center justify-center gap-2">
                      <span className="text-sm font-semibold text-gray-500">Sort by:</span>
                      <Button variant={activeInsightSort === 'views' ? 'default' : 'secondary'} onClick={() => setActiveInsightSort('views')} size="sm"><Eye size={16} className="mr-1.5"/>Most Viewed</Button>
                      <Button variant={activeInsightSort === 'likes' ? 'default' : 'secondary'} onClick={() => setActiveInsightSort('likes')} size="sm"><Heart size={16} className="mr-1.5"/>Most Liked</Button>
                      <Button variant={activeInsightSort === 'shares' ? 'default' : 'secondary'} onClick={() => setActiveInsightSort('shares')} size="sm"><Send size={16} className="mr-1.5"/>Most Shared</Button>
                      <Button variant={activeInsightSort === 'downloads' ? 'default' : 'secondary'} onClick={() => setActiveInsightSort('downloads')} size="sm"><ArrowDownToLine size={16} className="mr-1.5"/>Most Downloaded</Button>
                  </div>
                  <div className="flex items-center justify-center gap-2">
                      <span className="text-sm font-semibold text-gray-500">Type:</span>
                      <Button variant={activeInsightType === 'all' ? 'default' : 'secondary'} onClick={() => setActiveInsightType('all')} size="sm"><Grid size={16} className="mr-1.5"/>All</Button>
                      <Button variant={activeInsightType === 'image' ? 'default' : 'secondary'} onClick={() => setActiveInsightType('image')} size="sm"><Image size={16} className="mr-1.5"/>Image</Button>
                      <Button variant={activeInsightType === 'video' ? 'default' : 'secondary'} onClick={() => setActiveInsightType('video')} size="sm"><Video size={16} className="mr-1.5"/>Video</Button>
                  </div>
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
                <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 2xl:columns-6 gap-4">
                  {pinsToDisplay.map((pin) => (
                    <div key={pin.id} className="mb-4 break-inside-avoid">
                      <AdminPinCard pin={pin} onPinDeleted={handlePinDeleted} onEdit={() => handleOpenUploadModal(pin)} />
                    </div>
                  ))}
                </div>

                {pinsToDisplay.length === 0 && (
                  <div className="py-16 text-center text-gray-500">
                    {searchQuery && !isInsightView ? (
                        <>
                            <h2 className="text-2xl font-semibold mb-2">No results found for &quot;{searchQuery}&quot;.</h2>
                            <p>Try a different keyword or adjust your filters.</p>
                        </>
                    ) : (
                        <>
                            <h2 className="text-2xl font-semibold mb-2">No content to display.</h2>
                            <p>Try adjusting your filters or upload some content.</p>
                        </>
                    )}
                  </div>
                )}
              </>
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

    