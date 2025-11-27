'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Calendar, Check, Loader2, MapPin, Users } from 'lucide-react';
import { useFirebase, useDoc, useMemoFirebase, updateDocumentNonBlocking } from '@/firebase';
import { doc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { useParams } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { useCollection } from '@/firebase/firestore/use-collection';
import { collection } from 'firebase/firestore';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function EventDetailPage() {
  const { firestore, user } = useFirebase();
  const params = useParams();
  const eventId = params.eventId as string;
  const [isUpdating, setIsUpdating] = React.useState(false);


  const eventRef = useMemoFirebase(
    () => (firestore && eventId ? doc(firestore, 'events', eventId) : null),
    [firestore, eventId]
  );
  const { data: event, isLoading: isEventLoading } = useDoc(eventRef);

  const usersRef = useMemoFirebase(
    () => (firestore ? collection(firestore, 'users') : null),
    [firestore]
  );
  const { data: users, isLoading: areUsersLoading } = useCollection(usersRef);

  const isAttending = event?.attendees?.includes(user?.uid);

  const handleToggleAttendance = async () => {
    if (!user || !eventRef) return;
    setIsUpdating(true);
    const operation = isAttending ? arrayRemove : arrayUnion;
    await updateDocumentNonBlocking(eventRef, {
        attendees: operation(user.uid)
    })
    setIsUpdating(false);
  }

  const getAttendeeDetails = (userId: string) => {
    return users?.find(u => u.id === userId);
  }
  
  if (isEventLoading || areUsersLoading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="md:col-span-2 space-y-4">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="text-center">
        <h1 className="text-2xl font-bold">Kegiatan tidak ditemukan</h1>
        <p className="text-muted-foreground">
          Kegiatan yang Anda cari mungkin telah dihapus atau tidak ada.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold tracking-tight">{event.name}</h1>
        <p className="mt-2 text-lg text-muted-foreground">{event.description}</p>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
           <Card>
            <CardHeader>
                <CardTitle>Informasi Kegiatan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-start gap-4">
                    <Calendar className="h-5 w-5 mt-1 text-primary"/>
                    <div>
                        <h3 className="font-semibold">Tanggal & Waktu</h3>
                        <p className="text-muted-foreground">
                            {new Date(event.date).toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' })}
                        </p>
                    </div>
                </div>
                 <div className="flex items-start gap-4">
                    <MapPin className="h-5 w-5 mt-1 text-primary"/>
                    <div>
                        <h3 className="font-semibold">Lokasi</h3>
                        <p className="text-muted-foreground">{event.location}</p>
                    </div>
                </div>
            </CardContent>
           </Card>
           <Card>
             <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Users/> Daftar Peserta ({event.attendees?.length || 0})
                </CardTitle>
             </CardHeader>
             <CardContent>
                {event.attendees && event.attendees.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {event.attendees.map(attendeeId => {
                            const attendee = getAttendeeDetails(attendeeId);
                            const userAvatar = PlaceHolderImages.find(img => img.id === '1');
                            return (
                                <div key={attendeeId} className="flex flex-col items-center text-center gap-2">
                                    <Avatar>
                                        <AvatarImage src={attendee?.photoURL || userAvatar?.imageUrl} alt={attendee?.name} />
                                        <AvatarFallback>{attendee?.name.charAt(0)}</AvatarFallback>
                                    </Avatar>
                                    <p className="text-sm font-medium leading-tight truncate w-full">{attendee?.name}</p>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <p className="text-muted-foreground text-sm">Jadilah orang pertama yang hadir!</p>
                )}
             </CardContent>
           </Card>
        </div>
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Konfirmasi Kehadiran</CardTitle>
                    <CardDescription>Beri tahu kami jika Anda akan hadir.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={handleToggleAttendance} className="w-full" disabled={isUpdating}>
                        {isUpdating ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : (isAttending && <Check className="mr-2 h-4 w-4"/>)}
                        {isAttending ? "Anda Sudah Terdaftar" : "Konfirmasi Hadir"}
                    </Button>
                    {isAttending && <p className="text-xs text-muted-foreground mt-2 text-center">Klik lagi untuk membatalkan kehadiran.</p>}
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Kode QR</CardTitle>
                    <CardDescription>Pindai kode ini saat tiba di lokasi untuk absensi.</CardDescription>
                </CardHeader>
                <CardContent className="flex justify-center">
                    <div className='bg-white p-4 rounded-lg'>
                        {/* In a real app, this would use a QR code library */}
                        <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${event.qrCodeString}`} alt="QR Code" />
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
