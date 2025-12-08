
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
import { Upload, Image as ImageIcon } from 'lucide-react';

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
    setter: React.Dispatch<React.SetStateAction<string | null>>
  ) => {
    const file = acceptedFiles[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setter(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const { getRootProps: getLogoRootProps, getInputProps: getLogoInputProps } = useDropzone({
    onDrop: (files) => handleFileDrop(files, setLogo),
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.svg', '.gif'] },
    multiple: false,
  });

  const { getRootProps: getFaviconRootProps, getInputProps: getFaviconInputProps } = useDropzone({
    onDrop: (files) => handleFileDrop(files, setFavicon),
    accept: { 'image/x-icon': ['.ico'], 'image/png': ['.png'], 'image/svg+xml': ['.svg'] },
    multiple: false,
  });

  const handleSave = () => {
    try {
      const settings = {
        name: siteName,
        title: siteTitle,
        description: metaDescription,
        logo,
        favicon,
      };
      localStorage.setItem('siteSettings', JSON.stringify(settings));
      onSettingsSaved(settings);
      toast({
        title: 'Success!',
        description: 'Site settings have been updated.',
      });
      onOpenChange(false);
      // Force a page reload to apply all settings globally, especially favicon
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

  const renderDropzone = (getRootProps, getInputProps, currentImage, type) => (
    <div
      {...getRootProps()}
      className="mt-1 flex justify-center items-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md cursor-pointer hover:border-red-400 transition"
    >
      {currentImage ? (
        <img src={currentImage} alt={`${type} preview`} className={`max-h-20 ${type === 'Favicon' ? 'w-8 h-8' : ''}`} />
      ) : (
        <div className="space-y-1 text-center">
          <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
          <div className="flex text-sm text-gray-600">
            <p className="pl-1">Upload a {type.toLowerCase()} or drag and drop</p>
          </div>
          <input {...getInputProps()} className="sr-only" />
        </div>
      )}
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Site Settings</DialogTitle>
          <DialogDescription>
            Manage your site's branding and metadata for SEO.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="siteName" className="text-right">Site Name</Label>
            <div className="col-span-3">
              <Input
                id="siteName"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                placeholder="e.g., Pindown"
              />
              <p className="text-sm text-gray-500 mt-1.5">The name that appears in the browser tab.</p>
            </div>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="siteTitle" className="text-right">Site Title</Label>
            <div className="col-span-3">
              <Input
                id="siteTitle"
                value={siteTitle}
                onChange={(e) => setSiteTitle(e.target.value)}
                placeholder="e.g., Pindown - Free AI Art & Videos"
              />
              <p className="text-sm text-gray-500 mt-1.5">The title used by search engines for SEO.</p>
            </div>
          </div>

          <div className="grid grid-cols-4 items-start gap-4">
            <Label htmlFor="metaDescription" className="text-right pt-2">Description</Label>
            <div className="col-span-3">
              <Textarea
                id="metaDescription"
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="Describe your site for search engines."
              />
               <p className="text-sm text-gray-500 mt-1.5">The meta description for your site's homepage.</p>
            </div>
          </div>
          
           <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="logo" className="text-right pt-2">Logo</Label>
              <div className="col-span-3">
                 {renderDropzone(getLogoRootProps, getLogoInputProps, logo, 'Logo')}
              </div>
           </div>

           <div className="grid grid-cols-4 items-start gap-4">
              <Label htmlFor="favicon" className="text-right pt-2">Favicon</Label>
              <div className="col-span-3">
                {renderDropzone(getFaviconRootProps, getFaviconInputProps, favicon, 'Favicon')}
                <p className="text-xs text-gray-500 mt-1">.ico, .png, or .svg recommended.</p>
              </div>
           </div>

        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SiteSettingsDialog;
