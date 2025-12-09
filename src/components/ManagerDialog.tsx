
'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { Trash2, Eye, EyeOff, Image, Video, UploadCloud } from 'lucide-react';
import ConfirmationDialog from './ConfirmationDialog';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ManagerDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

interface Manager {
  id: string;
  password: string;
}

interface ManagerWithStats extends Manager {
  totalUploads: number;
  imageUploads: number;
  videoUploads: number;
}


const ManagerDialog: React.FC<ManagerDialogProps> = ({ isOpen, onOpenChange }) => {
  const [managers, setManagers] = useState<ManagerWithStats[]>([]);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState<string | null>(null);
  
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      try {
        const storedManagers: Manager[] = JSON.parse(localStorage.getItem('managerPasswords') || '[]');
        const allPins: any[] = JSON.parse(localStorage.getItem('userPins') || '[]');
        
        const managersWithStats = storedManagers.map(manager => {
          const stats = allPins.reduce((acc, pin) => {
            if (pin.uploaderId === manager.id) {
              acc.totalUploads++;
              if (pin.mediaType === 'image') {
                acc.imageUploads++;
              } else if (pin.mediaType === 'video') {
                acc.videoUploads++;
              }
            }
            return acc;
          }, { totalUploads: 0, imageUploads: 0, videoUploads: 0 });
          
          return { ...manager, ...stats };
        });

        setManagers(managersWithStats);
      } catch (error) {
        console.error("Failed to load manager data:", error);
        setManagers([]);
      }
    }
  }, [isOpen]);

  const handleAddManager = () => {
    if (newPassword !== confirmPassword) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Passwords do not match.',
      });
      return;
    }
    if (newPassword.length < 6) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Password must be at least 6 characters long.',
      });
      return;
    }

    const newManager: Manager = {
      id: `manager-${Date.now()}`,
      password: newPassword,
    };

    const currentManagers: Manager[] = managers.map(({id, password}) => ({id, password}));
    const updatedManagers = [...currentManagers, newManager];
    localStorage.setItem('managerPasswords', JSON.stringify(updatedManagers));
    
    // Add to current view with zero stats
    setManagers(prev => [...prev, { ...newManager, totalUploads: 0, imageUploads: 0, videoUploads: 0 }]);

    setNewPassword('');
    setConfirmPassword('');
    toast({
      title: 'Success',
      description: 'New manager access created.',
    });
  };

  const handleDeleteManager = (id: string) => {
    const updatedManagers = managers.filter((manager) => manager.id !== id);
    const plainManagers = updatedManagers.map(({id, password}) => ({id, password}));
    localStorage.setItem('managerPasswords', JSON.stringify(plainManagers));
    setManagers(updatedManagers);
    setIsConfirmingDelete(null);
    toast({
      title: 'Success',
      description: 'Manager access removed.',
    });
  };

  return (
    <>
      <ConfirmationDialog
        isOpen={!!isConfirmingDelete}
        onOpenChange={(open) => !open && setIsConfirmingDelete(null)}
        onConfirm={() => {
          if (isConfirmingDelete) {
            handleDeleteManager(isConfirmingDelete);
          }
        }}
        title="Delete Manager"
        description="Are you sure you want to delete this manager's access? This action cannot be undone."
      />
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-3xl p-0 h-[70vh] max-h-[600px] grid grid-rows-[auto,1fr]">
          <DialogHeader className="p-6 pb-4">
            <DialogTitle className="text-2xl font-bold">Manage Access</DialogTitle>
            <DialogDescription>
              Create or remove passwords for other managers.
            </DialogDescription>
          </DialogHeader>
          <div className="grid md:grid-cols-2 gap-x-6 overflow-hidden">
            {/* Create New Manager Section */}
            <div className="p-6 pt-0 flex flex-col justify-center border-b md:border-b-0 md:border-r border-border">
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Create New Manager</h3>
                <div className="space-y-2">
                  <div className="relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </Button>
                  </div>
                  <Input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
                <Button onClick={handleAddManager} disabled={!newPassword || !confirmPassword} className="w-full">
                  Create Password
                </Button>
              </div>
            </div>

            {/* Manager List Section */}
            <div className="p-6 pt-2 md:pt-6 flex flex-col min-h-0">
                <h3 className="font-semibold text-lg mb-4">Manager List</h3>
                <div className="relative flex-1">
                    <ScrollArea className="absolute inset-0 pr-4">
                        <div className="space-y-3">
                        {managers.length > 0 ? (
                            managers.map((manager) => (
                            <div key={manager.id} className="p-3 bg-gray-100 rounded-lg">
                                <div className="flex items-center justify-between">
                                    <p className="font-mono text-sm break-all pr-2">
                                        {manager.password}
                                    </p>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="text-destructive hover:text-destructive h-8 w-8 flex-shrink-0"
                                        onClick={() => setIsConfirmingDelete(manager.id)}
                                    >
                                        <Trash2 size={16} />
                                    </Button>
                                </div>
                                <div className="mt-2 pt-2 border-t border-gray-200 flex items-center justify-end gap-4 text-xs text-gray-600">
                                    <div className="flex items-center gap-1.5" title="Total Uploads">
                                        <UploadCloud size={14} />
                                        <span>{manager.totalUploads}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5" title="Image Uploads">
                                        <Image size={14} />
                                        <span>{manager.imageUploads}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5" title="Video Uploads">
                                        <Video size={14} />
                                        <span>{manager.videoUploads}</span>
                                    </div>
                                </div>
                            </div>
                            ))
                        ) : (
                            <div className="h-full flex items-center justify-center">
                                <p className="text-sm text-gray-500 text-center py-8">No additional managers created.</p>
                            </div>
                        )}
                        </div>
                    </ScrollArea>
                </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ManagerDialog;
