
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

type SortFilter = 'new' | 'views' | 'likes' | 'shares' | 'downloads';
type TypeFilter = 'all' | 'image' | 'video';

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
  const [activeSort, setActiveSort] = useState<SortFilter>('new');
  const [activeType, setActiveType] = useState<TypeFilter>('all');
  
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

  useEffect(() => {
    if (initialLoading || !isAuthenticated) return;

    const performFilterAndSort = () => {
        let processedPins = [...allPins];

        // 1. Filter by search query
        if (searchQuery.trim()) {
            const lowerCaseQuery = searchQuery.toLowerCase();
            processedPins = processedPins.filter(pin => {
                const titleMatch = pin.title.toLowerCase().includes(lowerCaseQuery);
                const descriptionMatch = pin.description.toLowerCase().includes(lowerCaseQuery);
                const tagsMatch = pin.tags.some(tag => tag.toLowerCase().includes(lowerCaseQuery));
                return titleMatch || descriptionMatch || tagsMatch;
            });
        }
        
        // 2. Filter by media type
        if (activeType !== 'all') {
            processedPins = processedPins.filter(p => p.mediaType === activeType);
        }

        // 3. Sort the results
        switch(activeSort) {
            case 'new':
                processedPins.sort((a, b) => parseInt(b.id.split('-')[1]) - parseInt(a.id.split('-')[1]));
                break;
            case 'views':
                processedPins.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
                break;
            case 'likes':
                processedPins.sort((a, b) => (b.likes || 0) - (a.likes || 0));
                break;
            case 'shares':
                processedPins.sort((a, b) => (b.shares || 0) - (a.shares || 0));
                break;
            case 'downloads':
                processedPins.sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
                break;
        }

        setPinsToDisplay(processedPins);
    };

    const debounceTimer = setTimeout(performFilterAndSort, 200);
    return () => clearTimeout(debounceTimer);

  }, [searchQuery, allPins, initialLoading, activeSort, activeType, isAuthenticated]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </form>
              
              <div className="flex items-center gap-2">
                {renderAuthButtons()}
              </div>
            </div>
            
            <div className="flex items-center justify-between gap-4 mt-4">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-500">Sort by:</span>
                    <Button variant={activeSort === 'new' ? 'default' : 'secondary'} onClick={() => setActiveSort('new')} size="sm"><Sparkles size={16} className="mr-1.5"/>Newest</Button>
                    <Button variant={activeSort === 'views' ? 'default' : 'secondary'} onClick={() => setActiveSort('views')} size="sm"><TrendingUp size={16} className="mr-1.5"/>Most Viewed</Button>
                    <Button variant={activeSort === 'likes' ? 'default' : 'secondary'} onClick={() => setActiveSort('likes')} size="sm"><Heart size={16} className="mr-1.5"/>Most Liked</Button>
                    <Button variant={activeSort === 'shares' ? 'default' : 'secondary'} onClick={() => setActiveSort('shares')} size="sm"><Send size={16} className="mr-1.5"/>Most Shared</Button>
                    <Button variant={activeSort === 'downloads' ? 'default' : 'secondary'} onClick={() => setActiveSort('downloads')} size="sm"><ArrowDownToLine size={16} className="mr-1.5"/>Most Downloaded</Button>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-500">Type:</span>
                    <Button variant={activeType === 'all' ? 'default' : 'secondary'} onClick={() => setActiveType('all')} size="sm"><Grid size={16} className="mr-1.5"/>All</Button>
                    <Button variant={activeType === 'image' ? 'default' : 'secondary'} onClick={() => setActiveType('image')} size="sm"><Image size={16} className="mr-1.5"/>Image</Button>
                    <Button variant={activeType === 'video' ? 'default' : 'secondary'} onClick={() => setActiveType('video')} size="sm"><Video size={16} className="mr-1.5"/>Video</Button>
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
                <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 2xl:columns-6 gap-4">
                  {pinsToDisplay.map((pin) => (
                    <div key={pin.id} className="mb-4 break-inside-avoid">
                      <AdminPinCard pin={pin} onPinDeleted={handlePinDeleted} onEdit={() => handleOpenUploadModal(pin)} />
                    </div>
                  ))}
                </div>

                {pinsToDisplay.length === 0 && (
                  <div className="py-16 text-center text-gray-500">
                    {searchQuery ? (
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
