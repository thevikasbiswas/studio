
'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { 
  Search,
  Users,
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
  X,
  Filter as FilterIcon,
  Settings,
  Sparkles,
  FileSearch,
  UserCircle,
  LogIn,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { AdminPinCard } from '@/components/AdminPinCard';
import { Button } from '@/components/ui/button';
import UploadDialog from '@/components/UploadDialog';
import { slugify } from '@/lib/utils';
import ManagerDialog from '@/components/ManagerDialog';
import SiteSettingsDialog from '@/components/SiteSettingsDialog';
import QuickViewDialog from '@/components/QuickViewDialog';
import SearchDataDialog from '@/components/SearchDataDialog';
import { saveSearchQuery } from '@/lib/search-history';
import AdminLogin from '@/components/AdminLogin';

const getInitialPins = () => {
    if (typeof window === 'undefined') {
        return [];
    }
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
    return [];
}

type SearchSortFilter = 'new' | 'top';
type SearchTypeFilter = 'image' | 'video';

type InsightSortFilter = 'views' | 'likes' | 'shares' | 'downloads' | 'newest';
type InsightTypeFilter = 'all' | 'image' | 'video';

function AdminPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get('q') || '';
  const uploaderFilter = searchParams.get('uploaderId');
  const fromManager = searchParams.get('fromManager') === 'true';

  const [isManagerModalOpen, setManagerModalOpen] = useState(false);
  const [isSettingsModalOpen, setSettingsModalOpen] = useState(false);
  const [isOverviewModalOpen, setOverviewModalOpen] = useState(false);
  const [isSearchDataModalOpen, setSearchDataModalOpen] = useState(false);
  const [pinToEdit, setPinToEdit] = useState<any | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const [allPins, setAllPins] = useState<any[]>([]);
  const [pinsToDisplay, setPinsToDisplay] = useState<any[]>([]);
  
  const [initialLoading, setInitialLoading] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery);
  const [activeSearchFilters, setActiveSearchFilters] = useState<{ sort: SearchSortFilter | null, type: SearchTypeFilter | null }>({ sort: null, type: null });

  const [isFilterView, setIsFilterView] = useState(false);
  const [activeFilterSort, setActiveFilterSort] = useState<InsightSortFilter>('newest');
  const [activeFilterType, setActiveFilterType] = useState<InsightTypeFilter>('all');
  
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [uploaderId, setUploaderId] = useState<string | null>(null);

  const [siteSettings, setSiteSettings] = useState<{logo?: string, name?: string}>({});

  const [uploaderName, setUploaderName] = useState<string>('');

  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchableTerms, setSearchableTerms] = useState<string[]>([]);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  const fetchPins = useCallback(() => {
    const pinsData = getInitialPins();
    setAllPins(pinsData);

    const terms = new Set<string>();
    pinsData.forEach(pin => {
      terms.add(pin.title.toLowerCase());
      (pin.tags || []).forEach(tag => terms.add(tag.toLowerCase()));
    });
    setSearchableTerms(Array.from(terms));
  }, []);
  
  const handleSuccessfulLogin = (role: string, id: string, name: string) => {
    if (typeof window !== 'undefined') {
        sessionStorage.setItem('isAdminAuthenticated', 'true');
        sessionStorage.setItem('adminRole', role);
        sessionStorage.setItem('uploaderId', id);
        sessionStorage.setItem('userName', name);
    }
    setIsAuthenticated(true);
    setUserRole(role);
    setUploaderId(id);
    setUserName(name);
    fetchPins();
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const authStatus = sessionStorage.getItem('isAdminAuthenticated') === 'true';
    if(authStatus) {
      setIsAuthenticated(true);
      const role = sessionStorage.getItem('adminRole');
      setUserRole(role);
      setUploaderId(sessionStorage.getItem('uploaderId'));
      const storedName = sessionStorage.getItem('userName') || 'User';
      setUserName(storedName);
      fetchPins();
    } else {
        setIsAuthenticated(false);
    }
    setInitialLoading(false);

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

   useEffect(() => {
    if (uploaderFilter) {
      setSearchQuery('');
      setSubmittedQuery('');
      setIsFilterView(false);

      try {
        let nameToSet = uploaderFilter;
        if (uploaderFilter === 'superadmin') {
          nameToSet = 'Admin';
        } else {
          const managers = JSON.parse(localStorage.getItem('managerPasswords') || '[]');
          const manager = managers.find(m => m.id === uploaderFilter);
          if (manager) nameToSet = manager.name.split(' ')[0];
        }
         setUploaderName(nameToSet);
      } catch {
        setUploaderName(uploaderFilter);
      }

    } else {
      setUploaderName('');
    }
  }, [uploaderFilter]);


  const handleSignOut = () => {
    sessionStorage.removeItem('isAdminAuthenticated');
    sessionStorage.removeItem('adminRole');
    sessionStorage.removeItem('uploaderId');
    sessionStorage.removeItem('userName');
    setUserRole(null);
    setUserName(null);
    setUploaderId(null);
    setIsAuthenticated(false);
    router.push('/');
  }

  const handleSearchFilterClick = (filter: SearchSortFilter | SearchTypeFilter, group: 'sort' | 'type') => {
    setActiveSearchFilters(prev => {
        const currentFilterValue = prev[group];
        const newFilterValue = currentFilterValue === filter ? null : filter;
        return { ...prev, [group]: newFilterValue };
    });
  }

  const toggleFilterView = () => {
    const enteringFilterView = !isFilterView;
    setIsFilterView(enteringFilterView);
    if (enteringFilterView) {
        setSearchQuery(''); 
        setSubmittedQuery('');
        router.push('/admin', { scroll: false });
    }
  };

  useEffect(() => {
    if (initialLoading || !isAuthenticated) return;

    let processedPins = [...allPins];

    if (uploaderFilter) {
        processedPins = processedPins.filter(p => p.uploaderId === uploaderFilter);
    } else if (isFilterView) {
        if (activeFilterType !== 'all') {
            processedPins = processedPins.filter(p => p.mediaType === activeFilterType);
        }
        
        let sortField: 'viewCount' | 'likes' | 'shares' | 'downloads' | 'id' = 'id';
        switch(activeFilterSort) {
            case 'views': sortField = 'viewCount'; break;
            case 'likes': sortField = 'likes'; break;
            case 'shares': sortField = 'shares'; break;
            case 'downloads': sortField = 'downloads'; break;
            case 'newest':
            default:
                 processedPins.sort((a, b) => parseInt(b.id.split('-')[1]) - parseInt(a.id.split('-')[1]));
                 break;
        }

        if (sortField !== 'id') {
             processedPins.sort((a, b) => (b[sortField] || 0) - (a[sortField] || 0));
        }

    } else if (submittedQuery.trim()) {
        const lowerCaseQuery = submittedQuery.toLowerCase();
        processedPins = processedPins.filter(pin => {
            const titleMatch = pin.title.toLowerCase().includes(lowerCaseQuery);
            const descriptionMatch = (pin.description || '').toLowerCase().includes(lowerCaseQuery);
            const tagsMatch = (pin.tags || []).some(tag => tag.toLowerCase().includes(lowerCaseQuery));
            return titleMatch || descriptionMatch || tagsMatch;
        });
        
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
    } else {
         processedPins.sort((a, b) => parseInt(b.id.split('-')[1]) - parseInt(a.id.split('-')[1]));
    }

    setPinsToDisplay(processedPins);

  }, [submittedQuery, allPins, initialLoading, isAuthenticated, activeSearchFilters, isFilterView, activeFilterSort, activeFilterType, uploaderFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedQuery = searchQuery.trim();
    if (trimmedQuery) {
        saveSearchQuery(trimmedQuery);
    }
    setSubmittedQuery(trimmedQuery);
    if (isFilterView || uploaderFilter) {
        setIsFilterView(false);
    }
    setShowSuggestions(false);
    router.push(`/admin?q=${encodeURIComponent(trimmedQuery)}`, { scroll: false });
  }

  const handlePinDeleted = (deletedPinId: string) => {
    const updatedPins = allPins.filter(p => p.id !== deletedPinId);
    setAllPins(updatedPins);
  }
  
  const handlePinUploadedOrUpdated = () => {
    fetchPins(); 
  }

  const handleOpenUploadModal = (pin: any | null = null) => {
    setPinToEdit(pin);
    setIsUploadModalOpen(true);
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
      if (!uploaderFilter) {
          setSubmittedQuery('');
          router.push(`/admin`, { scroll: false });
      }
    }
  }

  const handleSuggestionClick = (suggestion: string) => {
    setSearchQuery(suggestion);
    setSubmittedQuery(suggestion);
    saveSearchQuery(suggestion);
    setShowSuggestions(false);
    if (isFilterView || uploaderFilter) {
        setIsFilterView(false);
    }
    router.push(`/admin?q=${encodeURIComponent(suggestion)}`, { scroll: false });
  };

  const handleFilterTypeClick = (type: 'image' | 'video') => {
    setActiveFilterType(prev => (prev === type ? 'all' : type));
  };
  
  const handleFilterSortClick = (sort: InsightSortFilter) => {
    setActiveFilterSort(prev => (prev === sort ? 'newest' : sort));
  };

  const onSettingsSaved = (settings) => {
    setSiteSettings(settings);
  };
  
  const handleClearUploaderFilter = () => {
    if (fromManager) {
        router.push('/admin');
        setTimeout(() => setManagerModalOpen(true), 0);
    } else {
        router.push('/admin');
    }
  };

  const handleProfileClick = () => {
    if (uploaderId) {
      router.push(`/admin?uploaderId=${uploaderId}&fromManager=false`);
      setSearchQuery('');
      setSubmittedQuery('');
    }
  }
  
  const handleClearSearch = () => {
    setSearchQuery('');
    setSubmittedQuery('');
    setActiveSearchFilters({ sort: null, type: null });
    setIsFilterView(false);
    router.push('/admin', { scroll: false });
  };
  
  const handleLogoClick = () => {
    router.push('/admin');
  }
  
  const renderAuthButtons = () => {
    return (
      <>
       <Button onClick={() => handleOpenUploadModal()} className="bg-primary text-white rounded-full px-6 py-3 text-base font-bold hover:bg-primary/90 transition-colors">
          Upload
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="rounded-full focus-visible:ring-0 focus-visible:ring-offset-0">
            <MoreVertical className="h-5 w-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[200px]">
           {userName && (
              <>
                <DropdownMenuItem onSelect={handleProfileClick} className="focus:bg-accent focus:text-accent-foreground cursor-pointer">
                  <div className="flex items-center gap-2 py-1">
                    <UserCircle size={20} className="text-gray-400" />
                    <div>
                      <p className="font-semibold text-sm leading-none">{userName}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {userRole === 'superadmin' ? 'Admin' : (userRole === 'manager' ? 'Manager' : 'User')}
                      </p>
                    </div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuGroup>
                <DropdownMenuItem onSelect={() => setOverviewModalOpen(true)} className="text-sm py-1.5 cursor-pointer">
                  <BarChart className="mr-3 h-4 w-4" />
                  <span>Overview</span>
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={toggleFilterView} className="text-sm py-1.5 cursor-pointer">
                  <FilterIcon className="mr-3 h-4 w-4" />
                  <span>Filter</span>
                </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setSearchDataModalOpen(true)} className="text-sm py-1.5 cursor-pointer">
                <FileSearch className="mr-3 h-4 w-4" />
                <span>Searches</span>
            </DropdownMenuItem>
            {userRole === 'superadmin' && (
                <>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                    <DropdownMenuItem onSelect={() => setManagerModalOpen(true)} className="text-sm py-1.5 cursor-pointer">
                      <Users className="mr-3 h-4 w-4" />
                      <span>Managers</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setSettingsModalOpen(true)} className="text-sm py-1.5 cursor-pointer">
                      <Settings className="mr-3 h-4 w-4" />
                      <span>Settings</span>
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                </>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onSelect={handleSignOut} 
              className="text-sm py-1.5 cursor-pointer focus:bg-accent focus:text-accent-foreground"
            >
                <LogOut className="mr-3 h-4 w-4" />
                <span>Sign Out</span>
            </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      </>
    );
  }

  const renderFilterBar = () => {
    const showFilterBar = uploaderFilter || isFilterView || (submittedQuery && !isFilterView);
    if (!showFilterBar) return null;

    return (
      <div className="bg-white">
        <div className="container mx-auto px-4 py-2 flex items-center justify-center">
            {uploaderFilter && (
                <div className="flex items-center gap-2">
                    <p className="text-sm text-gray-700">
                        Watching {fromManager ? `${uploaderName}'s work on gallery.` : 'your uploads.'}
                    </p>
                    <Button variant="link" className="text-sm p-0 h-auto" onClick={handleClearUploaderFilter}>Clear Filter</Button>
                </div>
            )}
            {submittedQuery && !isFilterView && !uploaderFilter && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Button 
                    variant={activeSearchFilters.sort === 'new' ? 'primary-black' : 'secondary'} 
                    onClick={() => handleSearchFilterClick('new', 'sort')}
                    className="rounded-md h-9 px-4 flex items-center gap-2"
                >
                    <Sparkles size={16} />
                    <span>New</span>
                </Button>
                <Button 
                    variant={activeSearchFilters.sort === 'top' ? 'primary-black' : 'secondary'} 
                    onClick={() => handleSearchFilterClick('top', 'sort')}
                    className="rounded-md h-9 px-4 flex items-center gap-2"
                >
                    <TrendingUp size={16} />
                    <span>Top</span>
                </Button>
                <Button 
                    variant={activeSearchFilters.type === 'image' ? 'primary-black' : 'secondary'} 
                    onClick={() => handleSearchFilterClick('image', 'type')}
                    className="rounded-md h-9 px-4 flex items-center gap-2"
                >
                    <Image size={16} />
                    <span>Image</span>
                </Button>
                <Button 
                    variant={activeSearchFilters.type === 'video' ? 'primary-black' : 'secondary'} 
                    onClick={() => handleSearchFilterClick('video', 'type')}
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
            {isFilterView && !uploaderFilter && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Button variant={activeFilterSort === 'views' ? 'primary-black' : 'secondary'} onClick={() => handleFilterSortClick('views')} className="rounded-md h-9 px-4 flex items-center gap-2"><Eye size={16}/>Top Viewed</Button>
                <Button variant={activeFilterSort === 'likes' ? 'primary-black' : 'secondary'} onClick={() => handleFilterSortClick('likes')} className="rounded-md h-9 px-4 flex items-center gap-2"><Heart size={16}/>Top Liked</Button>
                <Button variant={activeFilterSort === 'shares' ? 'primary-black' : 'secondary'} onClick={() => handleFilterSortClick('shares')} className="rounded-md h-9 px-4 flex items-center gap-2"><Send size={16}/>Top Shared</Button>
                <Button variant={activeFilterSort === 'downloads' ? 'primary-black' : 'secondary'} onClick={() => handleFilterSortClick('downloads')} className="rounded-md h-9 px-4 flex items-center gap-2"><ArrowDownToLine size={16}/>Top Downloads</Button>
                <div className="h-6 w-px bg-gray-300"></div>
                <Button variant={activeFilterType === 'image' ? 'primary-black' : 'secondary'} onClick={() => handleFilterTypeClick('image')} className="rounded-md h-9 px-4 flex items-center gap-2"><Image size={16}/>Image</Button>
                <Button variant={activeFilterType === 'video' ? 'primary-black' : 'secondary'} onClick={() => handleFilterTypeClick('video')} className="rounded-md h-9 px-4 flex items-center gap-2"><Video size={16}/>Video</Button>
                <Button variant="ghost" size="icon" onClick={toggleFilterView}>
                    <X size={20} />
                </Button>
              </div>
            )}
        </div>
      </div>
    );
  };

  if (initialLoading) {
    return (
        <div className="fixed inset-0 bg-background z-[200] flex items-center justify-center">
            <div role="status">
                <svg aria-hidden="true" className="inline w-10 h-10 text-gray-200 animate-spin dark:text-gray-600 fill-primary" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/>
                    <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0492C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill"/>
                </svg>
                <span className="sr-only">Loading...</span>
            </div>
        </div>
    );
  }

  if (!isAuthenticated) {
    return <AdminLogin onLoginSuccess={handleSuccessfulLogin} />;
  }

  return (
    <>
      <UploadDialog 
        isOpen={isUploadModalOpen}
        onOpenChange={setIsUploadModalOpen}
        pinToEdit={pinToEdit}
        onClose={() => setPinToEdit(null)}
        onPinUploaded={handlePinUploadedOrUpdated}
      />
      <ManagerDialog 
        isOpen={isManagerModalOpen}
        onOpenChange={setManagerModalOpen}
      />
      <SiteSettingsDialog
        isOpen={isSettingsModalOpen}
        onOpenChange={setSettingsModalOpen}
        onSettingsSaved={onSettingsSaved}
      />
      <QuickViewDialog
        isOpen={isOverviewModalOpen}
        onOpenChange={setOverviewModalOpen}
      />
      <SearchDataDialog
        isOpen={isSearchDataModalOpen}
        onOpenChange={setSearchDataModalOpen}
      />
      <div className="flex flex-col h-screen w-full bg-white font-sans text-gray-900">
        
          <header className="sticky top-0 z-40 bg-white p-4">
            <div className="flex items-center gap-4 w-full">
              <div onClick={handleLogoClick} className="w-32 h-14 flex items-center justify-center cursor-pointer flex-shrink-0">
                 <div className="w-full h-full flex items-center justify-center">
                  {siteSettings.logo ? (
                    <img 
                      src={siteSettings.logo}
                      alt={siteSettings.name || "Site Logo"}
                      className="h-12 w-auto object-contain"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 rounded-md"></div>
                  )}
                </div>
              </div>

              <form onSubmit={handleSearchSubmit} className="flex-1" ref={searchContainerRef}>
                <div className="relative flex-1 bg-gray-100 hover:bg-gray-200 transition-colors h-12 rounded-2xl flex items-center px-4 gap-3">
                  <Search className="text-gray-500" size={20} />
                  <input 
                    type="text" 
                    placeholder="Search by title, description, or tag..." 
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

          <main className="flex-1 overflow-y-auto">
          <div className="px-4 py-2">
            
            {pinsToDisplay.length > 0 &&
              <>
                <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 2xl:columns-6 gap-4">
                  {pinsToDisplay.map((pin) => (
                    <div key={pin.id} className="mb-4 break-inside-avoid">
                      <AdminPinCard 
                        pin={pin} 
                        onPinDeleted={handlePinDeleted} 
                        onEdit={() => handleOpenUploadModal(pin)}
                        userRole={userRole}
                        loggedInUploaderId={uploaderId}
                      />
                    </div>
                  ))}
                </div>
              </>
            }

            {pinsToDisplay.length === 0 && (
              <div className="py-16 text-center text-gray-500">
                {submittedQuery && !isFilterView ? (
                    <>
                        <h2 className="text-2xl font-semibold mb-2">No results found for &quot;{submittedQuery}&quot;.</h2>
                        <p>Try a different keyword or adjust your filters.</p>
                    </>
                ) : uploaderFilter ? (
                    <>
                        <h2 className="text-2xl font-semibold mb-2">No Uploads Found</h2>
                        <p>This manager has not uploaded any content yet.</p>
                    </>
                ) : (
                    <>
                        <h2 className="text-2xl font-semibold mb-2">No content to display.</h2>
                        <p>Try adjusting your filters or upload some content.</p>
                    </>
                )}
              </div>
            )}
          </div>

        </main>
      </div>
    </>
  );
}

export default AdminPage;

    