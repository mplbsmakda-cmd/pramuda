'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Bot, Loader2, Send } from 'lucide-react';
import { handleQuestion } from '@/app/actions';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';

const formSchema = z.object({
  question: z.string().min(10, 'Pertanyaan minimal 10 karakter.'),
});

export function AnswerQuestionForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      question: '',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setAnswer(null);
    const result = await handleQuestion(values);
    setIsLoading(false);

    if (result.success && result.data) {
      setAnswer(result.data.answer);
    } else {
      toast({
        variant: 'destructive',
        title: 'Gagal mendapatkan jawaban',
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
            name="question"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Textarea
                    placeholder="Contoh: Jelaskan isi dari Dasa Dharma Pramuka..."
                    className="resize-none"
                    rows={4}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={isLoading}>
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Send className="mr-2 h-4 w-4" />
            )}
            Tanyakan
          </Button>
        </form>
      </Form>

      {isLoading && (
        <div className="flex items-center justify-center rounded-lg border p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}

      {answer && (
        <Card className="bg-muted/50">
          <CardHeader className="flex-row gap-4 items-start">
            <Avatar className="w-10 h-10 border-2 border-primary">
                <AvatarFallback><Bot /></AvatarFallback>
            </Avatar>
            <div>
              <CardTitle>Jawaban dari Kakak Bima</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm">{answer}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
