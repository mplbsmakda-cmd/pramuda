'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Puzzle, Sparkles } from 'lucide-react';
import { handleQuiz } from '@/app/actions';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { quizTopics } from '@/lib/mock-data';
import { InteractiveQuizOutput } from '@/ai/flows/ai-interactive-quizzes';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Label } from '../ui/label';
import { cn } from '@/lib/utils';
import { Progress } from '../ui/progress';

const formSchema = z.object({
  topic: z.string().min(1, 'Silakan pilih topik kuis.'),
});

type Quiz = InteractiveQuizOutput['quiz'];
type AnswerState = { [key: number]: { selected: number; isCorrect: boolean } };

export function InteractiveQuiz() {
  const [isLoading, setIsLoading] = useState(false);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerState>({});
  const [quizFinished, setQuizFinished] = useState(false);

  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setQuiz(null);
    setAnswers({});
    setCurrentQuestionIndex(0);
    setQuizFinished(false);

    const result = await handleQuiz({ topic: values.topic, numQuestions: 5 });
    setIsLoading(false);

    if (result.success && result.data) {
      setQuiz(result.data.quiz);
    } else {
      toast({
        variant: 'destructive',
        title: 'Gagal membuat kuis',
        description: result.error || 'Terjadi kesalahan pada server.',
      });
    }
  }

  const handleAnswerSelect = (questionIndex: number, optionIndex: number) => {
    if (!quiz) return;
    const isCorrect = quiz[questionIndex].correctAnswerIndex === optionIndex;
    setAnswers((prev) => ({ ...prev, [questionIndex]: { selected: optionIndex, isCorrect } }));
  };

  const handleNextQuestion = () => {
    if (quiz && currentQuestionIndex < quiz.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setQuizFinished(true);
    }
  };
  
  const handleRestart = () => {
    setQuiz(null);
    setAnswers({});
    setCurrentQuestionIndex(0);
    setQuizFinished(false);
    form.reset();
  }

  const score = Object.values(answers).filter(a => a.isCorrect).length;
  const progress = quiz ? ((currentQuestionIndex + 1) / quiz.length) * 100 : 0;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border p-8 space-y-2">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className='text-sm text-muted-foreground'>Kakak Bima sedang menyiapkan kuis...</p>
      </div>
    );
  }
  
  if (quizFinished && quiz) {
    return (
        <Card className="text-center">
            <CardHeader>
                <CardTitle className="text-2xl">Kuis Selesai!</CardTitle>
                <CardDescription>Berikut adalah hasil skormu.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex justify-center items-center">
                    <div className="relative w-32 h-32">
                        <svg className="w-full h-full" viewBox="0 0 36 36">
                            <path className="text-muted" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3"></path>
                            <path className="text-primary" strokeDasharray={`${(score / quiz.length) * 100}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"></path>
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-3xl font-bold">{score * 20}</span>
                            <span className="text-sm text-muted-foreground">Poin</span>
                        </div>
                    </div>
                </div>
                <p>Kamu menjawab <span className="font-bold text-primary">{score}</span> dari <span className="font-bold">{quiz.length}</span> pertanyaan dengan benar.</p>
            </CardContent>
            <CardFooter className='flex justify-center'>
                <Button onClick={handleRestart}>Coba Kuis Lain</Button>
            </CardFooter>
        </Card>
    )
  }

  if (quiz) {
    const currentQuestion = quiz[currentQuestionIndex];
    const isAnswered = answers[currentQuestionIndex] !== undefined;

    return (
        <Card>
            <CardHeader>
                <Progress value={progress} className="mb-4 h-2" />
                <CardTitle>Pertanyaan {currentQuestionIndex + 1}/{quiz.length}</CardTitle>
                <CardDescription className="text-base text-foreground pt-2 min-h-[4em]">
                    {currentQuestion.question}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <RadioGroup
                    onValueChange={(value) => handleAnswerSelect(currentQuestionIndex, parseInt(value))}
                    disabled={isAnswered}
                    className="space-y-3"
                >
                    {currentQuestion.options.map((option, index) => {
                        const isSelected = answers[currentQuestionIndex]?.selected === index;
                        const isCorrect = currentQuestion.correctAnswerIndex === index;
                        
                        return (
                            <Label key={index} className={cn(
                                "flex items-center space-x-3 rounded-md border p-4 transition-colors",
                                isAnswered && isCorrect ? "border-green-500 bg-green-500/10" : "",
                                isAnswered && isSelected && !isCorrect ? "border-red-500 bg-red-500/10" : "",
                                !isAnswered ? "cursor-pointer hover:bg-muted/50" : "cursor-not-allowed"
                            )}>
                                <RadioGroupItem value={index.toString()} id={`q${currentQuestionIndex}-o${index}`}/>
                                <span className="flex-1">{option}</span>
                            </Label>
                        )
                    })}
                </RadioGroup>
            </CardContent>
            <CardFooter className="flex justify-end">
                <Button onClick={handleNextQuestion} disabled={!isAnswered}>
                    {currentQuestionIndex === quiz.length - 1 ? 'Lihat Hasil' : 'Lanjut'}
                </Button>
            </CardFooter>
        </Card>
    )
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="topic"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Pilih Topik Kuis</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih topik..." />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {quizTopics.map((topic) => (
                    <SelectItem key={topic.value} value={topic.value}>
                      {topic.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isLoading}>
          <Puzzle className="mr-2 h-4 w-4" />
          Mulai Kuis
        </Button>
      </form>
    </Form>
  );
}
