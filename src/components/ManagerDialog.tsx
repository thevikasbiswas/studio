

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
import { Separator } from './ui/separator';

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

interface AdminStats {
  totalUploads: number;
  imageUploads: number;
  videoUploads: number;
}


const ManagerDialog: React.FC<ManagerDialogProps> = ({ isOpen, onOpenChange }) => {
  const [managers, setManagers] = useState<ManagerWithStats[]>([]);
  const [adminStats, setAdminStats] = useState<AdminStats>({ totalUploads: 0, imageUploads: 0, videoUploads: 0 });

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
  
  const loadData = useCallback(() => {
    try {
      const storedManagers: Manager[] = JSON.parse(localStorage.getItem('managerPasswords') || '[]');
      const allPins: any[] = JSON.parse(localStorage.getItem('userPins') || '[]');

      const newAdminStats: AdminStats = { totalUploads: 0, imageUploads: 0, videoUploads: 0 };
      const managerUploads: { [id: string]: AdminStats } = {};

      allPins.forEach(pin => {
          const uploaderId = pin.uploaderId;
          if (uploaderId === 'superadmin') {
              newAdminStats.totalUploads++;
              if (pin.mediaType === 'image') newAdminStats.imageUploads++;
              else if (pin.mediaType === 'video') newAdminStats.videoUploads++;
          } else {
              if (!managerUploads[uploaderId]) {
                  managerUploads[uploaderId] = { totalUploads: 0, imageUploads: 0, videoUploads: 0 };
              }
              managerUploads[uploaderId].totalUploads++;
              if (pin.mediaType === 'image') managerUploads[uploaderId].imageUploads++;
              else if (pin.mediaType === 'video') managerUploads[uploaderId].videoUploads++;
          }
      });
      setAdminStats(newAdminStats);
      
      const managersWithStats = storedManagers.map(manager => ({
        ...manager,
        name: manager.name || manager.id,
        ... (managerUploads[manager.id] || { totalUploads: 0, imageUploads: 0, videoUploads: 0 }),
      }));
      setManagers(managersWithStats);

    } catch (error) {
      console.error("Failed to load manager data:", error);
      setManagers([]);
      setAdminStats({ totalUploads: 0, imageUploads: 0, videoUploads: 0 });
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      loadData();
    } else {
        // Reset state when dialog closes
        setNewManagerName('');
        setNewPassword('');
        setConfirmPassword('');
    }
  }, [isOpen, loadData]);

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
    
    loadData(); // Reload all data

    setNewManagerName('');
    setNewPassword('');
    setConfirmPassword('');
    toast({
      title: 'Success',
      description: 'New manager access created.',
    });
  };

  const handleDeleteManager = (id: string) => {
    const currentManagers = JSON.parse(localStorage.getItem('managerPasswords') || '[]');
    const updatedManagers = currentManagers.filter((manager) => manager.id !== id);
    localStorage.setItem('managerPasswords', JSON.stringify(updatedManagers));
    loadData(); // Reload all data
    setIsConfirmingDelete(null);
    toast({
      title: 'Success',
      description: 'Manager access removed.',
    });
  };

  const handleManagerClick = (managerId: string) => {
    router.push(`/admin?uploaderId=${managerId}&fromManager=true`);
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
    
    const currentManagers = JSON.parse(localStorage.getItem('managerPasswords') || '[]');
    const updatedManagers = currentManagers.map(m => 
        m.id === editingManager.id ? { ...m, name: editName.trim(), password: editPassword } : m
    );
    
    localStorage.setItem('managerPasswords', JSON.stringify(updatedManagers));
    loadData(); // Reload all data
    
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
        <DialogContent className="sm:max-w-md p-0">
          <DialogHeader className="p-10 pb-4">
            <DialogTitle>Edit Manager</DialogTitle>
            <DialogDescription>Update the name and password for this manager.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 px-10">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Full Name</Label>
              <Input id="edit-name" value={editName} onChange={(e) => setEditName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-password">Password</Label>
              <Input id="edit-password" value={editPassword} onChange={(e) => setEditPassword(e.target.value)} />
            </div>
          </div>
          <DialogFooter className="p-10 pt-4">
            <Button variant="outline" onClick={handleCloseEditDialog}>Cancel</Button>
            <Button onClick={handleUpdateManager} className="bg-primary text-white hover:bg-primary/90">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>


      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-4xl grid-rows-[auto,1fr] p-0 max-h-[90vh]">
          <DialogHeader className="p-10 pb-4">
            <DialogTitle className="text-2xl font-bold">Manage Access</DialogTitle>
            <DialogDescription>
              Create, edit, or remove access for content managers.
            </DialogDescription>
          </DialogHeader>
          <div className="grid md:grid-cols-2 gap-x-10 px-10 pb-10 overflow-hidden h-full">
              
            <div className="space-y-6 pt-2 pr-10 border-r border-gray-200">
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
                            <EyeOff size={16} className="text-gray-500"/>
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
                    isCreateReady && "bg-primary hover:bg-primary/90 text-white"
                )}
                >
                Create Password
              </Button>
            </div>
            
            <div className="space-y-4 flex flex-col h-full overflow-hidden">
              <div className="bg-blue-50 border border-blue-200 rounded-lg mb-2">
                  <div className="flex items-center">
                      <div className="flex items-center gap-3 pl-3 flex-grow">
                          <UserCircle size={32} className="text-blue-600"/>
                          <div className="flex flex-col py-1">
                              <p className="font-semibold text-base text-gray-800 break-all">
                                  Vikas Biswas
                              </p>
                              <p className="font-normal text-gray-500 break-all text-sm">
                                  Admin
                              </p>
                          </div>
                      </div>
                      <div className="flex items-center justify-end gap-2 text-xs text-gray-600">
                          <div className="flex items-center gap-1" title="Total Uploads">
                              <UploadCloud size={14} />
                              <span className="font-semibold">{adminStats.totalUploads}</span>
                          </div>
                          <div className="flex items-center gap-1" title="Image Uploads">
                              <Image size={14} />
                              <span className="font-semibold">{adminStats.imageUploads}</span>
                          </div>
                          <div className="flex items-center gap-1" title="Video Uploads">
                              <Video size={14} />
                              <span className="font-semibold">{adminStats.videoUploads}</span>
                          </div>
                      </div>
                      <div className="pr-1">
                         <Button variant="ghost" size="icon" className="text-blue-600 hover:text-blue-700 h-9 w-9 flex-shrink-0" onClick={() => handleManagerClick('superadmin')}>
                              <Eye size={20} />
                          </Button>
                      </div>
                  </div>
              </div>

              <h3 className="font-semibold text-lg pt-2">Manager List</h3>
              <ScrollArea className="flex-grow pr-4 -mr-4">
                <div className="space-y-2">
                {managers.length > 0 ? (
                    managers.map((manager) => (
                    <div key={manager.id} className="bg-gray-100 rounded-lg">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3 pl-3">
                                 <UserCircle size={32} className="text-gray-500"/>
                                <div className="flex flex-col">
                                    <p className="font-semibold text-sm text-gray-800 break-all">
                                        {manager.name.split(' ')[0]}
                                    </p>
                                    <p className="font-mono text-gray-500 break-all text-xs">
                                        {manager.password}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-0 pr-1">
                                <Button variant="ghost" size="icon" className="text-blue-600 hover:text-blue-700 h-9 w-9 flex-shrink-0" onClick={() => handleManagerClick(manager.id)}>
                                    <Eye size={20} />
                                </Button>
                                <Button variant="ghost" size="icon" className="text-gray-600 hover:text-gray-700 h-9 w-9 flex-shrink-0" onClick={() => handleOpenEditDialog(manager)}>
                                    <Pencil size={16} />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive hover:text-destructive h-9 w-9 flex-shrink-0"
                                    onClick={() => setIsConfirmingDelete(manager.id)}
                                >
                                    <Trash2 size={16} />
                                </Button>
                            </div>
                        </div>
                         <div className="flex items-center justify-end gap-3 text-xs text-gray-600 pb-1.5 pr-3">
                            <div className="flex items-center gap-1" title="Total Uploads">
                                <UploadCloud size={12} />
                                <span>{manager.totalUploads}</span>
                            </div>
                            <div className="flex items-center gap-1" title="Image Uploads">
                                <Image size={12} />
                                <span>{manager.imageUploads}</span>
                            </div>
                            <div className="flex items-center gap-1" title="Video Uploads">
                                <Video size={12} />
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
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ManagerDialog;
    
    

    

    



