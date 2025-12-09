
'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Wand2 } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { slugify } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';
import { analyzeMedia } from '@/ai/flows/analyze-media-flow';

interface UploadDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onPinUploaded: () => void;
  pinToEdit?: any | null;
}

const UploadDialog: React.FC<UploadDialogProps> = ({ isOpen, onOpenChange, onPinUploaded, pinToEdit }) => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStats, setUploadStats] = useState({ total: 0, images: 0, videos: 0 });
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // State for tag suggestions
  const [allTags, setAllTags] = useState<string[]>([]);
  const [tagSuggestions, setTagSuggestions] = useState<string[]>([]);
  const tagsInputRef = useRef<HTMLInputElement>(null);
  
  const router = useRouter();
  const { toast } = useToast();

  const isEditMode = !!pinToEdit;

  const resetForm = useCallback(() => {
    setFile(null);
    setPreview(null);
    setTitle('');
    setDescription('');
    setTags('');
    setIsUploading(false);
    setIsAnalyzing(false);
    setTagSuggestions([]);
  }, []);

  useEffect(() => {
    if (isEditMode && pinToEdit) {
      setTitle(pinToEdit.title || '');
      setDescription(pinToEdit.description || '');
      setTags((pinToEdit.tags || []).join(', '));
      setPreview(pinToEdit.imageUrl);
    } else {
      resetForm();
    }

    if (isOpen) {
        try {
            const uploaderId = sessionStorage.getItem('uploaderId');
            const userRole = sessionStorage.getItem('adminRole');
            const existingPins = JSON.parse(localStorage.getItem('userPins') || '[]');
            
            const pinsToCount = userRole === 'superadmin' 
                ? existingPins
                : existingPins.filter(pin => pin.uploaderId === uploaderId);

            const stats = pinsToCount
                .reduce((acc, pin) => {
                    acc.total++;
                    if (pin.mediaType === 'image') {
                        acc.images++;
                    } else if (pin.mediaType === 'video') {
                        acc.videos++;
                    }
                    return acc;
                }, { total: 0, images: 0, videos: 0 });
            
            setUploadStats(stats);
            
            // Extract all unique tags from all pins for suggestions
            const uniqueTags = new Set<string>();
            existingPins.forEach(pin => {
                if(pin.tags && Array.isArray(pin.tags)) {
                    pin.tags.forEach(tag => uniqueTags.add(tag.toLowerCase()));
                }
            });
            setAllTags(Array.from(uniqueTags));

        } catch (error) {
            console.error("Failed to read pins from local storage", error);
            setUploadStats({ total: 0, images: 0, videos: 0 });
            setAllTags([]);
        }
    }
  }, [pinToEdit, isEditMode, resetForm, isOpen]);
  
  const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const fileToArrayBuffer = (file: File): Promise<ArrayBuffer> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.onerror = (error) => reject(error);
      reader.readAsArrayBuffer(file);
    });
  }

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (isEditMode) return;

    const selectedFile = acceptedFiles[0];
    if (!selectedFile) return;

    if (preview) {
      URL.revokeObjectURL(preview);
    }
    
    const objectUrl = URL.createObjectURL(selectedFile);
    setFile(selectedFile);
    setPreview(objectUrl);
  }, [preview, isEditMode]);
  
  useEffect(() => {
    return () => {
      if (preview && !isEditMode) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview, isEditMode]);

  useEffect(() => {
    if (!isOpen || isEditMode) return;

    const handlePaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            onDrop([file]);
            event.preventDefault();
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);

    return () => {
      window.removeEventListener('paste', handlePaste);
    };
  }, [isOpen, onDrop, isEditMode]);
  
  const handleTagsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setTags(value);

    const currentTags = value.split(',').map(t => t.trim());
    const lastTagFragment = currentTags[currentTags.length - 1].toLowerCase();

    if (lastTagFragment) {
        const filteredSuggestions = allTags.filter(tag => 
            tag.toLowerCase().startsWith(lastTagFragment) && 
            !currentTags.slice(0, -1).includes(tag)
        );
        setTagSuggestions(filteredSuggestions);
    } else {
        setTagSuggestions([]);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    const currentTags = tags.split(',').map(t => t.trim());
    currentTags[currentTags.length - 1] = suggestion;
    setTags(currentTags.join(', ') + ', ');
    setTagSuggestions([]);
    tagsInputRef.current?.focus();
  };

  const handleAnalyzeMedia = async () => {
    if (!file && !isEditMode) {
      toast({
        variant: "destructive",
        title: "No Media Selected",
        description: "Please select a file to analyze.",
      });
      return;
    }
    setIsAnalyzing(true);
    try {
      let imageBuffer: Buffer;
      if (isEditMode) {
        // In edit mode, fetch the image from its URL and convert to buffer
        const response = await fetch(pinToEdit.imageUrl);
        const arrayBuffer = await response.arrayBuffer();
        imageBuffer = Buffer.from(arrayBuffer);
      } else {
        // In create mode, use the selected file
        const arrayBuffer = await fileToArrayBuffer(file!);
        imageBuffer = Buffer.from(arrayBuffer);
      }
      
      const result = await analyzeMedia(imageBuffer);

      setTitle(result.title);
      setDescription(result.description);
      setTags(result.tags.join(', '));
      
      toast({
        title: "Analysis Complete",
        description: "AI has generated a title, description, and tags.",
      });
    } catch (error) {
      console.error("AI analysis failed:", error);
      toast({
        variant: "destructive",
        title: "AI Analysis Failed",
        description: (error as Error).message || "Could not analyze the media.",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [], 'video/*': [] },
    multiple: false,
    noClick: !!preview,
    disabled: isEditMode,
  });

  const generateUniqueSlug = (baseSlug: string, existingPins: any[]): string => {
    let finalSlug = baseSlug;
    let counter = 1;
    const existingSlugs = new Set(existingPins.map(p => p.slug));

    while (existingSlugs.has(finalSlug)) {
        finalSlug = `${baseSlug}-${counter}`;
        counter++;
    }
    return finalSlug;
  };

  const handleUpdate = async () => {
    setIsUploading(true);
    try {
        const existingPins = JSON.parse(localStorage.getItem('userPins') || '[]');
        let slug = pinToEdit.slug;

        if (pinToEdit.title !== title) {
            const baseSlug = slugify(title);
            const otherPins = existingPins.filter(p => p.id !== pinToEdit.id);
            slug = generateUniqueSlug(baseSlug, otherPins);
        }

        const updatedPin = {
            ...pinToEdit,
            title,
            slug,
            description,
            tags: tags.split(',').map(tag => tag.trim()).filter(Boolean),
        };
        
        const pinIndex = existingPins.findIndex(p => p.id === pinToEdit.id);
        
        if (pinIndex !== -1) {
            existingPins[pinIndex] = updatedPin;
            localStorage.setItem('userPins', JSON.stringify(existingPins));
            toast({
              title: "Media Updated!",
              description: "Your changes have been saved.",
            });
            onPinUploaded();
            onOpenChange(false);
        } else {
            throw new Error("Pin not found for update.");
        }
    } catch (error) {
        console.error("Failed to update pin", error);
        toast({
          variant: "destructive",
          title: "Update Error",
          description: 'There was an error saving your changes. Please try again.',
        });
    } finally {
        setIsUploading(false);
    }
  }

  const handleCreate = async () => {
    // This should be the first step, to ensure we know who is uploading.
    const uploaderId = sessionStorage.getItem('uploaderId');
    if (!uploaderId) {
        toast({
            variant: "destructive",
            title: "Upload Failed",
            description: "Uploader ID not found. Please log in again.",
        });
        return;
    }

    if (!file && !isEditMode) {
      toast({
        variant: 'destructive',
        title: 'Upload Error',
        description: 'Please select a file to upload.',
      });
      return;
    }

    setIsUploading(true);

    try {
      if (!file) throw new Error("File not selected.");

      const base64Preview = await fileToDataUri(file);
      const existingPins = JSON.parse(localStorage.getItem('userPins') || '[]');
      const baseSlug = slugify(title);
      const finalSlug = generateUniqueSlug(baseSlug, existingPins);

      const newPin = {
          id: `user-${Date.now()}-${Math.random()}`,
          uploaderId: uploaderId,
          title,
          slug: finalSlug,
          description,
          tags: tags.split(',').map(tag => tag.trim()).filter(Boolean),
          imageUrl: base64Preview,
          mediaType: file.type.startsWith('video/') ? 'video' : 'image',
          viewCount: 0,
      };

      try {
        localStorage.setItem('userPins', JSON.stringify([newPin, ...existingPins]));
      } catch (error: any) {
        if (error.name === 'QuotaExceededError') {
          toast({
            variant: "destructive",
            title: "Storage Limit Reached",
            description: "Browser storage is full. Please clear some space or use a smaller file.",
          });
        } else {
           toast({
            variant: "destructive",
            title: "Save Error",
            description: 'There was an error saving your pin. Please try again.',
          });
        }
        setIsUploading(false);
        return;
      }

      toast({
        title: "Media Published!",
        description: "Your new media is now live.",
      });
      
      onPinUploaded();
      onOpenChange(false);
      resetForm();

    } catch (error) {
      console.error("Failed to save pin", error);
      toast({
        variant: "destructive",
        title: "Save Error",
        description: (error as Error).message || 'There was an error saving your pin. Please try again.',
      });
    } finally {
      setIsUploading(false);
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditMode) {
      handleUpdate();
    } else {
      handleCreate();
    }
  };
  
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      resetForm();
    }
    onOpenChange(open);
  };

  const renderPreview = () => {
    if (!preview) return null;

    const mediaType = isEditMode ? pinToEdit.mediaType : file?.type;

    if (mediaType?.startsWith('video/')) {
      return <video src={preview} controls autoPlay loop muted className="w-full h-full object-contain rounded-lg" />;
    }
    return <img src={preview} alt="Preview" className="w-full h-full object-contain rounded-lg" />;
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-4xl p-0 grid grid-rows-[auto,1fr,auto] max-h-[90vh]">
        <DialogHeader className="p-6 pb-2">
            <DialogTitle className="text-xl">{isEditMode ? 'Edit Media' : 'Upload Media'}</DialogTitle>
        </DialogHeader>
          <form id="upload-dialog-form" onSubmit={handleSubmit} className="overflow-hidden">
            <ScrollArea className="h-full">
              <div className="grid md:grid-cols-2 gap-8 px-6 pb-6">
                <div className="flex flex-col space-y-4">
                  <div
                    {...getRootProps()}
                    className={`relative flex flex-col items-center justify-center p-4 border-2 border-dashed rounded-2xl h-full min-h-[450px] text-center
                      ${isEditMode ? 'bg-gray-200' : 'bg-gray-50'}
                      ${isDragActive ? 'border-red-500' : 'border-gray-300'}
                      ${preview ? 'p-0 border-none' : ''}
                      ${!preview && !isEditMode ? 'cursor-pointer' : 'cursor-default'}
                    `}
                  >
                    <input {...getInputProps()} />
                    {preview ? (
                      renderPreview()
                    ) : (
                      <div className="flex flex-col items-center gap-4 text-gray-600">
                        <div className="flex items-center justify-center w-14 h-14 bg-gray-200 rounded-full">
                          <Upload className="h-7 w-7" />
                        </div>
                        <p className="font-semibold text-lg">Choose a file, paste an image, or drag and drop it here</p>
                        <p className="text-sm text-gray-500 px-6">
                          We recommend using high-quality .jpg files less than 20MB or .mp4 files.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-6 flex flex-col h-full">
                  <div className="space-y-2 relative">
                    <div className="flex justify-between items-center">
                        <Label htmlFor="dialog-title" className="text-sm font-medium text-gray-700">Title</Label>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={handleAnalyzeMedia}
                          disabled={isAnalyzing || (!file && !isEditMode)}
                          className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700 disabled:text-gray-400"
                        >
                          <Wand2 className={`h-4 w-4 ${isAnalyzing ? 'animate-spin' : ''}`} />
                          <span>{isAnalyzing ? 'Analyzing...' : 'Analyze with AI'}</span>
                        </Button>
                    </div>
                    <Input
                      id="dialog-title"
                      type="text"
                      placeholder="Add a title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="text-base p-3 bg-gray-50 rounded-xl border-gray-200 placeholder:text-gray-400 focus:ring-2 focus:ring-red-400"
                      required
                    />
                  </div>
                  <div className="space-y-2 relative">
                    <Label htmlFor="dialog-description" className="text-sm font-medium text-gray-700">Description</Label>
                    <Textarea
                      id="dialog-description"
                      placeholder="Add a detailed description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="text-base p-3 bg-gray-50 rounded-xl border-gray-200 placeholder:text-gray-400 focus:ring-2 focus:ring-red-400"
                      rows={5}
                    />
                  </div>
                  <div className="space-y-2 relative">
                    <Label htmlFor="dialog-tags" className="text-sm font-medium text-gray-700">Tags</Label>
                     <Input
                      id="dialog-tags"
                      ref={tagsInputRef}
                      type="text"
                      placeholder="Add tags (e.g. art, design, nature)"
                      value={tags}
                      onChange={handleTagsChange}
                      onBlur={() => setTimeout(() => setTagSuggestions([]), 150)}
                      className="text-base p-3 bg-gray-50 rounded-xl border-gray-200 placeholder:text-gray-400 focus:ring-2 focus:ring-red-400"
                    />
                    {tagSuggestions.length > 0 && (
                        <div className="absolute z-10 w-full bg-white border border-gray-200 rounded-md shadow-lg mt-1 max-h-40 overflow-y-auto">
                            {tagSuggestions.map((suggestion, index) => (
                                <div
                                    key={index}
                                    className="px-4 py-2 cursor-pointer hover:bg-gray-100"
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        handleSuggestionClick(suggestion);
                                    }}
                                >
                                    {suggestion}
                                </div>
                            ))}
                        </div>
                    )}
                  </div>
                </div>
              </div>
            </ScrollArea>
          </form>
          <DialogFooter className="p-6 pt-4 border-t mt-auto">
             <div className="flex justify-between items-center w-full">
                <div className="text-sm text-gray-500">
                    <p><span className="font-bold">{uploadStats.total}</span> total uploads ({uploadStats.images} images, {uploadStats.videos} videos)</p>
                </div>
                <Button 
                    type="submit" 
                    form="upload-dialog-form"
                    className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-full"
                    disabled={isUploading || isAnalyzing || (!file && !isEditMode)}
                >
                    {isUploading ? (isEditMode ? 'Saving...' : 'Publishing...') : (isEditMode ? 'Save Changes' : 'Publish')}
                </Button>
            </div>
          </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default UploadDialog;
