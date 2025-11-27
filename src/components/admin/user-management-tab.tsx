'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Switch } from "../ui/switch";
import { Skeleton } from "../ui/skeleton";
import { useFirebase, updateDocumentNonBlocking, useCollection, useMemoFirebase } from "@/firebase";
import { doc, updateDoc, collection, increment } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Button } from "../ui/button";
import { Edit, Loader2, ListChecks } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

interface UserManagementTabProps {
    users: any[] | null;
    isLoading: boolean;
}

const userEditSchema = z.object({
    id: z.string(),
    name: z.string().min(3, "Nama minimal 3 karakter."),
    ambalan: z.string().min(1, "Ambalan harus dipilih."),
    level: z.string().min(1, "Tingkatan harus dipilih."),
    pointAdjustment: z.coerce.number().int().optional(),
});

export function UserManagementTab({ users, isLoading }: UserManagementTabProps) {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);

    const ambalanQuery = useMemoFirebase(() => firestore ? collection(firestore, 'ambalans') : null, [firestore]);
    const { data: ambalans, isLoading: areAmbalansLoading } = useCollection(ambalanQuery);

    const form = useForm<z.infer<typeof userEditSchema>>({
        resolver: zodResolver(userEditSchema),
    });

    const handleRoleChange = async (user: any, makeAdmin: boolean) => {
        if (!firestore) return;

        const userRef = doc(firestore, 'users', user.id);
        const newRole = makeAdmin ? 'admin' : 'member';

        try {
            updateDocumentNonBlocking(userRef, { role: newRole });
            toast({ title: "Peran Diperbarui", description: `${user.name} sekarang adalah ${newRole}.` });
        } catch (error) {
            console.error("Gagal mengubah peran: ", error);
            toast({ variant: 'destructive', title: "Gagal", description: "Tidak dapat memperbarui peran pengguna." });
        }
    };

    const handleEditUser = (user: any) => {
        form.reset({ ...user, pointAdjustment: 0 });
        setDialogOpen(true);
    };

    const onSubmit = async (values: z.infer<typeof userEditSchema>) => {
        if (!firestore) return;
        setIsSubmitting(true);
        const userRef = doc(firestore, 'users', values.id);
        try {
            const dataToUpdate: any = {
                name: values.name,
                ambalan: values.ambalan,
                level: values.level,
            };

            if(values.pointAdjustment && values.pointAdjustment !== 0) {
                dataToUpdate.points = increment(values.pointAdjustment);
            }

            await updateDoc(userRef, dataToUpdate);
            toast({ title: "Berhasil", description: "Data pengguna telah diperbarui." });
            setDialogOpen(false);
        } catch (error) {
            console.error("Error updating user:", error);
            toast({ variant: 'destructive', title: "Gagal", description: "Tidak dapat memperbarui data pengguna." });
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <Card>
                <CardHeader>
                    <CardTitle>Manajemen Pengguna</CardTitle>
                    <CardDescription>Lihat dan kelola peran serta data pengguna dalam aplikasi.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Pengguna</TableHead>
                                <TableHead>Tingkatan</TableHead>
                                <TableHead>Poin</TableHead>
                                <TableHead>Peran</TableHead>
                                <TableHead>Jadikan Admin</TableHead>
                                <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell>
                                            <div className="flex items-center gap-4">
                                                <Skeleton className="h-10 w-10 rounded-full" />
                                                <Skeleton className="h-4 w-32" />
                                            </div>
                                        </TableCell>
                                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                        <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                                        <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                                        <TableCell><Skeleton className="h-6 w-12" /></TableCell>
                                        <TableCell className="text-right"><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                users?.map((user) => (
                                    <TableRow key={user.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-4">
                                                <Avatar>
                                                    <AvatarImage src={user.photoURL} alt={user.name} />
                                                    <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="font-medium">{user.name}</p>
                                                    <p className="text-xs text-muted-foreground">{user.email}</p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>{user.level}</TableCell>
                                        <TableCell className="font-medium">{user.points || 0}</TableCell>
                                        <TableCell>
                                            <Badge variant={user.role === 'admin' ? "default" : "secondary"}>
                                                {user.role === 'admin' ? "Admin" : "Anggota"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Switch
                                                checked={user.role === 'admin'}
                                                onCheckedChange={(checked) => handleRoleChange(user, checked)}
                                                aria-label={`Jadikan ${user.name} admin`}
                                            />
                                        </TableCell>
                                        <TableCell className="text-right">
                                             <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Button variant="ghost" size="icon" asChild>
                                                        <Link href={`/admin/users/${user.id}/progress`}>
                                                            <ListChecks className="h-4 w-4" />
                                                        </Link>
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <p>Kelola Progres</p>
                                                </TooltipContent>
                                            </Tooltip>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Button variant="ghost" size="icon" onClick={() => handleEditUser(user)}>
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <p>Edit Pengguna</p>
                                                </TooltipContent>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Pengguna</DialogTitle>
                    <DialogDescription>Ubah detail pengguna. Klik simpan untuk menerapkan perubahan.</DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField control={form.control} name="name" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nama Lengkap</FormLabel>
                                <FormControl><Input {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                         <div className="grid grid-cols-2 gap-4">
                            <FormField control={form.control} name="ambalan" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Ambalan</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            {areAmbalansLoading ? <SelectItem value="loading" disabled>Memuat...</SelectItem> :
                                                ambalans?.map(ambalan => (
                                                    <SelectItem key={ambalan.id} value={ambalan.name}>{ambalan.name}</SelectItem>
                                                ))
                                            }
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )} />
                            <FormField control={form.control} name="level" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tingkatan</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                        <SelectContent>
                                            <SelectItem value="Penegak">Penegak</SelectItem>
                                            <SelectItem value="Bantara">Bantara</SelectItem>
                                            <SelectItem value="Laksana">Laksana</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )} />
                        </div>
                        <FormField
                            control={form.control}
                            name="pointAdjustment"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Ubah Poin (Opsional)</FormLabel>
                                    <FormControl>
                                        <Input 
                                            type="number" 
                                            placeholder="Contoh: 100 atau -50" 
                                            {...field} 
                                            onChange={e => field.onChange(parseInt(e.target.value) || 0)}
                                        />
                                    </FormControl>
                                    <p className="text-xs text-muted-foreground">
                                        Masukkan nilai positif untuk menambah, negatif untuk mengurangi.
                                    </p>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Simpan Perubahan
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
