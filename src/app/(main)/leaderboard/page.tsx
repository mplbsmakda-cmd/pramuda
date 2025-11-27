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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Crown, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

export default function LeaderboardPage() {
  const { firestore } = useFirebase();

  const usersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    // Query users directly and order by points in descending order.
    // This requires a composite index on `points`.
    return query(collection(firestore, 'users'), orderBy('points', 'desc'), limit(10));
  }, [firestore]);

  const { data: leaderboardData, isLoading } = useCollection(usersQuery);

  const rankedLeaderboard = useMemoFirebase(() => {
    if (!leaderboardData) return [];
    return leaderboardData.map((user, index) => ({
      ...user,
      rank: index + 1,
    }));
  }, [leaderboardData]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Papan Peringkat</h1>
        <p className="text-muted-foreground">
          Lihat siapa yang memimpin dalam perolehan poin di ambalan.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Top 10 Anggota</CardTitle>
          <CardDescription>Peringkat diperbarui secara real-time.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Peringkat</TableHead>
                <TableHead>Anggota</TableHead>
                <TableHead>Tingkatan</TableHead>
                <TableHead className="text-right">Poin</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-4">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <Skeleton className="h-4 w-32" />
                      </div>
                    </TableCell>
                    <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-6 w-16 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : (
              rankedLeaderboard.map((entry) => {
                const userAvatar = PlaceHolderImages.find(
                  (img) => img.id === '1'
                );
                return (
                  <TableRow key={entry.rank}>
                    <TableCell className="font-bold text-lg text-muted-foreground">
                      <div className="flex items-center justify-center w-10 h-10">
                        {entry.rank === 1 && (
                          <Crown className="w-6 h-6 text-yellow-500" />
                        )}
                        {entry.rank > 1 && entry.rank <= 3 && (
                          <Trophy
                            className={cn(
                              'w-6 h-6',
                              entry.rank === 2 && 'text-slate-400',
                              entry.rank === 3 && 'text-amber-700'
                            )}
                          />
                        )}
                        {entry.rank > 3 && <span>{entry.rank}</span>}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-4">
                        <Avatar className="h-10 w-10">
                          {entry.photoURL ? (
                            <AvatarImage
                              src={entry.photoURL}
                              alt={entry.name}
                            />
                          ) : userAvatar && (
                             <AvatarImage
                              src={userAvatar.imageUrl}
                              alt={entry.name}
                            />
                          )}
                          <AvatarFallback>
                            {entry.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{entry.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{entry.level || 'Penegak'}</Badge>
                    </TableCell>
                    <TableCell className="text-right font-bold text-primary text-lg">
                      {(entry.points || 0).toLocaleString('id-ID')}
                    </TableCell>
                  </TableRow>
                );
              }))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
