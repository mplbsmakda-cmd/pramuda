'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { createUserWithEmailAndPassword, updateProfile, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { doc, serverTimestamp, setDoc, collection } from 'firebase/firestore';

import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

const formSchema = z.object({
  name: z.string().min(3, { message: 'Nama lengkap minimal 3 karakter.' }),
  email: z.string().email({ message: 'Email tidak valid.' }),
  password: z.string().min(6, { message: 'Password minimal 6 karakter.' }),
  ambalan: z.string().min(1, { message: 'Silakan pilih ambalan.' }),
  level: z.string().min(1, { message: 'Silakan pilih tingkatan.' }),
});

export default function SignupPage() {
  const { auth, firestore, user, isUserLoading } = useFirebase();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const ambalanQuery = useMemoFirebase(() => firestore ? collection(firestore, 'ambalans') : null, [firestore]);
  const { data: ambalans, isLoading: areAmbalansLoading } = useCollection(ambalanQuery);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      ambalan: '',
      level: '',
    },
  });

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/dashboard');
    }
  }, [user, isUserLoading, router]);

  const handleSignup = async (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
      const newUser = userCredential.user;

      await updateProfile(newUser, { displayName: values.name });

      const userDocRef = doc(firestore, 'users', newUser.uid);
      
      // Denormalized data for easier querying and display
      const userData = {
        id: newUser.uid,
        name: values.name,
        email: newUser.email,
        photoURL: newUser.photoURL,
        class: '',
        role: 'member',
        createdAt: serverTimestamp(),
        level: values.level,
        ambalan: values.ambalan,
        points: 0,
        badges: [],
      };

      await setDoc(userDocRef, userData);
      
      router.push('/dashboard');
    } catch (error: any) {
      let description = 'Terjadi kesalahan. Silakan coba lagi.';
      if (error.code === 'auth/email-already-in-use') {
        description = 'Email ini sudah terdaftar.';
      } else if (error.code === 'auth/operation-not-allowed') {
        description = 'Metode pendaftaran dengan email/password belum diaktifkan. Harap hubungi admin.';
      }
      toast({
        variant: 'destructive',
        title: 'Gagal Mendaftar',
        description: description,
      });
      console.error('Signup error:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  if (isUserLoading || (!isUserLoading && user)) {
    return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-md">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSignup)}>
            <CardHeader className="text-center space-y-4">
              <Logo className="justify-center" />
              <CardTitle className="text-2xl">Buat Akun Baru</CardTitle>
              <CardDescription>
                Bergabunglah dengan PRAMUDA untuk memulai petualanganmu.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nama Lengkap</FormLabel>
                    <FormControl>
                      <Input placeholder="Budi Santoso" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="ambalan"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ambalan</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih..." />
                          </SelectTrigger>
                        </FormControl>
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
                  )}
                />
                <FormField
                  control={form.control}
                  name="level"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tingkatan</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Penegak">Penegak</SelectItem>
                          <SelectItem value="Bantara">Bantara</SelectItem>
                          <SelectItem value="Laksana">Laksana</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="email@contoh.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Daftar
              </Button>
            </CardContent>
            <CardFooter className="text-center text-sm">
              Sudah punya akun?{' '}
              <Link href="/login" className="ml-1 underline">
                Masuk di sini
              </Link>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
