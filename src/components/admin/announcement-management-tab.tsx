'use client';

import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, addDoc, serverTimestamp, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Plus, Trash, Edit, Loader2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Skeleton } from "../ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Switch } from "../ui/switch";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { Badge } from "../ui/badge";

const announcementFormSchema = z.object({
    id: z.string().optional(),
    title: z.string().min(5, "Judul minimal 5 karakter."),
    content: z.string().min(10, "Konten minimal 10 karakter."),
    isPublished: z.boolean().default(true),
});

export function AnnouncementManagementTab() {
    const { firestore, user } = useFirebase();
    const { toast } = useToast();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<z.infer<typeof announcementFormSchema>>({
        resolver: zodResolver(announcementFormSchema),
        defaultValues: { title: '', content: '', isPublished: true }
    });

    const announcementsQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, 'announcements'), orderBy('createdAt', 'desc')) : null,
        [firestore]
    );
    const { data: announcements, isLoading } = useCollection(announcementsQuery);

    const handleDialogOpen = (announcement?: z.infer<typeof announcementFormSchema>) => {
        form.reset(announcement || { title: '', content: '', isPublished: true });
        setDialogOpen(true);
    };

    const handleDelete = async (announcementId: string) => {
        if (!firestore) return;
        if (confirm("Apakah Anda yakin ingin menghapus pengumuman ini?")) {
            try {
                await deleteDoc(doc(firestore, 'announcements', announcementId));
                toast({ title: "Berhasil", description: "Pengumuman telah dihapus." });
            } catch (error) {
                console.error("Gagal menghapus pengumuman: ", error);
                toast({ variant: "destructive", title: "Gagal", description: "Tidak dapat menghapus pengumuman." });
            }
        }
    };

    const onSubmit = async (values: z.infer<typeof announcementFormSchema>) => {
        if (!firestore || !user) return;
        setIsSubmitting(true);
        
        const announcementData = { 
            ...values, 
            authorId: user.uid,
        };

        try {
            if (values.id) {
                // Update
                const announcementRef = doc(firestore, 'announcements', values.id);
                await updateDoc(announcementRef, announcementData);
                toast({ title: "Berhasil", description: "Pengumuman telah diperbarui." });
            } else {
                // Create
                await addDoc(collection(firestore, 'announcements'), {
                    ...announcementData,
                    createdAt: serverTimestamp(),
                });
                toast({ title: "Berhasil", description: "Pengumuman baru telah dibuat." });
            }
            setDialogOpen(false);
        } catch (error) {
            console.error("Error saving announcement: ", error);
            toast({ variant: "destructive", title: "Gagal", description: "Tidak dapat menyimpan pengumuman." });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Manajemen Pengumuman</CardTitle>
                        <CardDescription>Buat, edit, atau hapus pengumuman untuk anggota.</CardDescription>
                    </div>
                    <DialogTrigger asChild>
                        <Button onClick={() => handleDialogOpen()}>
                            <Plus className="mr-2 h-4 w-4" />
                            Buat Pengumuman
                        </Button>
                    </DialogTrigger>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Judul</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Tanggal Dibuat</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                Array.from({ length: 3 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                                        <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                                        <TableCell className="text-right"><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                                    </TableRow>
                                ))
                            ) : announcements?.map(announcement => (
                                <TableRow key={announcement.id}>
                                    <TableCell className="font-medium">{announcement.title}</TableCell>
                                    <TableCell>
                                        <Badge variant={announcement.isPublished ? "default" : "secondary"}>
                                            {announcement.isPublished ? "Diterbitkan" : "Draft"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{announcement.createdAt?.toDate ? new Date(announcement.createdAt.toDate()).toLocaleDateString('id-ID') : '-'}</TableCell>
                                    <TableCell className="text-right">
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button variant="ghost" size="icon" onClick={() => handleDialogOpen(announcement)}>
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent><p>Edit Pengumuman</p></TooltipContent>
                                        </Tooltip>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button variant="ghost" size="icon" onClick={() => handleDelete(announcement.id)}>
                                                    <Trash className="h-4 w-4 text-destructive" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent><p>Hapus Pengumuman</p></TooltipContent>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <DialogContent className="sm:max-w-[425px]">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <DialogHeader>
                            <DialogTitle>{form.getValues('id') ? "Edit Pengumuman" : "Buat Pengumuman Baru"}</DialogTitle>
                            <DialogDescription>
                                Isi detail pengumuman di bawah ini.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <FormField control={form.control} name="title" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Judul</FormLabel>
                                    <FormControl><Input {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="content" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Konten</FormLabel>
                                    <FormControl><Textarea {...field} rows={5} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="isPublished" render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                    <div className="space-y-0.5">
                                        <FormLabel>Terbitkan</FormLabel>
                                        <FormMessage />
                                    </div>
                                    <FormControl>
                                        <Switch
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                        />
                                    </FormControl>
                                </FormItem>
                            )} />
                        </div>
                        <DialogFooter>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Simpan
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
