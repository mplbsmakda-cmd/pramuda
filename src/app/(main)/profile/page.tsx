'use client';

import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { BarChart, CheckCircle, Star, Edit } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDoc, useFirebase, useMemoFirebase, useCollection } from '@/firebase';
import { doc, collection, query, where } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { ProgressSKU } from '@/components/progress-sku';

export default function ProfilePage() {
  const { firestore, user } = useFirebase();

  const userDocRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  const { data: userData, isLoading: isUserLoading } = useDoc(userDocRef);

  // SKU Definitions
  const skuBantaraDefsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'sku_definitions'), where('level', '==', 'Bantara')) : null, [firestore]);
  const { data: skuBantaraDefs, isLoading: areBantaraDefsLoading } = useCollection(skuBantaraDefsQuery);

  const skuLaksanaDefsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'sku_definitions'), where('level', '==', 'Laksana')) : null, [firestore]);
  const { data: skuLaksanaDefs, isLoading: areLaksanaDefsLoading } = useCollection(skuLaksanaDefsQuery);

  // SPG Definitions
  const spgDefsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'spg_definitions')) : null, [firestore]);
  const { data: spgDefs, isLoading: areSpgDefsLoading } = useCollection(spgDefsQuery);

  // User Progress
  const skuProgressQuery = useMemoFirebase(() => {
    return firestore && user ? query(collection(firestore, 'sku_progress'), where('userId', '==', user.uid)) : null;
  }, [firestore, user]);
  const { data: skuProgressData, isLoading: isSkuLoading } = useCollection(skuProgressQuery);

  const spgProgressQuery = useMemoFirebase(() => {
    return firestore && user ? query(collection(firestore, 'spg_progress'), where('userId', '==', user.uid)) : null;
  }, [firestore, user]);
  const { data: spgProgressData, isLoading: isSpgLoading } = useCollection(spgProgressQuery);
  
  const badgesQuery = useMemoFirebase(() => {
    return firestore ? collection(firestore, 'badges') : null;
  }, [firestore]);
  const { data: allBadges, isLoading: areBadgesLoading } = useCollection(badgesQuery);

  // Queries for attendance calculation
  const allEventsQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'events')) : null),
    [firestore]
  );
  const { data: allEvents, isLoading: isLoadingAllEvents } = useCollection(allEventsQuery);

  const attendedEventsQuery = useMemoFirebase(
    () =>
      firestore && user
        ? query(
            collection(firestore, 'events'),
            where('attendees', 'array-contains', user.uid)
          )
        : null,
    [firestore, user]
  );
  const { data: attendedEvents, isLoading: isLoadingAttendedEvents } = useCollection(attendedEventsQuery);

  const attendancePercentage =
    allEvents && allEvents.length > 0
      ? ((attendedEvents?.length ?? 0) / allEvents.length) * 100
      : 0;

  const isLoading = isUserLoading || isSkuLoading || isSpgLoading || areBadgesLoading || isLoadingAllEvents || isLoadingAttendedEvents || areBantaraDefsLoading || areLaksanaDefsLoading || areSpgDefsLoading;

  if (isLoading) {
    return (
      <div className="space-y-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col items-center gap-6 md:flex-row">
              <Skeleton className="h-32 w-32 rounded-full" />
              <div className="flex-1 space-y-2 text-center md:text-left">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-64" />
                <div className="mt-2 flex justify-center gap-2 md:justify-start">
                  <Skeleton className="h-6 w-20" />
                  <Skeleton className="h-6 w-24" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <div className="grid gap-8 md:grid-cols-2">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      </div>
    );
  }
  
  const getPointsWithProgress = (definitions: any[], progress: any[]) => {
    if (!definitions) return [];
    return definitions.map(def => {
        const userProgress = progress?.find(p => p.pointNumber === def.pointNumber);
        return {
            id: def.pointNumber,
            title: def.description,
            achieved: userProgress ? userProgress.isAchieved : false,
        };
    }).sort((a,b) => a.id - b.id);
  }

  const skuBantaraPoints = getPointsWithProgress(skuBantaraDefs, skuProgressData?.filter(p => p.level === 'Bantara'));
  const skuLaksanaPoints = getPointsWithProgress(skuLaksanaDefs, skuProgressData?.filter(p => p.level === 'Laksana'));
  const spgPoints = getPointsWithProgress(spgDefs, spgProgressData);

  return (
    <div className="space-y-8">
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center gap-6 md:flex-row">
            <div className='relative'>
              <Avatar className="h-32 w-32 border-4 border-primary/50">
                <AvatarImage src={user?.photoURL || ''} alt={user?.displayName || ''} />
                <AvatarFallback className="text-4xl">
                  {user?.displayName?.charAt(0) || user?.email?.charAt(0)?.toUpperCase() || 'A'}
                </AvatarFallback>
              </Avatar>
              <Button variant="outline" size="icon" className="absolute bottom-1 right-1 h-8 w-8 rounded-full">
                <Edit className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 text-center md:text-left">
              <h1 className="text-3xl font-bold">{user?.displayName}</h1>
              <p className="text-muted-foreground">{user?.email}</p>
              <div className="mt-2 flex justify-center md:justify-start gap-2">
                <Badge variant="secondary">{userData?.level}</Badge>
                <Badge variant="secondary">{userData?.ambalan}</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle>Poin</CardTitle>
                <Star className="h-4 w-4 text-muted-foreground text-yellow-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{(userData?.points || 0).toLocaleString('id-ID')}</div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle>Lencana TKK</CardTitle>
                <CheckCircle className="h-4 w-4 text-muted-foreground text-green-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{userData?.badges?.length || 0}</div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle>Kehadiran</CardTitle>
                <BarChart className="h-4 w-4 text-muted-foreground text-blue-500" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{attendancePercentage.toFixed(0)}%</div>
            </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {(userData?.level === 'Bantara' || userData?.level === 'Laksana') && (
            <Card>
                <CardHeader>
                    <CardTitle>Progres SKU Bantara</CardTitle>
                    <CardDescription>Penyelesaian Syarat Kecakapan Umum tingkat Bantara.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ProgressSKU title="Bantara" points={skuBantaraPoints} />
                </CardContent>
            </Card>
        )}
        {userData?.level === 'Laksana' && (
             <Card>
                <CardHeader>
                    <CardTitle>Progres SKU Laksana</CardTitle>
                    <CardDescription>Penyelesaian Syarat Kecakapan Umum tingkat Laksana.</CardDescription>
                </CardHeader>
                <CardContent>
                    <ProgressSKU title="Laksana" points={skuLaksanaPoints} />
                </CardContent>
            </Card>
        )}
         <Card>
            <CardHeader>
                <CardTitle>Progres Pramuka Garuda</CardTitle>
                <CardDescription>Penyelesaian Syarat Pramuka Garuda.</CardDescription>
            </CardHeader>
            <CardContent>
                <ProgressSKU title="Garuda" points={spgPoints} />
            </CardContent>
        </Card>
        <Card className="lg:col-span-2">
            <CardHeader>
                <CardTitle>Lencana TKK yang Diraih</CardTitle>
                <CardDescription>Tanda Kecakapan Khusus yang telah kamu selesaikan.</CardDescription>
            </CardHeader>
            <CardContent>
                {allBadges && allBadges.length > 0 ? (
                    <div className="flex flex-wrap gap-4">
                        {allBadges.map(badge => {
                            const Icon = LucideIcons[badge.icon as keyof typeof LucideIcons] || Star;
                            const isEarned = userData?.badges?.includes(badge.id);
                            return (
                                <div key={badge.id} className="flex flex-col items-center gap-2" title={badge.name}>
                                    <div className={`flex h-16 w-16 items-center justify-center rounded-full ${isEarned ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                                        <Icon className="h-8 w-8" />
                                    </div>
                                    <span className="text-xs text-muted-foreground w-16 text-center truncate">{badge.name}</span>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">Belum ada lencana yang dibuat oleh admin.</p>
                )}
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
