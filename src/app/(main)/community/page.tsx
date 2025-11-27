'use client';

import Image from 'next/image';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Heart,
  MessageCircle,
  MoreHorizontal,
  Send,
  Image as ImageIcon,
  Loader2,
} from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { useState } from 'react';
import { collection, query, orderBy, serverTimestamp, addDoc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

export default function CommunityPage() {
  const { firestore, user } = useFirebase();
  const [postContent, setPostContent] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  const postsQuery = useMemoFirebase(
    () => firestore ? query(collection(firestore, 'forumPosts'), orderBy('createdAt', 'desc')) : null,
    [firestore]
  );
  const { data: posts, isLoading: postsLoading } = useCollection(postsQuery);

  const usersCollection = useMemoFirebase(
    () => firestore ? collection(firestore, 'users') : null,
    [firestore]
  );
  const { data: users, isLoading: usersLoading } = useCollection(usersCollection);


  const userAvatar = PlaceHolderImages.find(
    (img) => img.id === '1'
  )!;
  const bannerImage = PlaceHolderImages.find(
    (img) => img.id === 'community-banner'
  )!;

  const handlePost = async () => {
    if (!postContent.trim() || !user || !firestore) return;

    setIsPosting(true);
    const postsCollection = collection(firestore, 'forumPosts');
    
    try {
        await addDoc(postsCollection, {
            authorId: user.uid,
            content: postContent,
            createdAt: serverTimestamp(),
            likes: [],
            comments: [],
        });
        setPostContent('');
    } catch(error) {
        console.error("Error creating post", error);
    } finally {
        setIsPosting(false);
    }
  };
  
  const getUserById = (userId: string) => {
    if (!users) return { name: 'Pengguna', photoURL: '' };
    return users.find(u => u.id === userId) || { name: 'Pengguna', photoURL: '' };
  }

  return (
    <div className="space-y-8">
      <div className="relative h-48 w-full rounded-xl overflow-hidden">
        <Image
          src={bannerImage.imageUrl}
          alt="Community Banner"
          fill
          className='object-cover'
          data-ai-hint={bannerImage.imageHint}
        />
        <div className="absolute inset-0 bg-black/50 flex flex-col justify-end p-6">
          <h1 className="text-3xl font-bold tracking-tight text-white">
            Dinding Ambalan
          </h1>
          <p className="text-white/80">
            Bagikan momen, cerita, dan semangat kepramukaanmu di sini.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-start gap-4">
          <Avatar>
            <AvatarImage src={user?.photoURL || userAvatar.imageUrl} alt={user?.displayName || 'User'} />
            <AvatarFallback>{user?.displayName?.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <Textarea 
              placeholder="Apa yang kamu pikirkan?" 
              rows={3}
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              disabled={isPosting}
            />
          </div>
        </CardHeader>
        <CardFooter className="flex justify-between">
          <Button variant="ghost" size="sm" disabled={isPosting}>
            <ImageIcon className="mr-2 h-4 w-4" />
            Gambar
          </Button>
          <Button onClick={handlePost} disabled={isPosting || !postContent.trim()}>
            {isPosting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Send className="mr-2 h-4 w-4" />
            )}
            Kirim
          </Button>
        </CardFooter>
      </Card>

      <div className="space-y-6">
        {postsLoading || usersLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                    <CardHeader className="flex flex-row items-center gap-4">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-24" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-4/5 mt-2" />
                    </CardContent>
                </Card>
            ))
        ) : (
        posts?.map((post) => {
           const postUser = getUserById(post.authorId);
           const postUserAvatar = PlaceHolderImages.find(img => img.id === '1')!;
           const postImage = PlaceHolderImages.find(img => img.id === 'post-1')!;

          return (
            <Card key={post.id}>
              <CardHeader className="flex flex-row items-center gap-4">
                <Avatar>
                  <AvatarImage src={postUser?.photoURL || postUserAvatar.imageUrl} alt={postUser?.name || 'User'} />
                  <AvatarFallback>{postUser?.name?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-semibold">{postUser?.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {post.createdAt?.toDate ? new Date(post.createdAt.toDate()).toLocaleString('id-ID') : 'Beberapa saat lalu'}
                  </p>
                </div>
                <Button variant="ghost" size="icon">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="whitespace-pre-wrap">{post.content}</p>
                {post.imageUrl && (
                     <div className="aspect-video w-full overflow-hidden rounded-lg">
                        <Image
                            src={post.imageUrl}
                            alt="Post image"
                            width={600}
                            height={400}
                            className="h-full w-full object-cover"
                            data-ai-hint="post image"
                        />
                     </div>
                )}
              </CardContent>
              <CardFooter className="flex items-center gap-4 border-t pt-4">
                <Button variant="ghost" size="sm">
                  <Heart className="mr-2 h-4 w-4" />
                  Suka ({post.likes?.length || 0})
                </Button>
                <Button variant="ghost" size="sm">
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Komentar ({post.comments?.length || 0})
                </Button>
              </CardFooter>
            </Card>
          );
        }))}
      </div>
    </div>
  );
}
