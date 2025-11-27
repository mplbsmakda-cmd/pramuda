'use client';

import * as React from 'react';
import { CheckCircle2, Circle, ChevronDown, ChevronUp } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { cn } from '@/lib/utils';

type SkuPoint = {
  id: number;
  title: string;
  achieved: boolean;
};

interface ProgressSKUProps {
  title: string;
  points: SkuPoint[];
}

export function ProgressSKU({ title, points }: ProgressSKUProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const achievedCount = points.filter((p) => p.achieved).length;
  const totalCount = points.length;
  const progressPercentage = totalCount > 0 ? (achievedCount / totalCount) * 100 : 100;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className="space-y-4">
            <div className="flex items-center gap-4">
                <Progress value={progressPercentage} className="h-3 flex-1" />
                <span className="font-semibold text-primary">
                {progressPercentage.toFixed(0)}%
                </span>
                 <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="sm" className="w-9 p-0">
                        {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        <span className="sr-only">Toggle</span>
                    </Button>
                </CollapsibleTrigger>
            </div>
           
            <CollapsibleContent>
                <Card className='bg-muted/50'>
                    <CardContent className='pt-6 space-y-3 max-h-60 overflow-y-auto'>
                        {points.map((point) => (
                            <div
                                key={point.id}
                                className="flex items-start gap-3 text-sm"
                            >
                                {point.achieved ? (
                                <CheckCircle2 className="h-5 w-5 shrink-0 text-green-500" />
                                ) : (
                                <Circle className="h-5 w-5 shrink-0 text-muted-foreground" />
                                )}
                                <span className={cn(point.achieved ? "text-foreground" : "text-muted-foreground")}>
                                   <span className="font-semibold">{point.id}.</span> {point.title}
                                </span>
                            </div>
                        ))}
                         {points.length === 0 && (
                            <p className="text-center text-muted-foreground">Poin untuk tingkatan ini belum dibuat oleh admin.</p>
                        )}
                    </CardContent>
                </Card>
            </CollapsibleContent>
        </div>
    </Collapsible>
  );
}
