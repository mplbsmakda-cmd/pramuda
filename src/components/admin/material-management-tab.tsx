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
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Badge } from "../ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

const materialFormSchema = z.object({
    id: z.string().optional(),
    title: z.string().min(5, "Judul minimal 5 karakter."),
    category: z.string().min(3, "Kategori harus diisi."),
    content: z.string().min(10, "Konten minimal 10 karakter."),
    fileUrl: z.string().url("URL tidak valid.").optional().or(z.literal('')),
    videoUrl: z.string().url("URL tidak valid.").optional().or(z.literal('')),
});

export function MaterialManagementTab() {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<z.infer<typeof materialFormSchema>>({
        resolver: zodResolver(materialFormSchema),
        defaultValues: { title: '', category: '', content: '', fileUrl: '', videoUrl: '' }
    });

    const materialsQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, 'materials'), orderBy('title')) : null,
        [firestore]
    );
    const { data: materials, isLoading } = useCollection(materialsQuery);
    
    const categories = useMemoFirebase(() => materials ? [...new Set(materials.map(m => m.category))].sort() : [], [materials]);

    const handleDialogOpen = (material?: z.infer<typeof materialFormSchema>) => {
        form.reset(material || { title: '', category: '', content: '', fileUrl: '', videoUrl: '' });
        setDialogOpen(true);
    };

    const handleDelete = async (materialId: string) => {
        if (!firestore) return;
        if (confirm("Apakah Anda yakin ingin menghapus materi ini?")) {
            try {
                await deleteDoc(doc(firestore, 'materials', materialId));
                toast({ title: "Berhasil", description: "Materi telah dihapus." });
            } catch (error) {
                console.error("Gagal menghapus materi: ", error);
                toast({ variant: "destructive", title: "Gagal", description: "Tidak dapat menghapus materi." });
            }
        }
    };

    const onSubmit = async (values: z.infer<typeof materialFormSchema>) => {
        if (!firestore) return;
        setIsSubmitting(true);
        
        try {
            if (values.id) {
                // Update
                const materialRef = doc(firestore, 'materials', values.id);
                await updateDoc(materialRef, values);
                toast({ title: "Berhasil", description: "Materi telah diperbarui." });
            } else {
                // Create
                await addDoc(collection(firestore, 'materials'), {
                    ...values,
                    createdAt: serverTimestamp(),
                });
                toast({ title: "Berhasil", description: "Materi baru telah dibuat." });
            }
            setDialogOpen(false);
        } catch (error) {
            console.error("Error saving material: ", error);
            toast({ variant: "destructive", title: "Gagal", description: "Tidak dapat menyimpan materi." });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Manajemen Materi</CardTitle>
                        <CardDescription>Buat, edit, atau hapus materi di Pustaka Digital.</CardDescription>
                    </div>
                    <DialogTrigger asChild>
                        <Button onClick={() => handleDialogOpen()}>
                            <Plus className="mr-2 h-4 w-4" />
                            Buat Materi
                        </Button>
                    </DialogTrigger>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Judul</TableHead>
                                <TableHead>Kategori</TableHead>
                                <TableHead>Tipe</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                Array.from({ length: 4 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                                        <TableCell className="text-right"><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                                    </TableRow>
                                ))
                            ) : materials?.map(material => (
                                <TableRow key={material.id}>
                                    <TableCell className="font-medium">{material.title}</TableCell>
                                    <TableCell>
                                        <Badge variant="secondary">{material.category}</Badge>
                                    </TableCell>
                                    <TableCell className="capitalize">{material.videoUrl ? 'Video' : (material.fileUrl?.includes('pdf') ? 'PDF' : 'Teks')}</TableCell>
                                    <TableCell className="text-right">
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button variant="ghost" size="icon" onClick={() => handleDialogOpen(material)}>
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent><p>Edit Materi</p></TooltipContent>
                                        </Tooltip>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button variant="ghost" size="icon" onClick={() => handleDelete(material.id)}>
                                                    <Trash className="h-4 w-4 text-destructive" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent><p>Hapus Materi</p></TooltipContent>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <DialogContent className="sm:max-w-lg">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <DialogHeader>
                            <DialogTitle>{form.getValues('id') ? "Edit Materi" : "Buat Materi Baru"}</DialogTitle>
                            <DialogDescription>
                                Isi detail materi pustaka di bawah ini.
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
                            <FormField control={form.control} name="category" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Kategori</FormLabel>
                                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Pilih atau ketik kategori baru" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {categories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                    <FormControl><Input {...field} placeholder="Atau ketik kategori baru..." /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="content" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Konten / Deskripsi</FormLabel>
                                    <FormControl><Textarea {...field} rows={5} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="fileUrl" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>URL File (Gambar/PDF)</FormLabel>
                                    <FormControl><Input {...field} placeholder="https://..." /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                             <FormField control={form.control} name="videoUrl" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>URL Video (YouTube/Vimeo)</FormLabel>
                                    <FormControl><Input {...field} placeholder="https://..." /></FormControl>
                                    <FormMessage />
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
