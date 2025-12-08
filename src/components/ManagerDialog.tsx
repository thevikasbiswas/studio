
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
import { Trash2, Eye, EyeOff } from 'lucide-react';
import ConfirmationDialog from './ConfirmationDialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from './ui/separator';

interface ManagerDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

interface Manager {
  id: string;
  password: string;
}

const ManagerDialog: React.FC<ManagerDialogProps> = ({ isOpen, onOpenChange }) => {
  const [managers, setManagers] = useState<Manager[]>([]);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState<string | null>(null);
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});

  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      const storedManagers = JSON.parse(localStorage.getItem('managerPasswords') || '[]');
      setManagers(storedManagers);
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

    const updatedManagers = [...managers, newManager];
    localStorage.setItem('managerPasswords', JSON.stringify(updatedManagers));
    setManagers(updatedManagers);
    setNewPassword('');
    setConfirmPassword('');
    toast({
      title: 'Success',
      description: 'New manager access created.',
    });
  };

  const handleDeleteManager = (id: string) => {
    const updatedManagers = managers.filter((manager) => manager.id !== id);
    localStorage.setItem('managerPasswords', JSON.stringify(updatedManagers));
    setManagers(updatedManagers);
    setIsConfirmingDelete(null);
    toast({
      title: 'Success',
      description: 'Manager access removed.',
    });
  };

  const togglePasswordVisibility = (id: string) => {
    setVisiblePasswords(prev => ({ ...prev, [id]: !prev[id] }));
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
        <DialogContent className="sm:max-w-3xl grid-rows-[auto_1fr] p-0 max-h-[90vh]">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle className="text-2xl font-bold">Manage Access</DialogTitle>
            <DialogDescription>
              Create or remove passwords for other managers.
            </DialogDescription>
          </DialogHeader>
          <div className="grid md:grid-cols-2 gap-0">
            <div className="p-6 flex flex-col space-y-4">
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
              <Button onClick={handleAddManager} disabled={!newPassword || !confirmPassword}>
                Create Password
              </Button>
            </div>

            <div className="flex flex-col min-h-0">
                <Separator orientation="vertical" className="hidden md:block absolute h-full"/>
                 <div className="p-6">
                    <h3 className="font-semibold text-lg mb-4">Manager List</h3>
                    <ScrollArea className="h-72">
                        <div className="space-y-4 pr-6">
                        {managers.length > 0 ? (
                            managers.map((manager) => (
                            <div key={manager.id} className="flex items-center justify-between p-3 bg-gray-100 rounded-lg">
                                <div className="flex items-center">
                                <span className="font-mono text-sm mr-4">
                                    {visiblePasswords[manager.id] ? manager.password : '••••••••'}
                                </span>
                                </div>
                                <div className="flex gap-2">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => togglePasswordVisibility(manager.id)}
                                >
                                    {visiblePasswords[manager.id] ? <EyeOff size={16} /> : <Eye size={16} />}
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive hover:text-destructive h-8 w-8"
                                    onClick={() => setIsConfirmingDelete(manager.id)}
                                >
                                    <Trash2 size={16} />
                                </Button>
                                </div>
                            </div>
                            ))
                        ) : (
                            <p className="text-sm text-gray-500 text-center py-8">No additional managers created.</p>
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
