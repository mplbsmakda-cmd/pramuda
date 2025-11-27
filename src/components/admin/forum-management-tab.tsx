'use client';

import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, doc, deleteDoc } from "firebase/firestore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Trash } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Skeleton } from "../ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

export function ForumManagementTab() {
    const { firestore } = useFirebase();
    const { toast } = useToast();

    const postsQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, 'forumPosts'), orderBy('createdAt', 'desc')) : null,
        [firestore]
    );
    const { data: posts, isLoading: isLoadingPosts } = useCollection(postsQuery);
    
    const usersQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, 'users')) : null,
        [firestore]
    );
    const { data: users, isLoading: isLoadingUsers } = useCollection(usersQuery);

    const isLoading = isLoadingPosts || isLoadingUsers;

    const getUserById = (userId: string) => {
        if (!users) return { name: 'Pengguna', photoURL: '' };
        return users.find(u => u.id === userId) || { name: 'Pengguna', photoURL: '' };
    }

    const handleDelete = async (postId: string) => {
        if (!firestore) return;
        if (confirm("Apakah Anda yakin ingin menghapus postingan ini?")) {
            try {
                await deleteDoc(doc(firestore, 'forumPosts', postId));
                toast({ title: "Berhasil", description: "Postingan telah dihapus." });
            } catch (error) {
                console.error("Gagal menghapus postingan: ", error);
                toast({ variant: "destructive", title: "Gagal", description: "Tidak dapat menghapus postingan." });
            }
        }
    };


    return (
        <Card>
            <CardHeader>
                <CardTitle>Moderasi Forum</CardTitle>
                <CardDescription>Kelola dan hapus postingan di Dinding Ambalan.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Pengirim</TableHead>
                            <TableHead>Konten</TableHead>
                            <TableHead>Tanggal</TableHead>
                            <TableHead className="text-right">Aksi</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            Array.from({ length: 5 }).map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-10 w-32" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-full" /></TableCell>
                                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                    <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                                </TableRow>
                            ))
                        ) : posts?.map(post => {
                            const author = getUserById(post.authorId);
                            return (
                            <TableRow key={post.id}>
                                <TableCell>
                                     <div className="flex items-center gap-2">
                                        <Avatar className="h-8 w-8">
                                            <AvatarImage src={author.photoURL} alt={author.name} />
                                            <AvatarFallback>{author.name.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <span className="font-medium">{author.name}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="max-w-xs truncate">{post.content}</TableCell>
                                <TableCell>{post.createdAt?.toDate ? new Date(post.createdAt.toDate()).toLocaleDateString('id-ID') : '-'}</TableCell>
                                <TableCell className="text-right">
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(post.id)}>
                                                <Trash className="h-4 w-4 text-destructive" />
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent><p>Hapus Postingan</p></TooltipContent>
                                    </Tooltip>
                                </TableCell>
                            </TableRow>
                        )})}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}
