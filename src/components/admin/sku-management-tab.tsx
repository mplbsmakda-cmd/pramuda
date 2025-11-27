'use client';

import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, addDoc, doc, updateDoc, deleteDoc } from "firebase/firestore";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";


const pointFormSchema = z.object({
    id: z.string().optional(),
    level: z.enum(['Bantara', 'Laksana', 'Garuda']),
    pointNumber: z.coerce.number().min(1, "Nomor poin harus diisi."),
    description: z.string().min(10, "Deskripsi minimal 10 karakter."),
});

type PointFormValues = z.infer<typeof pointFormSchema>;

interface PointListProps {
    level: 'Bantara' | 'Laksana' | 'Garuda';
    collectionName: 'sku_definitions' | 'spg_definitions';
}

function PointList({ level, collectionName }: PointListProps) {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<PointFormValues>({
        resolver: zodResolver(pointFormSchema),
        defaultValues: { level, pointNumber: 1, description: '' }
    });

    const pointsQuery = useMemoFirebase(
        () => firestore ? query(collection(firestore, collectionName), where => where('level', '==', level), orderBy('pointNumber')) : null,
        [firestore, collectionName, level]
    );
    const { data: points, isLoading } = useCollection(pointsQuery);

    const handleDialogOpen = (point?: PointFormValues) => {
        form.reset(point || { level, pointNumber: (points?.length || 0) + 1, description: '' });
        setDialogOpen(true);
    };

    const handleDelete = async (pointId: string) => {
        if (!firestore) return;
        if (confirm("Apakah Anda yakin ingin menghapus poin ini?")) {
            try {
                await deleteDoc(doc(firestore, collectionName, pointId));
                toast({ title: "Berhasil", description: "Poin telah dihapus." });
            } catch (error) {
                console.error("Gagal menghapus poin: ", error);
                toast({ variant: "destructive", title: "Gagal", description: "Tidak dapat menghapus poin." });
            }
        }
    };

    const onSubmit = async (values: PointFormValues) => {
        if (!firestore) return;
        setIsSubmitting(true);
        
        try {
            if (values.id) {
                const pointRef = doc(firestore, collectionName, values.id);
                await updateDoc(pointRef, values);
                toast({ title: "Berhasil", description: "Poin telah diperbarui." });
            } else {
                await addDoc(collection(firestore, collectionName), values);
                toast({ title: "Berhasil", description: "Poin baru telah dibuat." });
            }
            setDialogOpen(false);
        } catch (error) {
            console.error("Error saving point: ", error);
            toast({ variant: "destructive", title: "Gagal", description: "Tidak dapat menyimpan poin." });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Daftar Poin {collectionName === 'sku_definitions' ? `SKU ${level}`: 'SPG'}</CardTitle>
                    <DialogTrigger asChild>
                        <Button onClick={() => handleDialogOpen()}>
                            <Plus className="mr-2 h-4 w-4" />
                            Buat Poin
                        </Button>
                    </DialogTrigger>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[80px]">No.</TableHead>
                                <TableHead>Deskripsi Poin</TableHead>
                                <TableHead className="text-right w-[120px]">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-full" /></TableCell>
                                        <TableCell className="text-right"><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                                    </TableRow>
                                ))
                            ) : points?.map(point => (
                                <TableRow key={point.id}>
                                    <TableCell className="font-medium">{point.pointNumber}</TableCell>
                                    <TableCell>{point.description}</TableCell>
                                    <TableCell className="text-right">
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button variant="ghost" size="icon" onClick={() => handleDialogOpen(point)}>
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent><p>Edit Poin</p></TooltipContent>
                                        </Tooltip>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button variant="ghost" size="icon" onClick={() => handleDelete(point.id)}>
                                                    <Trash className="h-4 w-4 text-destructive" />
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent><p>Hapus Poin</p></TooltipContent>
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
                            <DialogTitle>{form.getValues('id') ? `Edit Poin ${level}` : `Buat Poin ${level}`}</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <FormField control={form.control} name="pointNumber" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nomor Poin</FormLabel>
                                    <FormControl><Input type="number" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="description" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Deskripsi</FormLabel>
                                    <FormControl><Textarea {...field} rows={4} /></FormControl>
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


export function SkuManagementTab() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Manajemen Definisi SKU & SPG</CardTitle>
                <CardDescription>Kelola daftar poin untuk Syarat Kecakapan Umum (SKU) dan Syarat Pramuka Garuda (SPG).</CardDescription>
            </CardHeader>
            <CardContent>
                <Tabs defaultValue="bantara">
                    <TabsList>
                        <TabsTrigger value="bantara">SKU Bantara</TabsTrigger>
                        <TabsTrigger value="laksana">SKU Laksana</TabsTrigger>
                        <TabsTrigger value="garuda">SPG</TabsTrigger>
                    </TabsList>
                    <TabsContent value="bantara">
                        <PointList level="Bantara" collectionName="sku_definitions" />
                    </TabsContent>
                    <TabsContent value="laksana">
                        <PointList level="Laksana" collectionName="sku_definitions" />
                    </TabsContent>
                    <TabsContent value="garuda">
                        <PointList level="Garuda" collectionName="spg_definitions" />
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    );
}
