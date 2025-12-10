
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { useDropzone } from 'react-dropzone';
import { Image as ImageIcon } from 'lucide-react';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';

interface SiteSettingsDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSettingsSaved: (settings: any) => void;
}

const SiteSettingsDialog: React.FC<SiteSettingsDialogProps> = ({
  isOpen,
  onOpenChange,
  onSettingsSaved,
}) => {
  const [siteName, setSiteName] = useState('');
  const [siteTitle, setSiteTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [logo, setLogo] = useState<string | null>(null);
  const [favicon, setFavicon] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      try {
        const savedSettings = JSON.parse(localStorage.getItem('siteSettings') || '{}');
        setSiteName(savedSettings.name || '');
        setSiteTitle(savedSettings.title || '');
        setMetaDescription(savedSettings.description || '');
        setLogo(savedSettings.logo || null);
        setFavicon(savedSettings.favicon || null);
      } catch (error) {
        console.error("Failed to load site settings:", error);
      }
    }
  }, [isOpen]);

  const handleFileDrop = (
    acceptedFiles: File[],
    currentValue: string | null,
    setter: React.Dispatch<React.SetStateAction<string | null>>
  ) => {
    const file = acceptedFiles[0];
    if (file) {
      if (currentValue && currentValue.startsWith('blob:')) {
        URL.revokeObjectURL(currentValue);
      }
      const newUrl = URL.createObjectURL(file);
      setter(newUrl);
    }
  };
  
  const fileToDataUri = (blobUrl: string): Promise<string> => {
    return fetch(blobUrl)
      .then(res => res.blob())
      .then(blob => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      }));
  };

  const { getRootProps: getLogoRootProps, getInputProps: getLogoInputProps } = useDropzone({
    onDrop: (files) => handleFileDrop(files, logo, setLogo),
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.svg', '.gif'] },
    multiple: false,
  });

  const { getRootProps: getFaviconRootProps, getInputProps: getFaviconInputProps } = useDropzone({
    onDrop: (files) => handleFileDrop(files, favicon, setFavicon),
    accept: { 'image/x-icon': ['.ico'], 'image/png': ['.png'], 'image/svg+xml': ['.svg'] },
    multiple: false,
  });

  const handleSave = async () => {
    try {
      let finalLogo = logo;
      if (logo && logo.startsWith('blob:')) {
        finalLogo = await fileToDataUri(logo);
        URL.revokeObjectURL(logo);
      }

      let finalFavicon = favicon;
      if (favicon && favicon.startsWith('blob:')) {
        finalFavicon = await fileToDataUri(favicon);
        URL.revokeObjectURL(favicon);
      }

      const settings = {
        name: siteName,
        title: siteTitle,
        description: metaDescription,
        logo: finalLogo,
        favicon: finalFavicon,
      };
      localStorage.setItem('siteSettings', JSON.stringify(settings));
      onSettingsSaved(settings);
      toast({
        title: 'Success!',
        description: 'Site settings have been updated.',
      });
      onOpenChange(false);
      // Force a page reload to apply all settings globally
      window.location.reload();
    } catch (error) {
      console.error("Failed to save settings:", error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not save settings. Please try again.',
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl grid-rows-[auto,1fr,auto] p-0 max-h-[90vh]">
        <DialogHeader className="p-6 pb-4">
          <DialogTitle className="text-2xl font-bold">Settings</DialogTitle>
          <DialogDescription>
            Customize your site's appearance and SEO metadata.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-full">
          <div className="px-6 space-y-8">
              {/* Branding Section */}
              <div className="space-y-6">
                  <div>
                      <h3 className="text-lg font-semibold text-gray-800">Branding</h3>
                      <p className="text-sm text-gray-500">Update your site's logo and favicon.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-x-12 gap-y-8 items-start">
                      {/* Logo Upload */}
                      <div className="space-y-2">
                          <Label htmlFor="logo" className="font-medium">Logo</Label>
                           <div
                              {...getLogoRootProps()}
                              className="mt-1 flex justify-center items-center p-6 border-2 border-gray-300 border-dashed rounded-xl cursor-pointer hover:border-red-400 transition bg-gray-50 aspect-[2/1]"
                              >
                              <input {...getLogoInputProps()} />
                              {logo ? (
                                  <img src={logo} alt="Logo preview" className="max-h-full max-w-full object-contain" />
                              ) : (
                                  <div className="space-y-1 text-center">
                                  <ImageIcon className="mx-auto h-10 w-10 text-gray-400" />
                                  <p className="text-base text-gray-600">Click or drag to upload logo</p>
                                  <p className="text-xs text-gray-500">Recommended: PNG or SVG with transparent background</p>
                                  </div>
                              )}
                          </div>
                      </div>
                      
                      {/* Favicon Upload */}
                      <div className="space-y-2">
                          <Label htmlFor="favicon" className="font-medium">Favicon</Label>
                           <div className="flex items-center gap-4 mt-1">
                              <div
                                  {...getFaviconRootProps()}
                                  className="flex-shrink-0 flex justify-center items-center p-4 border-2 border-gray-300 border-dashed rounded-full cursor-pointer hover:border-red-400 transition bg-gray-50 w-24 h-24"
                              >
                                  <input {...getFaviconInputProps()} />
                                  {favicon ? (
                                      <img src={favicon} alt="Favicon preview" className="w-10 h-10 object-contain" />
                                  ) : (
                                      <div className="space-y-1 text-center">
                                          <ImageIcon className="mx-auto h-8 w-8 text-gray-400" />
                                      </div>
                                  )}
                              </div>
                              <div className="text-xs text-gray-500 max-w-xs">
                                  <p className="font-semibold">Drop a file or click.</p>
                                  <p>Recommended: a 32x32 .ico, .png, or .svg file.</p>
                              </div>
                          </div>
                      </div>
                  </div>
              </div>
              
              <Separator />

              {/* SEO Section */}
              <div className="space-y-6 pb-6">
                   <div>
                      <h3 className="text-lg font-semibold text-gray-800">Search Engine Optimization</h3>
                      <p className="text-sm text-gray-500">Manage how your site appears on Google.</p>
                  </div>
                  <div className="space-y-4">
                      <div className="space-y-2">
                          <Label htmlFor="siteName" className="font-medium">Site Name</Label>
                          <Input
                          id="siteName"
                          value={siteName}
                          onChange={(e) => setSiteName(e.target.value)}
                          placeholder="e.g., My Awesome Site"
                          />
                          <p className="text-sm text-muted-foreground">The name displayed in the browser tab.</p>
                      </div>
                      <div className="space-y-2">
                          <Label htmlFor="siteTitle" className="font-medium">SEO Title</Label>
                          <Input
                          id="siteTitle"
                          value={siteTitle}
                          onChange={(e) => setSiteTitle(e.target.value)}
                          placeholder="e.g., My Site - Free Content & More"
                          />
                          <p className="text-sm text-muted-foreground">The main title shown in search engine results.</p>
                      </div>
                      <div className="space-y-2">
                          <Label htmlFor="metaDescription" className="font-medium">Meta Description</Label>
                          <Textarea
                          id="metaDescription"
                          value={metaDescription}
                          onChange={(e) => setMetaDescription(e.target.value)}
                          placeholder="Describe your site for search engines."
                          />
                          <p className="text-sm text-muted-foreground">A brief summary to entice visitors from search results.</p>
                      </div>
                  </div>
              </div>
          </div>
        </ScrollArea>
        <DialogFooter className="p-6 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} className="bg-red-600 text-white hover:bg-red-700">Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SiteSettingsDialog;
