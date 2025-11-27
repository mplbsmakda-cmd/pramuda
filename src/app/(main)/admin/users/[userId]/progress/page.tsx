'use client';

import { useCollection, useDoc, useFirebase, useMemoFirebase } from "@/firebase";
import { collection, doc, query, where, writeBatch, updateDoc, arrayUnion, arrayRemove, orderBy } from "firebase/firestore";
import { useParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Star } from "lucide-react";
import * as LucideIcons from 'lucide-react';


interface ProgressManagerProps {
    title: string;
    level: 'Bantara' | 'Laksana' | 'Garuda';
    definitions: any[];
    progress: any[];
    userId: string;
    collectionName: 'sku_progress' | 'spg_progress';
}

function ProgressManager({ title, level, definitions, progress, userId, collectionName }: ProgressManagerProps) {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [checkedState, setCheckedState] = useState<Record<string, boolean>>({});

    useEffect(() => {
        const initialState: Record<string, boolean> = {};
        if (definitions && progress) {
            definitions.forEach(def => {
                const prog = progress.find(p => p.pointNumber === def.pointNumber);
                initialState[def.id] = prog ? prog.isAchieved : false;
            });
        }
        setCheckedState(initialState);
    }, [definitions, progress]);

    const handleCheckedChange = (defId: string, isChecked: boolean) => {
        setCheckedState(prev => ({ ...prev, [defId]: isChecked }));
    };

    const handleSaveProgress = async () => {
        if (!firestore) return;
        setIsSubmitting(true);
        const batch = writeBatch(firestore);

        for (const def of definitions) {
            const progressDoc = progress.find(p => p.pointNumber === def.pointNumber);
            const isAchieved = checkedState[def.id] || false;

            if (progressDoc) {
                if (progressDoc.isAchieved !== isAchieved) {
                    const docRef = doc(firestore, collectionName, progressDoc.id);
                    batch.update(docRef, { isAchieved });
                }
            } else if (isAchieved) {
                const newDocRef = doc(collection(firestore, collectionName));
                batch.set(newDocRef, {
                    userId,
                    level,
                    pointNumber: def.pointNumber,
                    description: def.description,
                    isAchieved: true,
                });
            }
        }
        
        try {
            await batch.commit();
            toast({ title: "Berhasil", description: `Progres untuk ${title} telah disimpan.`});
        } catch (error) {
            console.error("Gagal menyimpan progres:", error);
            toast({ variant: "destructive", title: "Gagal", description: "Tidak dapat menyimpan progres." });
        } finally {
            setIsSubmitting(false);
        }
    };


    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-3 max-h-96 overflow-y-auto pr-4">
                   {definitions?.sort((a, b) => a.pointNumber - b.pointNumber).map(def => (
                        <div key={def.id} className="flex items-center space-x-3 rounded-md border p-3">
                             <Checkbox 
                                id={`check-${level}-${def.id}`}
                                checked={checkedState[def.id] || false}
                                onCheckedChange={(checked) => handleCheckedChange(def.id, !!checked)}
                            />
                            <Label htmlFor={`check-${level}-${def.id}`} className="flex-1 cursor-pointer">
                                <span className="font-semibold mr-2">{def.pointNumber}.</span>
                                {def.description}
                            </Label>
                        </div>
                   ))}
                </div>
            </CardContent>
            <CardFooter className="border-t pt-6">
                 <Button onClick={handleSaveProgress} disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                    Simpan Progres {title}
                 </Button>
            </CardFooter>
        </Card>
    );
}

function BadgeManager({ allBadges, userBadges, userId }: { allBadges: any[], userBadges: string[], userId: string }) {
    const { firestore } = useFirebase();
    const { toast } = useToast();

    const handleBadgeChange = async (badgeId: string, isEarned: boolean) => {
        if (!firestore) return;

        const userRef = doc(firestore, 'users', userId);
        const operation = isEarned ? arrayUnion(badgeId) : arrayRemove(badgeId);

        try {
            await updateDoc(userRef, {
                badges: operation
            });
            toast({ title: "Berhasil", description: `Lencana pengguna telah diperbarui.` });
        } catch (error) {
            console.error("Gagal memperbarui lencana:", error);
            toast({ variant: "destructive", title: "Gagal", description: "Tidak dapat memperbarui lencana pengguna." });
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Manajemen Lencana TKK</CardTitle>
                <CardDescription>Berikan atau cabut lencana Tanda Kecakapan Khusus untuk pengguna ini.</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {allBadges?.map(badge => {
                    const Icon = LucideIcons[badge.icon as keyof typeof LucideIcons] || Star;
                    const isEarned = userBadges?.includes(badge.id);

                    return (
                        <div key={badge.id} className="flex flex-col items-center space-y-2">
                             <div className="flex items-center space-x-2">
                                <Checkbox 
                                    id={`badge-${badge.id}`}
                                    checked={isEarned}
                                    onCheckedChange={(checked) => handleBadgeChange(badge.id, !!checked)}
                                />
                                <Label htmlFor={`badge-${badge.id}`} className="cursor-pointer">
                                    <div className="flex flex-col items-center text-center gap-2">
                                        <div className={`flex h-16 w-16 items-center justify-center rounded-full ${isEarned ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                                            <Icon className="h-8 w-8" />
                                        </div>
                                        <p className="text-xs font-medium leading-tight truncate w-20">{badge.name}</p>
                                    </div>
                                </Label>
                            </div>
                        </div>
                    );
                })}
            </CardContent>
        </Card>
    );
}


export default function UserProgressPage() {
    const params = useParams();
    const userId = params.userId as string;
    const { firestore } = useFirebase();

    const userRef = useMemoFirebase(() => (firestore && userId) ? doc(firestore, 'users', userId) : null, [firestore, userId]);
    const { data: user, isLoading: isUserLoading } = useDoc(userRef);

    // SKU Definitions
    const skuBantaraDefsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'sku_definitions'), where('level', '==', 'Bantara')) : null, [firestore]);
    const { data: skuBantaraDefs, isLoading: areBantaraDefsLoading } = useCollection(skuBantaraDefsQuery);

    const skuLaksanaDefsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'sku_definitions'), where('level', '==', 'Laksana')) : null, [firestore]);
    const { data: skuLaksanaDefs, isLoading: areLaksanaDefsLoading } = useCollection(skuLaksanaDefsQuery);

    // SPG Definitions
    const spgDefsQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'spg_definitions')) : null, [firestore]);
    const { data: spgDefs, isLoading: areSpgDefsLoading } = useCollection(spgDefsQuery);
    
    // User Progress
    const skuProgressQuery = useMemoFirebase(() => (firestore && userId) ? query(collection(firestore, 'sku_progress'), where('userId', '==', userId)) : null, [firestore, userId]);
    const { data: skuProgress, isLoading: isSkuProgressLoading } = useCollection(skuProgressQuery);

    const spgProgressQuery = useMemoFirebase(() => (firestore && userId) ? query(collection(firestore, 'spg_progress'), where('userId', '==', userId)) : null, [firestore, userId]);
    const { data: spgProgress, isLoading: isSpgProgressLoading } = useCollection(spgProgressQuery);

    // All Badges
    const allBadgesQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'badges'), orderBy('name')) : null, [firestore]);
    const { data: allBadges, isLoading: areBadgesLoading } = useCollection(allBadgesQuery);


    const isLoading = isUserLoading || areBantaraDefsLoading || areLaksanaDefsLoading || areSpgDefsLoading || isSkuProgressLoading || isSpgProgressLoading || areBadgesLoading;
    
    if (isLoading) {
        return (
             <div className="space-y-6">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-64 w-full" />
                <Skeleton className="h-64 w-full" />
            </div>
        )
    }

    if (!user) {
        return <p>Pengguna tidak ditemukan.</p>
    }

    const userSkuProgress = (level: 'Bantara' | 'Laksana') => skuProgress?.filter(p => p.level === level) || [];

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <Avatar className="h-16 w-16">
                            <AvatarImage src={user.photoURL || ''} alt={user.name} />
                            <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                             <CardTitle className="text-2xl">Kelola Progres: {user.name}</CardTitle>
                             <CardDescription>Validasi poin SKU, SPG, dan berikan lencana TKK untuk anggota.</CardDescription>
                        </div>
                    </div>
                </CardHeader>
            </Card>

            <Tabs defaultValue="sku">
                <TabsList>
                    <TabsTrigger value="sku">Progres SKU</TabsTrigger>
                    <TabsTrigger value="spg">Progres Pramuka Garuda</TabsTrigger>
                    <TabsTrigger value="badges">Manajemen Lencana</TabsTrigger>
                </TabsList>
                <TabsContent value="sku" className="space-y-4">
                    {skuBantaraDefs && <ProgressManager title="SKU Bantara" level="Bantara" definitions={skuBantaraDefs} progress={userSkuProgress('Bantara')} userId={userId} collectionName="sku_progress" />}
                    {skuLaksanaDefs && <ProgressManager title="SKU Laksana" level="Laksana" definitions={skuLaksanaDefs} progress={userSkuProgress('Laksana')} userId={userId} collectionName="sku_progress" />}
                </TabsContent>
                 <TabsContent value="spg">
                    {spgDefs && <ProgressManager title="Pramuka Garuda" level="Garuda" definitions={spgDefs} progress={spgProgress || []} userId={userId} collectionName="spg_progress" />}
                </TabsContent>
                <TabsContent value="badges">
                    {allBadges && <BadgeManager allBadges={allBadges} userBadges={user.badges || []} userId={userId} />}
                </TabsContent>
            </Tabs>
        </div>
    )
}
