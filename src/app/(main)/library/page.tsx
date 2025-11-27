'use client';

import Image from 'next/image';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, PlayCircle, BookText } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { useState } from 'react';

export default function LibraryPage() {
  const { firestore } = useFirebase();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const materialsQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, 'materials') : null),
    [firestore]
  );
  const { data: materials, isLoading } = useCollection(materialsQuery);

  const categories = useMemoFirebase(
    () =>
      materials
        ? [...new Set(materials.map((mat) => mat.category))]
        : [],
    [materials]
  );

  const filteredMaterials = useMemoFirebase(() => {
    if (!materials) return [];
    return materials.filter(material => {
      const matchesCategory = selectedCategory === 'all' || material.category === selectedCategory;
      const matchesSearch = material.title.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [materials, selectedCategory, searchTerm]);

  const getFormatIcon = (format: 'video' | 'pdf' | 'text' | string) => {
    switch (format) {
      case 'video':
        return <PlayCircle className="h-4 w-4" />;
      case 'pdf':
        return <FileText className="h-4 w-4" />;
      case 'text':
        return <BookText className="h-4 w-4" />;
      default:
        return <BookText className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Pustaka Digital</h1>
        <p className="text-muted-foreground">
          Temukan berbagai materi untuk meningkatkan pengetahuan dan
          keterampilanmu.
        </p>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <Input 
          placeholder="Cari materi..." 
          className="flex-1"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <Select
          value={selectedCategory}
          onValueChange={setSelectedCategory}
        >
          <SelectTrigger className="w-full md:w-[200px]">
            <SelectValue placeholder="Semua Kategori" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Kategori</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {isLoading ? (
          Array.from({length: 8}).map((_, i) => (
            <Card key={i}>
              <Skeleton className="aspect-video w-full" />
              <CardHeader>
                <Skeleton className="h-5 w-4/5" />
              </CardHeader>
              <CardFooter>
                 <Skeleton className="h-8 w-24" />
              </CardFooter>
            </Card>
          ))
        ) : (
          filteredMaterials.map((material) => (
            <Card key={material.id} className="flex flex-col overflow-hidden">
              <div className="aspect-video relative">
                <Image
                  src={material.fileUrl || `https://picsum.photos/seed/${material.id}/600/400`}
                  alt={material.title}
                  fill
                  className='object-cover'
                  data-ai-hint="scout material"
                />
                <div className="absolute top-2 right-2">
                  <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm">
                      {material.category}
                  </Badge>
                </div>
              </div>
              <CardHeader className="flex-1">
                <CardTitle className="text-base">{material.title}</CardTitle>
              </CardHeader>
              <CardFooter className="flex justify-between items-center">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  {getFormatIcon(material.videoUrl ? 'video' : (material.fileUrl?.includes('pdf') ? 'pdf' : 'text'))}
                  <span className='capitalize'>{material.videoUrl ? 'Video' : (material.fileUrl?.includes('pdf') ? 'PDF' : 'Teks')}</span>
                </div>
                <Button size="sm" variant="outline">
                  Pelajari
                </Button>
              </CardFooter>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
