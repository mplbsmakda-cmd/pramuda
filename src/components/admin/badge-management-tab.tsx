'use client';

import React from 'react';
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, addDoc, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Plus, Trash, Edit, Loader2, Star } from "lucide-react";
import * as LucideIcons from 'lucide-react';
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
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';

const badgeFormSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(3, "Nama lencana minimal 3 karakter."),
    description: z.string().min(10, "Deskripsi minimal 10 karakter."),
    icon: z.string().min(1, "Ikon harus dipilih."),
});

const iconKeys = Object.keys(LucideIcons).filter(key => key.match(/^[A-Z]/));

export function BadgeManagementTab() {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<z.infer<typeof badgeFormSchema>>({
        resolver: zodResolver(badgeFormSchema),
        defaultValues: { name: '', description: '', icon: '' }
    });

    const badgesQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, 'badges'), orderBy('name')) : null,
        [firestore]
    );
    const { data: badges, isLoading } = useCollection(badgesQuery);

    const handleDialogOpen = (badge?: z.infer<typeof badgeFormSchema>) => {
        form.reset(badge || { name: '', description: '', icon: '' });
        setDialogOpen(true);
    };

    const handleDelete = async (badgeId: string) => {
        if (!firestore) return;
        if (confirm("Apakah Anda yakin ingin menghapus lencana ini?")) {
            try {
                await deleteDoc(doc(firestore, 'badges', badgeId));
                toast({ title: "Berhasil", description: "Lencana telah dihapus." });
            } catch (error) {
                console.error("Gagal menghapus lencana: ", error);
                toast({ variant: "destructive", title: "Gagal", description: "Tidak dapat menghapus lencana." });
            }
        }
    };

    const onSubmit = async (values: z.infer<typeof badgeFormSchema>) => {
        if (!firestore) return;
        setIsSubmitting(true);

        try {
            if (values.id) {
                const badgeRef = doc(firestore, 'badges', values.id);
                await updateDoc(badgeRef, values);
                toast({ title: "Berhasil", description: "Lencana telah diperbarui." });
            } else {
                await addDoc(collection(firestore, 'badges'), values);
                toast({ title: "Berhasil", description: "Lencana baru telah dibuat." });
            }
            setDialogOpen(false);
        } catch (error) {
            console.error("Error saving badge: ", error);
            toast({ variant: "destructive", title: "Gagal", description: "Tidak dapat menyimpan lencana." });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Manajemen Lencana (TKK)</CardTitle>
                        <CardDescription>Kelola lencana Tanda Kecakapan Khusus yang bisa diraih.</CardDescription>
                    </div>
                    <DialogTrigger asChild>
                        <Button onClick={() => handleDialogOpen()}>
                            <Plus className="mr-2 h-4 w-4" />
                            Buat Lencana
                        </Button>
                    </DialogTrigger>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Ikon</TableHead>
                                <TableHead>Nama Lencana</TableHead>
                                <TableHead>Deskripsi</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                Array.from({ length: 3 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell><Skeleton className="h-6 w-6" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-64" /></TableCell>
                                        <TableCell className="text-right"><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                                    </TableRow>
                                ))
                            ) : badges?.map(badge => {
                                const Icon = LucideIcons[badge.icon as keyof typeof LucideIcons] || Star;
                                return (
                                <TableRow key={badge.id}>
                                    <TableCell><Icon className="h-5 w-5 text-primary" /></TableCell>
                                    <TableCell className="font-medium">{badge.name}</TableCell>
                                    <TableCell className="text-muted-foreground truncate">{badge.description}</TableCell>
                                    <TableCell className="text-right">
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button variant="ghost" size="icon" onClick={() => handleDialogOpen(badge)}>
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent><p>Edit Lencana</p></TooltipContent>
                                        </Tooltip>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button variant="ghost" size="icon" onClick={() => handleDelete(badge.id)}>
                                                    <Trash className="h-4 w-4 text-destructive" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent><p>Hapus Lencana</p></TooltipContent>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            )})}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <DialogContent className="sm:max-w-md">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <DialogHeader>
                            <DialogTitle>{form.getValues('id') ? "Edit Lencana" : "Buat Lencana Baru"}</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <FormField control={form.control} name="name" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nama Lencana</FormLabel>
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
                             <FormField control={form.control} name="icon" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Ikon</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl><SelectTrigger><SelectValue placeholder="Pilih ikon..." /></SelectTrigger></FormControl>
                                        <SelectContent>
                                           {iconKeys.map(iconKey => (
                                                <SelectItem key={iconKey} value={iconKey}>
                                                    <div className="flex items-center gap-2">
                                                        {React.createElement(LucideIcons[iconKey as keyof typeof LucideIcons], { className: "h-4 w-4" })}
                                                        <span>{iconKey}</span>
                                                    </div>
                                                </SelectItem>
                                           ))}
                                        </SelectContent>
                                    </Select>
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
