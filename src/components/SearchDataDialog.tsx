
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
import { Copy } from 'lucide-react';
import { getSearchDataForDate, SearchRecord } from '@/lib/search-history';
import { getMissedSearchDataForDate, MissedSearchRecord } from '@/lib/missed-search-history';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';

interface SearchDataDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const getTodayInIST = () => {
    const now = new Date();
    const offset = 5.5 * 60 * 60 * 1000;
    const istDate = new Date(now.getTime() + offset);
    return istDate.toISOString().split('T')[0]; // YYYY-MM-DD format
};

const formatDate = (date: Date) => {
    const day = String(date.getUTCDate()).padStart(2, '0');
    const month = date.toLocaleString('default', { month: 'short', timeZone: 'UTC' });
    return { day, month };
};

const SearchDataDialog: React.FC<SearchDataDialogProps> = ({ isOpen, onOpenChange }) => {
  const [recentSearches, setRecentSearches] = useState<SearchRecord[]>([]);
  const [topSearches, setTopSearches] = useState<{ term: string; count: number }[]>([]);
  const [missedSearches, setMissedSearches] = useState<MissedSearchRecord[]>([]);
  
  const [last7Days, setLast7Days] = useState<{ date: string; day: string; month: string }[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(getTodayInIST());
  
  const { toast } = useToast();
  
  const processSearchData = useCallback((date: string) => {
    const dataForDate = getSearchDataForDate(date);
    const missedDataForDate = getMissedSearchDataForDate(date);

    setRecentSearches([...dataForDate].reverse());
    setMissedSearches([...missedDataForDate].reverse());

    const counts: { [key: string]: number } = {};
    dataForDate.forEach(record => {
      counts[record.term] = (counts[record.term] || 0) + 1;
    });
    
    const sortedTop = Object.entries(counts)
      .map(([term, count]) => ({ term, count }))
      .sort((a, b) => b.count - a.count);
      
    setTopSearches(sortedTop);
  }, []);

  useEffect(() => {
    if (isOpen) {
        const dates = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date();
            d.setUTCHours(0,0,0,0);
            d.setUTCDate(d.getUTCDate() - i);
            const { day, month } = formatDate(d);
            dates.push({ date: d.toISOString().split('T')[0], day, month });
        }
        setLast7Days(dates.reverse());

        const todayStr = getTodayInIST();
        setSelectedDate(todayStr);
        processSearchData(todayStr);
    }
  }, [isOpen, processSearchData]);

  useEffect(() => {
    if (isOpen) {
      processSearchData(selectedDate);
    }
  }, [selectedDate, isOpen, processSearchData]);

  const copyToClipboard = (data: any[], type: 'recent' | 'top' | 'missed') => {
    if (data.length === 0) return;

    let textToCopy: string;
    if (type === 'top') {
      textToCopy = data.map((item: {term: string, count: number}) => `${item.term} (${item.count})`).join('\n');
    } else {
      textToCopy = data.map((item: { term: string }) => item.term).join('\n');
    }

    navigator.clipboard.writeText(textToCopy).then(() => {
      toast({
        title: 'Copied to clipboard!',
        description: `The list of ${type} searches has been copied.`,
      });
    });
  };

  const SearchList = ({ title, items, renderItem, onCopy, copyType, icon }) => (
    <div className="space-y-3 flex flex-col h-full">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
            {icon}
            <h3 className="font-semibold text-lg text-gray-800">{title}</h3>
        </div>
        <Button variant="ghost" size="icon" onClick={() => onCopy(items, copyType)} disabled={items.length === 0}>
            <Copy size={16} />
        </Button>
      </div>
      <ScrollArea className="flex-grow rounded-md border p-3 bg-gray-50 h-72">
        {items.length > 0 ? (
          <div className="space-y-2">
            {items.map(renderItem)}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-gray-500">No data for this day.</p>
          </div>
        )}
      </ScrollArea>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-6xl grid-rows-[auto,1fr,auto] p-0 max-h-[90vh]">
        <DialogHeader className="p-6 pb-4">
          <DialogTitle className="text-2xl font-bold">Search Data</DialogTitle>
          <DialogDescription>
            See what users are searching for on your site. Data resets daily at 12:00 AM IST.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-full">
            <div className="px-6 pb-6 space-y-6">
                <div className="py-2">
                    <div className="grid grid-cols-7 gap-4">
                        {last7Days.map(({ date, day, month }, index) => (
                        <div 
                            key={date} 
                            onClick={() => setSelectedDate(date)}
                            style={{ animationDelay: `${index * 50}ms` }}
                            className={cn(
                                "rounded-lg shadow-md cursor-pointer transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg opacity-0 animate-in fade-in-0 slide-in-from-top-4 fill-mode-forwards",
                                selectedDate === date && "ring-2 ring-offset-2 ring-red-500"
                            )}
                        >
                            <div className="bg-red-600 text-white text-center py-1 rounded-t-lg">
                                <span className="text-xs font-bold uppercase tracking-wider">{month}</span>
                            </div>
                            <div className="bg-white text-center py-2 rounded-b-lg">
                                <span className="text-3xl font-bold text-gray-800">{day}</span>
                            </div>
                        </div>
                        ))}
                    </div>
                </div>

                <Separator />
                
                <div className="grid md:grid-cols-3 gap-8 h-[24rem]">
                    <SearchList
                        title="Recent Searches"
                        items={recentSearches}
                        copyType="recent"
                        onCopy={copyToClipboard}
                        icon={null}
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
                        title="Top Searches"
                        items={topSearches}
                        copyType="top"
                        icon={null}
                        onCopy={copyToClipboard}
                        renderItem={(item, index) => (
                            <div key={index} className="flex justify-between items-center text-sm p-2 rounded bg-white">
                                <span>{item.term}</span>
                                <span className="font-bold bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs">
                                    {item.count}
                                </span>
                            </div>
                        )}
                    />
                    <SearchList
                        title="Missed Searches"
                        items={missedSearches}
                        copyType="missed"
                        icon={null}
                        onCopy={copyToClipboard}
                        renderItem={(record, index) => (
                             <div key={index} className="flex justify-between items-center text-sm p-2 rounded bg-white">
                                <span className="truncate pr-4">{record.term}</span>
                                <span className="text-gray-500 flex-shrink-0">
                                {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        )}
                    />
                </div>
            </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default SearchDataDialog;
