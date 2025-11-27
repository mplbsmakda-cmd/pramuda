'use client';
import React, { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, doc, query } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Users, Megaphone, Calendar, Book, Shield, Swords, CheckSquare, MessageSquare } from 'lucide-react';
import { UserManagementTab } from '@/components/admin/user-management-tab';
import { EventManagementTab } from '@/components/admin/event-management-tab';
import { AnnouncementManagementTab } from '@/components/admin/announcement-management-tab';
import { MaterialManagementTab } from '@/components/admin/material-management-tab';
import { AmbalanManagementTab } from '@/components/admin/ambalan-management-tab';
import { BadgeManagementTab } from '@/components/admin/badge-management-tab';
import { SkuManagementTab } from '@/components/admin/sku-management-tab';
import { ForumManagementTab } from '@/components/admin/forum-management-tab';

export default function AdminPage() {
  const { firestore, user, isUserLoading } = useFirebase();
  const router = useRouter();

  const userDocRef = useMemoFirebase(() => {
    return user ? doc(firestore, 'users', user.uid) : null;
  }, [firestore, user]);
  const { data: userData, isLoading: isAdminDataLoading } = useDoc(userDocRef);
  
  const isAdmin = useMemo(() => userData?.role === 'admin', [userData]);

  const usersQuery = useMemoFirebase(() => (firestore && isAdmin) ? query(collection(firestore, 'users')) : null, [firestore, isAdmin]);
  const { data: users, isLoading: areUsersLoading } = useCollection(usersQuery);
  
  const isLoading = isUserLoading || isAdminDataLoading;

  if (isLoading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-1/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }
  
  if (!isAdmin) {
     return (
      <div className="space-y-8 text-center">
         <h1 className="text-3xl font-bold tracking-tight">Akses Ditolak</h1>
        <p className="text-muted-foreground">
          Anda tidak memiliki izin untuk mengakses halaman ini.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Panel Admin</h1>
        <p className="text-muted-foreground">
          Kelola pengguna, konten, dan pengaturan aplikasi dari sini.
        </p>
      </div>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="grid w-full grid-cols-3 md:grid-cols-8">
          <TabsTrigger value="users">
            <Users className="mr-2 h-4 w-4" />
            Pengguna
          </TabsTrigger>
           <TabsTrigger value="forum">
            <MessageSquare className="mr-2 h-4 w-4" />
            Forum
          </TabsTrigger>
          <TabsTrigger value="events">
            <Calendar className="mr-2 h-4 w-4" />
            Kegiatan
          </TabsTrigger>
           <TabsTrigger value="announcements">
            <Megaphone className="mr-2 h-4 w-4" />
            Pengumuman
          </TabsTrigger>
          <TabsTrigger value="materials">
            <Book className="mr-2 h-4 w-4" />
            Materi
          </TabsTrigger>
          <TabsTrigger value="sku_spg">
            <CheckSquare className="mr-2 h-4 w-4" />
            SKU & SPG
          </TabsTrigger>
          <TabsTrigger value="ambalan">
            <Swords className="mr-2 h-4 w-4" />
            Ambalan
          </TabsTrigger>
          <TabsTrigger value="badges">
            <Shield className="mr-2 h-4 w-4" />
            Lencana
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="users">
            <UserManagementTab 
                users={users} 
                isLoading={areUsersLoading}
            />
        </TabsContent>
        
        <TabsContent value="forum">
            <ForumManagementTab />
        </TabsContent>

        <TabsContent value="events">
           <EventManagementTab />
        </TabsContent>

        <TabsContent value="announcements">
            <AnnouncementManagementTab />
        </TabsContent>

        <TabsContent value="materials">
            <MaterialManagementTab />
        </TabsContent>

        <TabsContent value="sku_spg">
            <SkuManagementTab />
        </TabsContent>

         <TabsContent value="ambalan">
            <AmbalanManagementTab />
        </TabsContent>

        <TabsContent value="badges">
            <BadgeManagementTab />
        </TabsContent>

      </Tabs>
    </div>
  );
}
