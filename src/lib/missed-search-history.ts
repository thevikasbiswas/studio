
export interface MissedSearchRecord {
  term: string;
  timestamp: number;
}

const MISSED_SEARCH_HISTORY_KEY = 'missedSearchHistory';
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
 * Saves a new missed search query to localStorage.
 * @param term The search term to save.
 */
export const saveMissedSearchQuery = (term: string) => {
  if (typeof window === 'undefined') return;

  try {
    const today = getTodayInIST();
    const key = `${MISSED_SEARCH_HISTORY_KEY}_${today}`;
    const history: MissedSearchRecord[] = JSON.parse(localStorage.getItem(key) || '[]');
    
    // Avoid adding duplicates for the same session/day
    if (!history.some(record => record.term.toLowerCase() === term.toLowerCase())) {
        history.push({ term, timestamp: Date.now() });
        localStorage.setItem(key, JSON.stringify(history));
    }
  } catch (error) {
    console.error("Failed to save missed search query:", error);
  }
};


/**
 * Retrieves missed search data for a specific date (YYYY-MM-DD).
 * @param date The date string in YYYY-MM-DD format.
 */
export const getMissedSearchDataForDate = (date: string): MissedSearchRecord[] => {
  if (typeof window === 'undefined') return [];
  
  try {
    const key = `${MISSED_SEARCH_HISTORY_KEY}_${date}`;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error(`Failed to get missed search data for ${date}:`, error);
    return [];
  }
};
