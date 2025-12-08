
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
  ArrowDownToLine,
  Eye,
  Grid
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

type SortFilter = 'all' |'new' | 'viewed' | 'liked' | 'shared' | 'downloaded';
type TypeFilter = 'image' | 'video' | null;

function AdminPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get('q') || '';
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isUploadModalOpen, setUploadModalOpen] = useState(false);
  const [isManagerModalOpen, setManagerModalOpen] = useState(false);
  const [pinToEdit, setPinToEdit] = useState(null);

  const [allPins, setAllPins] = useState([]);
  const [pinsToDisplay, setPinsToDisplay] = useState([]);
  
  const [initialLoading, setInitialLoading] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [activeSort, setActiveSort] = useState<SortFilter>('all');
  const [activeType, setActiveType] = useState<TypeFilter>(null);
  
  const [userRole, setUserRole] = useState<string | null>(null);
  
  const fetchPins = useCallback(() => {
    setInitialLoading(true);
    const pinsData = getInitialPins();
    setAllPins(pinsData);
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

  useEffect(() => {
    if (initialLoading || !isAuthenticated) return;

    const performFilterAndSort = () => {
        let filteredPins = [...allPins];

        // 1. Filter by search query
        if (searchQuery.trim()) {
            const lowerCaseQuery = searchQuery.toLowerCase();
            filteredPins = filteredPins.filter(pin => {
                const titleMatch = pin.title.toLowerCase().includes(lowerCaseQuery);
                const descriptionMatch = pin.description.toLowerCase().includes(lowerCaseQuery);
                const tagsMatch = pin.tags.some(tag => tag.toLowerCase().includes(lowerCaseQuery));
                return titleMatch || descriptionMatch || tagsMatch;
            });
        }

        // 2. Filter by media type
        if (activeType) {
            filteredPins = filteredPins.filter(p => p.mediaType === activeType);
        }

        // 3. Sort
        switch(activeSort) {
            case 'new':
                filteredPins.sort((a, b) => parseInt(b.id.split('-')[1]) - parseInt(a.id.split('-')[1]));
                break;
            case 'viewed':
                filteredPins.sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
                break;
            case 'liked':
                filteredPins.sort((a, b) => (b.likes || 0) - (a.likes || 0));
                break;
            case 'shared':
                filteredPins.sort((a, b) => (b.shares || 0) - (a.shares || 0));
                break;
            case 'downloaded':
                filteredPins.sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
                break;
            case 'all':
            default:
                // Default chronological order (newest first)
                filteredPins.sort((a, b) => parseInt(b.id.split('-')[1]) - parseInt(a.id.split('-')[1]));
                break;
        }

        setPinsToDisplay(filteredPins);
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
              <div className="flex items-center justify-center gap-2 mt-4 flex-wrap">
                <Button variant={activeSort === 'all' ? 'default' : 'secondary'} onClick={() => setActiveSort('all')} className="rounded-md h-9 px-4 flex items-center gap-2"><Grid size={16} /><span>All</span></Button>
                <Button variant={activeSort === 'new' ? 'default' : 'secondary'} onClick={() => setActiveSort('new')} className="rounded-md h-9 px-4 flex items-center gap-2"><Sparkles size={16} /><span>Newest</span></Button>
                <Button variant={activeSort === 'viewed' ? 'default' : 'secondary'} onClick={() => setActiveSort('viewed')} className="rounded-md h-9 px-4 flex items-center gap-2"><Eye size={16} /><span>Most Viewed</span></Button>
                <Button variant={activeSort === 'liked' ? 'default' : 'secondary'} onClick={() => setActiveSort('liked')} className="rounded-md h-9 px-4 flex items-center gap-2"><Heart size={16} /><span>Most Liked</span></Button>
                <Button variant={activeSort === 'shared' ? 'default' : 'secondary'} onClick={() => setActiveSort('shared')} className="rounded-md h-9 px-4 flex items-center gap-2"><Send size={16} /><span>Most Shared</span></Button>
                <Button variant={activeSort === 'downloaded' ? 'default' : 'secondary'} onClick={() => setActiveSort('downloaded')} className="rounded-md h-9 px-4 flex items-center gap-2"><ArrowDownToLine size={16} /><span>Most Downloaded</span></Button>
                
                <div className="h-6 w-px bg-gray-300 mx-2"></div>
                
                <Button variant={activeType === null ? 'default' : 'secondary'} onClick={() => setActiveType(null)} className="rounded-md h-9 px-4">All Types</Button>
                <Button variant={activeType === 'image' ? 'default' : 'secondary'} onClick={() => setActiveType('image')} className="rounded-md h-9 px-4 flex items-center gap-2"><Image size={16} /><span>Images</span></Button>
                <Button variant={activeType === 'video' ? 'default' : 'secondary'} onClick={() => setActiveType('video')} className="rounded-md h-9 px-4 flex items-center gap-2"><Video size={16} /><span>Videos</span></Button>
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
                            <h2 className="text-2xl font-semibold mb-2">Your gallery is empty.</h2>
                            <p>Upload your first image or video to see it here.</p>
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
