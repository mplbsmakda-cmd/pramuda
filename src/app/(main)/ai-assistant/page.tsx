import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AnswerQuestionForm } from '@/components/ai/answer-question-form';
import { SuggestMaterialsForm } from '@/components/ai/suggest-materials-form';
import { InteractiveQuiz } from '@/components/ai/interactive-quiz';
import { Bot, Lightbulb, Puzzle } from 'lucide-react';

export default function AiAssistantPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Bot className="w-8 h-8 text-primary"/> Kakak Bima
        </h1>
        <p className="text-muted-foreground">
          Asisten AI cerdas untuk membantumu dalam kegiatan kepramukaan.
        </p>
      </div>

      <Tabs defaultValue="qa" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="qa">
            <Bot className="mr-2 h-4 w-4" />
            Tanya Jawab
          </TabsTrigger>
          <TabsTrigger value="suggest">
            <Lightbulb className="mr-2 h-4 w-4" />
            Saran Materi
          </TabsTrigger>
          <TabsTrigger value="quiz">
            <Puzzle className="mr-2 h-4 w-4" />
            Kuis Interaktif
          </TabsTrigger>
        </TabsList>
        <TabsContent value="qa">
          <Card>
            <CardHeader>
              <CardTitle>Tanya Apapun tentang Pramuka</CardTitle>
              <CardDescription>
                Punya pertanyaan tentang sandi, simpul, atau sejarah? Kakak Bima siap menjawab!
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AnswerQuestionForm />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="suggest">
          <Card>
            <CardHeader>
              <CardTitle>Saran Materi Belajar</CardTitle>
              <CardDescription>
                Dapatkan rekomendasi materi yang relevan untuk membantumu menyelesaikan TKK.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SuggestMaterialsForm />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="quiz">
          <Card>
            <CardHeader>
              <CardTitle>Kuis Interaktif</CardTitle>
              <CardDescription>
                Uji pemahamanmu tentang berbagai topik Pramuka dengan kuis singkat.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <InteractiveQuiz />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
