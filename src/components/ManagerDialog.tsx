
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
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
import { useToast } from '@/components/ui/use-toast';
import { Trash2, Eye, EyeOff, Image, Video, UploadCloud, UserCircle, Pencil } from 'lucide-react';
import ConfirmationDialog from './ConfirmationDialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from './ui/label';
import { cn } from '@/lib/utils';

interface ManagerDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

interface Manager {
  id: string;
  name: string;
  password: string;
}

interface ManagerWithStats extends Manager {
  totalUploads: number;
  imageUploads: number;
  videoUploads: number;
}


const ManagerDialog: React.FC<ManagerDialogProps> = ({ isOpen, onOpenChange }) => {
  const [managers, setManagers] = useState<ManagerWithStats[]>([]);
  const [newManagerName, setNewManagerName] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState<string | null>(null);

  const [editingManager, setEditingManager] = useState<Manager | null>(null);
  const [editName, setEditName] = useState('');
  const [editPassword, setEditPassword] = useState('');

  const { toast } = useToast();
  const router = useRouter();
  
  const getManagersWithStats = useCallback((): ManagerWithStats[] => {
    try {
      const storedManagers: Manager[] = JSON.parse(localStorage.getItem('managerPasswords') || '[]');
      const allPins: any[] = JSON.parse(localStorage.getItem('userPins') || '[]');
      
      return storedManagers.map(manager => {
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
        
        return { ...manager, name: manager.name || manager.id, ...stats };
      });
    } catch (error) {
      console.error("Failed to load manager data:", error);
      return [];
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setManagers(getManagersWithStats());
    } else {
        // Reset state when dialog closes
        setNewManagerName('');
        setNewPassword('');
        setConfirmPassword('');
    }
  }, [isOpen, getManagersWithStats]);

  const handleAddManager = () => {
    if (!newManagerName.trim()) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Manager name cannot be empty.',
        });
        return;
    }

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
      name: newManagerName.trim(),
      password: newPassword,
    };

    const currentManagers: Manager[] = managers.map(({id, name, password}) => ({id, name, password}));
    const updatedManagers = [...currentManagers, newManager];
    localStorage.setItem('managerPasswords', JSON.stringify(updatedManagers));
    
    setManagers(getManagersWithStats());

    setNewManagerName('');
    setNewPassword('');
    setConfirmPassword('');
    toast({
      title: 'Success',
      description: 'New manager access created.',
    });
  };

  const handleDeleteManager = (id: string) => {
    const updatedManagers = managers.filter((manager) => manager.id !== id);
    const plainManagers = updatedManagers.map(({id, name, password}) => ({id, name, password}));
    localStorage.setItem('managerPasswords', JSON.stringify(plainManagers));
    setManagers(updatedManagers);
    setIsConfirmingDelete(null);
    toast({
      title: 'Success',
      description: 'Manager access removed.',
    });
  };

  const handleManagerClick = (managerId: string) => {
    router.push(`/admin?uploaderId=${managerId}`);
    onOpenChange(false);
  }

  const handleOpenEditDialog = (manager: Manager) => {
    setEditingManager(manager);
    setEditName(manager.name);
    setEditPassword(manager.password);
  }
  
  const handleCloseEditDialog = () => {
    setEditingManager(null);
    setEditName('');
    setEditPassword('');
  }
  
  const handleUpdateManager = () => {
    if (!editingManager) return;
    
    if (!editName.trim()) {
        toast({ variant: 'destructive', title: 'Error', description: 'Manager name cannot be empty.' });
        return;
    }
    if (editPassword.length < 6) {
        toast({ variant: 'destructive', title: 'Error', description: 'Password must be at least 6 characters long.'});
        return;
    }
    
    const updatedManagers = managers.map(m => 
        m.id === editingManager.id ? { ...m, name: editName.trim(), password: editPassword } : m
    );
    
    const plainManagers = updatedManagers.map(({ id, name, password }) => ({ id, name, password }));
    localStorage.setItem('managerPasswords', JSON.stringify(plainManagers));
    setManagers(updatedManagers);
    
    toast({ title: 'Success', description: 'Manager details have been updated.' });
    handleCloseEditDialog();
  }
  
  const isCreateReady = newManagerName.trim() && newPassword && confirmPassword;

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

       <Dialog open={!!editingManager} onOpenChange={(open) => !open && handleCloseEditDialog()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Manager</DialogTitle>
            <DialogDescription>Update the name and password for this manager.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Full Name</Label>
              <Input id="edit-name" value={editName} onChange={(e) => setEditName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-password">Password</Label>
              <Input id="edit-password" value={editPassword} onChange={(e) => setEditPassword(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCloseEditDialog}>Cancel</Button>
            <Button onClick={handleUpdateManager} className="bg-red-600 text-white hover:bg-red-700">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-4xl p-0 grid-rows-[auto,1fr] max-h-[90vh]">
          <DialogHeader className="p-6 pb-4">
            <DialogTitle className="text-2xl font-bold">Manage Access</DialogTitle>
            <DialogDescription>
              Create, edit, or remove access for content managers.
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="h-full">
            <div className="grid md:grid-cols-2 gap-x-8 px-6 pb-6">
              
              <div className="space-y-6 py-4 pr-8 border-r border-gray-200">
                <h3 className="font-semibold text-lg">Create New Manager</h3>
                <div className="space-y-4">
                   <div className="space-y-2">
                      <Label htmlFor="new-name">Full Name</Label>
                      <Input
                          id="new-name"
                          placeholder="Enter manager's full name"
                          value={newManagerName}
                          onChange={(e) => setNewManagerName(e.target.value)}
                      />
                   </div>
                  <div className="space-y-2">
                      <Label htmlFor="new-password">Password</Label>
                      <div className="relative">
                          <Input
                              id="new-password"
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
                  </div>
                   <div className="space-y-2">
                      <Label htmlFor="confirm-password">Confirm Password</Label>
                      <Input
                          id="confirm-password"
                          type="password"
                          placeholder="Confirm new password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                   </div>
                </div>
                <Button 
                  onClick={handleAddManager} 
                  disabled={!isCreateReady}
                  className={cn(
                      "w-full transition-colors",
                      isCreateReady && "bg-red-600 hover:bg-red-700 text-white"
                  )}
                 >
                  Create Password
                </Button>
              </div>
              
              <div className="py-4 space-y-4">
                <h3 className="font-semibold text-lg">Manager List</h3>
                <ScrollArea className="h-full max-h-96 pr-4 -mr-4">
                  <div className="space-y-3">
                  {managers.length > 0 ? (
                      managers.map((manager) => (
                      <div key={manager.id} className="p-3 bg-gray-100 rounded-lg">
                          <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                  <Button variant="ghost" size="icon" className="rounded-full h-12 w-12 text-gray-500 hover:bg-gray-200" onClick={() => handleOpenEditDialog(manager)}>
                                      <UserCircle size={32}/>
                                  </Button>
                                  <div className="flex flex-col">
                                      <p className="font-semibold text-base text-gray-800 break-all">
                                          {manager.name}
                                      </p>
                                      <p className="font-mono text-sm text-gray-500 break-all">
                                          {manager.password}
                                      </p>
                                  </div>
                              </div>
                              <div className="flex items-center">
                                  <Button variant="ghost" size="icon" className="text-blue-600 hover:text-blue-700 h-10 w-10 flex-shrink-0" onClick={() => handleManagerClick(manager.id)}>
                                      <Eye size={20} />
                                  </Button>
                                  <Button
                                      variant="ghost"
                                      size="icon"
                                      className="text-destructive hover:text-destructive h-8 w-8 flex-shrink-0"
                                      onClick={() => setIsConfirmingDelete(manager.id)}
                                  >
                                      <Trash2 size={16} />
                                  </Button>
                              </div>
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
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ManagerDialog;

    