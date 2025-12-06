
'use client';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/header';
import { cn } from '@/lib/utils';
import { Inter } from 'next/font/google';
import { FirebaseClientProvider } from '@/firebase';
import { SidebarProvider, Sidebar, SidebarInset, SidebarTrigger, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { ClipikLogo } from '@/components/clipik-logo';
import { Home, Compass, Bell, Bookmark, PlusSquare, MessageCircle, User } from 'lucide-react';
import Link from 'next/link';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html lang="en" className={`${inter.variable}`}>
       <head>
        <title>Clipik</title>
        <meta name="description" content="A modern, high-performance visual discovery platform." />
      </head>
      <body className={cn('min-h-screen bg-background font-body antialiased')}>
        <FirebaseClientProvider>
          <SidebarProvider>
            <Sidebar>
                <SidebarContent>
                    <SidebarHeader className="p-4">
                      <Link href="/" className="flex items-center gap-2">
                        <ClipikLogo className="h-8 w-auto text-primary" />
                      </Link>
                    </SidebarHeader>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild tooltip="Home" isActive={true}>
                                <Link href="/"><Home /> <span>Home</span></Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild tooltip="Explore">
                                <Link href="#"><Compass/> <span>Explore</span></Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild tooltip="Notifications">
                                <Link href="#"><Bell /> <span>Notifications</span></Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                         <SidebarMenuItem>
                            <SidebarMenuButton asChild tooltip="Saved">
                                <Link href="#"><Bookmark/> <span>Saved</span></Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild tooltip="Create">
                                <Link href="/upload"><PlusSquare /> <span>Create</span></Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                         <SidebarMenuItem>
                            <SidebarMenuButton asChild tooltip="Messages">
                                <Link href="#"><MessageCircle/> <span>Messages</span></Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild tooltip="Profile">
                                <Link href="/profile/me"><User/> <span>Profile</span></Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarContent>
            </Sidebar>
            <SidebarInset>
                <Header />
                <main>{children}</main>
            </SidebarInset>
            <Toaster />
          </SidebarProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
