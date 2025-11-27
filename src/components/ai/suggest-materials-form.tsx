'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Lightbulb, Loader2 } from 'lucide-react';
import { handleSuggestions } from '@/app/actions';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { currentUser } from '@/lib/mock-data';
import { Textarea } from '../ui/textarea';

const formSchema = z.object({
  tkkInProgress: z.string().min(3, 'Nama TKK minimal 3 karakter.'),
  memberProfile: z.string().min(10, 'Profil minimal 10 karakter.'),
});

type SuggestionResponse = {
  suggestedMaterials: string[];
  reasoning: string;
}

export function SuggestMaterialsForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<SuggestionResponse | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      tkkInProgress: '',
      memberProfile: `Anggota tingkat ${currentUser.level} ${currentUser.ambalan} dengan minat pada petualangan alam dan fotografi.`,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setSuggestion(null);
    const result = await handleSuggestions(values);
    setIsLoading(false);

    if (result.success && result.data) {
      setSuggestion(result.data);
    } else {
      toast({
        variant: 'destructive',
        title: 'Gagal mendapatkan saran',
        description: result.error || 'Terjadi kesalahan pada server.',
      });
    }
  }

  return (
    <div className="space-y-4">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="tkkInProgress"
            render={({ field }) => (
              <FormItem>
                <FormLabel>TKK yang sedang dikerjakan</FormLabel>
                <FormControl>
                  <Input placeholder="Contoh: TKK Fotografi" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="memberProfile"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Profil & Minat</FormLabel>
                <FormControl>
                  <Textarea className="resize-none" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={isLoading}>
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Lightbulb className="mr-2 h-4 w-4" />
            )}
            Beri Saran
          </Button>
        </form>
      </Form>

      {isLoading && (
        <div className="flex items-center justify-center rounded-lg border p-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      {suggestion && (
        <Card className="bg-muted/50">
          <CardHeader>
            <CardTitle>Saran Materi Belajar</CardTitle>
            <CardDescription>{suggestion.reasoning}</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-2 pl-5">
              {suggestion.suggestedMaterials.map((material, index) => (
                <li key={index}>{material}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
