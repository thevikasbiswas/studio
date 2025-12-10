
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
  const [themeColor, setThemeColor] = useState('#ff0000'); // Default to red
  const { toast } = useToast();

  const hslToHex = (h, s, l) => {
    l /= 100;
    const a = s * Math.min(l, 1 - l) / 100;
    const f = n => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color).toString(16).padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  }
  
  const hexToHsl = (hex) => {
      let r = 0, g = 0, b = 0;
      if (hex.length === 4) {
        r = parseInt(hex[1] + hex[1], 16);
        g = parseInt(hex[2] + hex[2], 16);
        b = parseInt(hex[3] + hex[3], 16);
      } else if (hex.length === 7) {
        r = parseInt(hex.substring(1, 3), 16);
        g = parseInt(hex.substring(3, 5), 16);
        b = parseInt(hex.substring(5, 7), 16);
      }
      r /= 255; g /= 255; b /= 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h = 0, s = 0, l = (max + min) / 2;
      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
      }
      return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
  }

  useEffect(() => {
    if (isOpen) {
      try {
        const savedSettings = JSON.parse(localStorage.getItem('siteSettings') || '{}');
        setSiteName(savedSettings.name || '');
        setSiteTitle(savedSettings.title || '');
        setMetaDescription(savedSettings.description || '');
        setLogo(savedSettings.logo || null);
        setFavicon(savedSettings.favicon || null);

        if (savedSettings.themeColorHsl) {
          const [h,s,l] = savedSettings.themeColorHsl.split(' ').map(Number);
          setThemeColor(hslToHex(h,s,l));
        } else {
          // Fallback to default if nothing is set
          setThemeColor('#ff0000');
        }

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

      const [h, s, l] = hexToHsl(themeColor);
      const themeColorHsl = `${h} ${s}% ${l}%`;

      const settings = {
        name: siteName,
        title: siteTitle,
        description: metaDescription,
        logo: finalLogo,
        favicon: finalFavicon,
        themeColorHsl: themeColorHsl,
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
        <DialogHeader className="p-6 pb-4 px-10">
          <DialogTitle className="text-2xl font-bold">Settings</DialogTitle>
          <DialogDescription>
            Customize your site's appearance and SEO metadata.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-full">
          <div className="px-10 space-y-8">
              {/* Branding Section */}
              <div className="space-y-6">
                  <div>
                      <h3 className="text-lg font-semibold text-gray-800">Branding</h3>
                      <p className="text-sm text-gray-500">Update your site's logo, favicon, and theme color.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8 items-start">
                      {/* Logo Upload */}
                      <div className="space-y-2">
                          <Label htmlFor="logo" className="font-medium">Logo</Label>
                           <div
                              {...getLogoRootProps()}
                              className="mt-1 flex justify-center items-center p-4 border-2 border-gray-300 border-dashed rounded-xl cursor-pointer hover:border-primary/50 transition bg-gray-50 h-24"
                              >
                              <input {...getLogoInputProps()} />
                              {logo ? (
                                  <img src={logo} alt="Logo preview" className="max-h-full max-w-full object-contain" />
                              ) : (
                                  <div className="space-y-1 text-center">
                                  <ImageIcon className="mx-auto h-8 w-8 text-gray-400" />
                                  <p className="text-sm text-gray-600">Click or drag to upload logo</p>
                                  <p className="text-xs text-gray-500">PNG or SVG with transparent background</p>
                                  </div>
                              )}
                          </div>
                      </div>
                      <div className="space-y-8">
                        {/* Theme Color Picker */}
                        <div className="space-y-2">
                          <Label htmlFor="themeColor" className="font-medium">Theme Color</Label>
                          <div className="flex items-center gap-4 mt-1">
                            <Input
                              id="themeColor"
                              type="color"
                              value={themeColor}
                              onChange={(e) => setThemeColor(e.target.value)}
                              className="p-1 h-12 w-24 cursor-pointer"
                            />
                            <div className="text-xs text-gray-500 max-w-xs">
                                  <p className="font-semibold">Click to choose.</p>
                                  <p>Select a primary color for buttons and highlights across the site.</p>
                              </div>
                          </div>
                        </div>
                        {/* Favicon Upload */}
                        <div className="space-y-2">
                            <Label htmlFor="favicon" className="font-medium">Favicon</Label>
                            <div className="flex items-center gap-4 mt-1">
                                <div
                                    {...getFaviconRootProps()}
                                    className="flex-shrink-0 flex justify-center items-center p-4 border-2 border-gray-300 border-dashed rounded-full cursor-pointer hover:border-primary/50 transition bg-gray-50 w-24 h-24"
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
                                    <p>Recommended: a 32x32 file. <br /> .ico, .png, or .svg file.</p>
                                </div>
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
        <DialogFooter className="p-6 pt-4 border-t px-10">
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave} className="bg-primary text-white hover:bg-primary/90">Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SiteSettingsDialog;
