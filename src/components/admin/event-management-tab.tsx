'use client';

import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, addDoc, serverTimestamp, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Plus, Trash, Edit, Loader2 } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Skeleton } from "../ui/skeleton";
import Link from "next/link";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Calendar } from "../ui/calendar";
import { Calendar as CalendarIcon } from 'lucide-react';
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

const eventFormSchema = z.object({
    id: z.string().optional(),
    name: z.string().min(5, "Nama kegiatan minimal 5 karakter."),
    description: z.string().min(10, "Deskripsi minimal 10 karakter."),
    location: z.string().min(3, "Lokasi minimal 3 karakter."),
    date: z.date({ required_error: "Tanggal harus diisi." }),
});

export function EventManagementTab() {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<z.infer<typeof eventFormSchema>>({
        resolver: zodResolver(eventFormSchema),
        defaultValues: { name: '', description: '', location: '' }
    });

    const eventsQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, 'events'), orderBy('date', 'desc')) : null,
        [firestore]
    );
    const { data: events, isLoading } = useCollection(eventsQuery);

    const handleDialogOpen = (event?: z.infer<typeof eventFormSchema>) => {
        form.reset(event ? { ...event, date: new Date(event.date) } : { name: '', description: '', location: '' });
        setDialogOpen(true);
    };

    const handleDelete = async (eventId: string) => {
        if (!firestore) return;
        if (confirm("Apakah Anda yakin ingin menghapus kegiatan ini?")) {
            try {
                await deleteDoc(doc(firestore, 'events', eventId));
                toast({ title: "Berhasil", description: "Kegiatan telah dihapus." });
            } catch (error) {
                console.error("Gagal menghapus kegiatan: ", error);
                toast({ variant: "destructive", title: "Gagal", description: "Tidak dapat menghapus kegiatan." });
            }
        }
    };

    const onSubmit = async (values: z.infer<typeof eventFormSchema>) => {
        if (!firestore) return;
        setIsSubmitting(true);
        const qrCodeString = values.name.replace(/\s+/g, '-') + '-' + Date.now();
        const eventData = { ...values, qrCodeString, date: values.date.toISOString(), attendees: [] };

        try {
            if (values.id) {
                // Update
                const eventRef = doc(firestore, 'events', values.id);
                // We don't want to overwrite attendees array on update
                delete (eventData as any).attendees;
                await updateDoc(eventRef, eventData);
                toast({ title: "Berhasil", description: "Kegiatan telah diperbarui." });
            } else {
                // Create
                await addDoc(collection(firestore, 'events'), eventData);
                toast({ title: "Berhasil", description: "Kegiatan baru telah dibuat." });
            }
            setDialogOpen(false);
        } catch (error) {
            console.error("Error saving event: ", error);
            toast({ variant: "destructive", title: "Gagal", description: "Tidak dapat menyimpan kegiatan." });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle>Manajemen Kegiatan</CardTitle>
                        <CardDescription>Buat, edit, atau hapus kegiatan Pramuka.</CardDescription>
                    </div>
                    <DialogTrigger asChild>
                        <Button onClick={() => handleDialogOpen()}>
                            <Plus className="mr-2 h-4 w-4" />
                            Buat Kegiatan
                        </Button>
                    </DialogTrigger>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Nama Kegiatan</TableHead>
                                <TableHead>Tanggal</TableHead>
                                <TableHead>Lokasi</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                Array.from({ length: 3 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                        <TableCell className="text-right"><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                                    </TableRow>
                                ))
                            ) : events?.map(event => (
                                <TableRow key={event.id}>
                                    <TableCell className="font-medium"><Link className="hover:underline" href={`/events/${event.id}`}>{event.name}</Link></TableCell>
                                    <TableCell>{new Date(event.date).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</TableCell>
                                    <TableCell>{event.location}</TableCell>
                                    <TableCell className="text-right">
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button variant="ghost" size="icon" onClick={() => handleDialogOpen(event)}>
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent><p>Edit Kegiatan</p></TooltipContent>
                                        </Tooltip>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button variant="ghost" size="icon" onClick={() => handleDelete(event.id)}>
                                                    <Trash className="h-4 w-4 text-destructive" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent><p>Hapus Kegiatan</p></TooltipContent>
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
                            <DialogTitle>{form.getValues('id') ? "Edit Kegiatan" : "Buat Kegiatan Baru"}</DialogTitle>
                            <DialogDescription>
                                Isi detail kegiatan di bawah ini. Klik simpan jika sudah selesai.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <FormField control={form.control} name="name" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nama Kegiatan</FormLabel>
                                    <FormControl><Input {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="description" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Deskripsi</FormLabel>
                                    <FormControl><Textarea {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="location" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Lokasi</FormLabel>
                                    <FormControl><Input {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                             <FormField control={form.control} name="date" render={({ field }) => (
                                <FormItem className="flex flex-col">
                                    <FormLabel>Tanggal Kegiatan</FormLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                        <FormControl>
                                            <Button
                                            variant={"outline"}
                                            className={cn(
                                                "pl-3 text-left font-normal",
                                                !field.value && "text-muted-foreground"
                                            )}
                                            >
                                            {field.value ? (
                                                format(field.value, "PPP")
                                            ) : (
                                                <span>Pilih tanggal</span>
                                            )}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                            </Button>
                                        </FormControl>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                            mode="single"
                                            selected={field.value}
                                            onSelect={field.onChange}
                                            disabled={(date) => date < new Date("1900-01-01")}
                                            initialFocus
                                        />
                                        </PopoverContent>
                                    </Popover>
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
