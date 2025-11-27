'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { QrCode } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';

export default function AttendancePage() {
  const { firestore, user } = useFirebase();

  const eventsQuery = useMemoFirebase(
    () =>
      firestore && user
        ? query(
            collection(firestore, 'events'),
            where('attendees', 'array-contains', user.uid)
          )
        : null,
    [firestore, user]
  );
  const { data: attendedEvents, isLoading } = useCollection(eventsQuery);

  const allEventsQuery = useMemoFirebase(
    () => (firestore ? query(collection(firestore, 'events')) : null),
    [firestore]
  );
  const { data: allEvents, isLoading: isLoadingAllEvents } =
    useCollection(allEventsQuery);

  const totalHadir = attendedEvents?.length ?? 0;
  const totalEvents = allEvents?.length ?? 0;
  const attendancePercentage =
    totalEvents > 0 ? (totalHadir / totalEvents) * 100 : 0;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Presensi Digital</h1>
          <p className="text-muted-foreground">
            Riwayat kehadiranmu dalam setiap kegiatan Pramuka.
          </p>
        </div>
        <Button size="lg">
          <QrCode className="mr-2 h-5 w-5" />
          Pindai QR Kegiatan
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Total Kehadiran</CardTitle>
            <CardDescription>
              Jumlah kegiatan yang kamu hadiri.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-10 w-24" />
            ) : (
              <p className="text-4xl font-bold">
                {totalHadir}{' '}
                <span className="text-lg text-muted-foreground">kegiatan</span>
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Persentase Kehadiran</CardTitle>
            <CardDescription>
              Persentase dari semua kegiatan yang diadakan.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading || isLoadingAllEvents ? (
              <Skeleton className="h-10 w-20" />
            ) : (
              <p className="text-4xl font-bold">
                {attendancePercentage.toFixed(0)}%
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Riwayat Kehadiran</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px]">Tanggal</TableHead>
                <TableHead>Nama Kegiatan</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <Skeleton className="h-4 w-32" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-48" />
                    </TableCell>
                    <TableCell className="text-right">
                      <Skeleton className="h-6 w-16 ml-auto" />
                    </TableCell>
                  </TableRow>
                ))
              ) : attendedEvents && attendedEvents.length > 0 ? (
                attendedEvents.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">
                      {new Date(record.date).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </TableCell>
                    <TableCell><Link href={`/events/${record.id}`} className='hover:underline'>{record.name}</Link></TableCell>
                    <TableCell className="text-right">
                      <Badge
                        className={cn(
                          'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300'
                        )}
                        variant="outline"
                      >
                        Hadir
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="text-center">
                    Kamu belum memiliki riwayat kehadiran.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
