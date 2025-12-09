
export interface SearchRecord {
  term: string;
  timestamp: number;
}

const SEARCH_HISTORY_KEY = 'searchHistory';
const ARCHIVED_SEARCH_KEY_PREFIX = 'archivedSearch_';
const IST_OFFSET = 5.5 * 60 * 60 * 1000; // 5.5 hours in milliseconds

/**
 * Gets the current date string in YYYY-MM-DD format based on India Standard Time.
 */
const getTodayInIST = (): string => {
    const now = new Date();
    const istDate = new Date(now.getTime() + IST_OFFSET);
    return istDate.toISOString().split('T')[0];
};

/**
 * Saves a new search query to localStorage.
 * @param term The search term to save.
 */
export const saveSearchQuery = (term: string) => {
  if (typeof window === 'undefined') return;
  archiveSearchData(); // Ensure data is archived before saving new data

  try {
    const today = getTodayInIST();
    const key = `${SEARCH_HISTORY_KEY}_${today}`;
    const history: SearchRecord[] = JSON.parse(localStorage.getItem(key) || '[]');
    
    history.push({ term, timestamp: Date.now() });
    
    localStorage.setItem(key, JSON.stringify(history));
  } catch (error) {
    console.error("Failed to save search query:", error);
  }
};


/**
 * Archives search data if the current day has changed.
 * Also cleans up archives older than 7 days.
 */
export const archiveSearchData = () => {
    if (typeof window === 'undefined') return;
    
    try {
        const today = getTodayInIST();

        // 1. Archive yesterday's data if it exists
        const yesterday = new Date();
        yesterday.setTime(yesterday.getTime() + IST_OFFSET);
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];
        
        const yesterdayKey = `${SEARCH_HISTORY_KEY}_${yesterdayStr}`;
        const yesterdayData = localStorage.getItem(yesterdayKey);
        
        if (yesterdayData) {
            const archiveKey = `${ARCHIVED_SEARCH_KEY_PREFIX}${yesterdayStr}`;
            if (!localStorage.getItem(archiveKey)) {
                localStorage.setItem(archiveKey, yesterdayData);
            }
            // We don't remove the `searchHistory_` key immediately, the cleanup process will handle it.
        }

        // 2. Clean up old data (older than 7 days)
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && (key.startsWith(SEARCH_HISTORY_KEY) || key.startsWith(ARCHIVED_SEARCH_KEY_PREFIX))) {
                const datePart = key.split('_').pop() || '';
                const keyDate = new Date(datePart);
                
                if (isNaN(keyDate.getTime())) continue;

                const sevenDaysAgo = new Date();
                sevenDaysAgo.setTime(sevenDaysAgo.getTime() + IST_OFFSET);
                sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

                if (keyDate < sevenDaysAgo) {
                    localStorage.removeItem(key);
                }
            }
        }
    } catch (error) {
        console.error("Failed to archive search data:", error);
    }
};

/**
 * Retrieves search data for a specific date (YYYY-MM-DD).
 * It checks both current and archived data.
 * @param date The date string in YYYY-MM-DD format.
 */
export const getSearchDataForDate = (date: string): SearchRecord[] => {
  if (typeof window === 'undefined') return [];
  
  try {
    const todayKey = `${SEARCH_HISTORY_KEY}_${date}`;
    const archiveKey = `${ARCHIVED_SEARCH_KEY_PREFIX}${date}`;
    
    const data = localStorage.getItem(todayKey) || localStorage.getItem(archiveKey);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error(`Failed to get search data for ${date}:`, error);
    return [];
  }
};

/**
 * Returns a list of dates for which archived data is available.
 */
export const getArchivedDates = (): string[] => {
    if (typeof window === 'undefined') return [];
    
    const dates: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(ARCHIVED_SEARCH_KEY_PREFIX)) {
            dates.push(key.replace(ARCHIVED_SEARCH_KEY_PREFIX, ''));
        }
    }
    return dates;
};
