
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Download } from 'lucide-react';
import { archiveSearchData, getSearchDataForDate, getArchivedDates, SearchRecord } from '@/lib/search-history';

interface SearchDataDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const getTodayInIST = () => {
    const now = new Date();
    // IST is UTC+5:30
    const offset = 5.5 * 60 * 60 * 1000;
    const istDate = new Date(now.getTime() + offset);
    return istDate.toISOString().split('T')[0]; // YYYY-MM-DD format
};

const formatDate = (date: Date) => {
    const day = String(date.getUTCDate()).padStart(2, '0');
    const month = date.toLocaleString('default', { month: 'short', timeZone: 'UTC' });
    return `${day} ${month}`;
};

const SearchDataDialog: React.FC<SearchDataDialogProps> = ({ isOpen, onOpenChange }) => {
  const [recentSearches, setRecentSearches] = useState<SearchRecord[]>([]);
  const [topSearches, setTopSearches] = useState<{ term: string; count: number }[]>([]);
  const [last7Days, setLast7Days] = useState<{ date: string; formatted: string }[]>([]);
  const [archivedDates, setArchivedDates] = useState<string[]>([]);
  
  const processSearchData = useCallback(() => {
    archiveSearchData(); // Archive old data first
    
    const todayStr = getTodayInIST();
    const todayData = getSearchDataForDate(todayStr);

    // Recent searches are just the raw data, reversed
    setRecentSearches([...todayData].reverse());

    // Top searches are aggregated
    const counts: { [key: string]: number } = {};
    todayData.forEach(record => {
      counts[record.term] = (counts[record.term] || 0) + 1;
    });
    
    const sortedTop = Object.entries(counts)
      .map(([term, count]) => ({ term, count }))
      .sort((a, b) => b.count - a.count);
      
    setTopSearches(sortedTop);
    
    // Set up calendar
    const dates = [];
    for (let i = 0; i < 7; i++) {
        const d = new Date();
        d.setUTCHours(0,0,0,0);
        d.setUTCDate(d.getUTCDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        dates.push({ date: dateStr, formatted: formatDate(d) });
    }
    setLast7Days(dates.reverse());

    // Check which dates have archives
    setArchivedDates(getArchivedDates());

  }, []);

  useEffect(() => {
    if (isOpen) {
      processSearchData();
    }
  }, [isOpen, processSearchData]);
  
  const downloadCSV = (date: string) => {
    const data = getSearchDataForDate(date);
    if (!data.length) return;

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Term,Timestamp\r\n"; // Header
    data.forEach(row => {
      csvContent += `${row.term},${new Date(row.timestamp).toLocaleString()}\r\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `search_data_${date}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const SearchList = ({ title, items, renderItem }) => (
    <div className="space-y-3">
      <h3 className="font-semibold text-lg text-gray-800">{title}</h3>
      <ScrollArea className="h-72 rounded-md border p-3 bg-gray-50">
        {items.length > 0 ? (
          <div className="space-y-2">
            {items.map(renderItem)}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-gray-500">No data for today yet.</p>
          </div>
        )}
      </ScrollArea>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl grid-rows-[auto,1fr,auto] p-0 max-h-[90vh]">
        <DialogHeader className="p-6 pb-4">
          <DialogTitle className="text-2xl font-bold">Search Data</DialogTitle>
          <DialogDescription>
            See what users are searching for on your site. Data resets daily at 12:00 AM IST.
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 pb-6 space-y-6 overflow-y-auto">
            {/* Calendar View */}
            <div>
                <h3 className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wider">Download Daily History (CSV)</h3>
                <div className="grid grid-cols-7 gap-2">
                    {last7Days.map(({ date, formatted }) => (
                    <div key={date} className="flex flex-col items-center p-2 rounded-lg border bg-white">
                        <span className="text-xs font-medium text-gray-500">{formatted.split(' ')[1]}</span>
                        <span className="text-lg font-bold">{formatted.split(' ')[0]}</span>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="mt-1 h-8 w-8"
                            disabled={!archivedDates.includes(date) && date !== getTodayInIST()}
                            onClick={() => downloadCSV(date)}
                        >
                            <Download size={16} />
                        </Button>
                    </div>
                    ))}
                </div>
            </div>

            <Separator />
            
            {/* Today's Data */}
            <div className="grid md:grid-cols-2 gap-8">
                <SearchList
                    title="Recent Searches (Today)"
                    items={recentSearches}
                    renderItem={(record, index) => (
                        <div key={index} className="flex justify-between items-center text-sm p-2 rounded bg-white">
                            <span className="truncate pr-4">{record.term}</span>
                            <span className="text-gray-500 flex-shrink-0">
                            {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    )}
                />
                <SearchList
                    title="Top Searches (Today)"
                    items={topSearches}
                    renderItem={(item, index) => (
                        <div key={index} className="flex justify-between items-center text-sm p-2 rounded bg-white">
                            <span>{item.term}</span>
                            <span className="font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded-full text-xs">
                                {item.count}
                            </span>
                        </div>
                    )}
                />
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SearchDataDialog;
