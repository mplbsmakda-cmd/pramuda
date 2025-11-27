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
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

const ambalanFormSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(3, "Nama ambalan minimal 3 karakter."),
    description: z.string().min(10, "Deskripsi minimal 10 karakter."),
});

export function AmbalanManagementTab() {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<z.infer<typeof ambalanFormSchema>>({
        resolver: zodResolver(ambalanFormSchema),
        defaultValues: { name: '', description: '' }
    });

    const ambalansQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, 'ambalans'), orderBy('name')) : null,
        [firestore]
    );
    const { data: ambalans, isLoading } = useCollection(ambalansQuery);

    const handleDialogOpen = (ambalan?: z.infer<typeof ambalanFormSchema>) => {
        form.reset(ambalan || { name: '', description: '' });
        setDialogOpen(true);
    };

    const handleDelete = async (ambalanId: string) => {
        if (!firestore) return;
        if (confirm("Apakah Anda yakin ingin menghapus ambalan ini? Pengguna yang terhubung tidak akan terpengaruh.")) {
            try {
                await deleteDoc(doc(firestore, 'ambalans', ambalanId));
                toast({ title: "Berhasil", description: "Ambalan telah dihapus." });
            } catch (error) {
                console.error("Gagal menghapus ambalan: ", error);
                toast({ variant: "destructive", title: "Gagal", description: "Tidak dapat menghapus ambalan." });
            }
        }
    };

    const onSubmit = async (values: z.infer<typeof ambalanFormSchema>) => {
        if (!firestore) return;
        setIsSubmitting(true);

        try {
            if (values.id) {
                const ambalanRef = doc(firestore, 'ambalans', values.id);
                await updateDoc(ambalanRef, values);
                toast({ title: "Berhasil", description: "Ambalan telah diperbarui." });
            } else {
                await addDoc(collection(firestore, 'ambalans'), values);
                toast({ title: "Berhasil", description: "Ambalan baru telah dibuat." });
            }
            setDialogOpen(false);
        } catch (error) {
            console.error("Error saving ambalan: ", error);
            toast({ variant: "destructive", title: "Gagal", description: "Tidak dapat menyimpan ambalan." });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Manajemen Ambalan</CardTitle>
                        <CardDescription>Kelola data master untuk ambalan putra dan putri.</CardDescription>
                    </div>
                    <DialogTrigger asChild>
                        <Button onClick={() => handleDialogOpen()}>
                            <Plus className="mr-2 h-4 w-4" />
                            Buat Ambalan
                        </Button>
                    </DialogTrigger>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nama Ambalan</TableHead>
                                <TableHead>Deskripsi</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                Array.from({ length: 2 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-64" /></TableCell>
                                        <TableCell className="text-right"><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                                    </TableRow>
                                ))
                            ) : ambalans?.map(ambalan => (
                                <TableRow key={ambalan.id}>
                                    <TableCell className="font-medium">{ambalan.name}</TableCell>
                                    <TableCell>{ambalan.description}</TableCell>
                                    <TableCell className="text-right">
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button variant="ghost" size="icon" onClick={() => handleDialogOpen(ambalan)}>
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent><p>Edit Ambalan</p></TooltipContent>
                                        </Tooltip>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button variant="ghost" size="icon" onClick={() => handleDelete(ambalan.id)}>
                                                    <Trash className="h-4 w-4 text-destructive" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent><p>Hapus Ambalan</p></TooltipContent>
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
                            <DialogTitle>{form.getValues('id') ? "Edit Ambalan" : "Buat Ambalan Baru"}</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <FormField control={form.control} name="name" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nama Ambalan</FormLabel>
                                    <FormControl><Input {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="description" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Deskripsi</FormLabel>
                                    <FormControl><Textarea {...field} rows={3} /></FormControl>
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
