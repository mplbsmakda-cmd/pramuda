'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { BarChart, CheckCircle, Star } from 'lucide-react';
import { Countdown } from '@/components/countdown';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, doc, query, orderBy, limit, where } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const { firestore, user } = useFirebase();

  const userDocRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  const { data: userData, isLoading: isUserLoading } = useDoc(userDocRef);
  
  const activitiesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'announcements'), orderBy('createdAt', 'desc'), limit(5));
  }, [firestore]);
  const { data: activities, isLoading: areActivitiesLoading } = useCollection(activitiesQuery);

  const nextEventQuery = useMemoFirebase(() => {
    if(!firestore) return null;
    return query(collection(firestore, 'events'), orderBy('date', 'desc'), limit(1))
  }, [firestore]);
  const { data: nextEventData, isLoading: isNextEventLoading } = useCollection(nextEventQuery);
  const nextEvent = nextEventData?.[0];
  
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

  const isLoadingStats = isUserLoading || isLoadingAllEvents || isLoadingAttendedEvents;

  const stats = [
    {
      title: 'Poin',
      value: userData?.points ?? 0,
      icon: Star,
      color: 'text-yellow-500',
    },
    {
      title: 'Lencana',
      value: userData?.badges?.length ?? 0,
      icon: CheckCircle,
      color: 'text-green-500',
    },
    {
      title: 'Kehadiran',
      value: `${attendancePercentage.toFixed(0)}%`,
      icon: BarChart,
      color: 'text-blue-500',
    },
  ];
  
  if (isUserLoading || areActivitiesLoading || isNextEventLoading) {
    return (
      <div className="space-y-8">
        <div className="flex flex-col space-y-2">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-4 w-3/4" />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Skeleton className="h-96" />
          </div>
          <div className="lg:col-span-1">
            <Skeleton className="h-96" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          Selamat Datang, {user?.displayName?.split(' ')[0] || 'Anggota'}!
        </h1>
        <p className="text-muted-foreground">
          Berikut adalah ringkasan aktivitas dan progresmu di PRAMUDA.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className={`h-4 w-4 text-muted-foreground ${stat.color}`} />
            </CardHeader>
            <CardContent>
              {isLoadingStats ? <Skeleton className='h-8 w-20' /> : <div className="text-2xl font-bold">{stat.value}</div>}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Aktivitas Terkini</CardTitle>
              <CardDescription>
                Lihat apa yang baru saja terjadi di ambalan.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {activities && activities.length > 0 ? (
                activities.map((activity) => {
                  const activityUserAvatar = PlaceHolderImages.find(
                    (img) => img.id === '10'
                  );
                  return (
                    <div key={activity.id} className="flex items-start gap-4">
                      <Avatar className="h-10 w-10 border">
                        {activityUserAvatar && (
                          <AvatarImage src={activityUserAvatar.imageUrl} alt="Dewan Ambalan" />
                        )}
                        <AvatarFallback>
                          DA
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="font-semibold">Dewan Ambalan</span>
                          <Badge variant="secondary">Pengumuman</Badge>
                          <span className="text-xs text-muted-foreground">
                            • {activity.createdAt?.toDate ? new Date(activity.createdAt.toDate()).toLocaleTimeString('id-ID') : ''}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                          {activity.content}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">Belum ada aktivitas terkini.</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Kegiatan Berikutnya</CardTitle>
              {nextEvent ? (
                <CardDescription>{nextEvent.name}</CardDescription>
              ) : (
                <CardDescription>Belum ada kegiatan terjadwal.</CardDescription>
              )}
            </CardHeader>
            <CardContent>
              {nextEvent ? (
                <Countdown targetDate={new Date(nextEvent.date)} />
              ) : (
                <div className='flex justify-center items-center h-full text-muted-foreground'>
                    Tidak ada kegiatan.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
