'use client';

import { useEffect, useMemo } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useUser, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import MainNav from '@/components/main-nav';
import { Skeleton } from '@/components/ui/skeleton';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';
import { doc } from 'firebase/firestore';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const { firestore } = useFirebase();

  const userDocRef = useMemoFirebase(() => {
    return user ? doc(firestore, 'users', user.uid) : null;
  }, [firestore, user]);
  const { data: userData, isLoading: isUserDataLoading } = useDoc(userDocRef);
  
  const isAdmin = useMemo(() => userData?.role === 'admin', [userData]);

  useEffect(() => {
    const isAuthCheckComplete = !isUserLoading && !isUserDataLoading;

    if (!isUserLoading && !user) {
      router.push('/login');
      return;
    }

    if (isAuthCheckComplete && user) {
      if (isAdmin && !pathname.startsWith('/admin') && !pathname.startsWith('/profile')) {
        router.push('/admin');
      }
    }
  }, [isUserLoading, isUserDataLoading, user, isAdmin, pathname, router]);

  if (isUserLoading || isUserDataLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Skeleton className="w-24 h-24 rounded-full" />
      </div>
    );
  }

  if (!user) {
    return null;
  }
  
  return (
    <MainNav>
      <FirebaseErrorListener />
      {children}
    </MainNav>
  );
}
