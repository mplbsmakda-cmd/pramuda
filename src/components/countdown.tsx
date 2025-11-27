'use client';
import { useState, useEffect } from 'react';

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

const calculateTimeLeft = (targetDate: Date): TimeLeft | null => {
  const difference = +targetDate - +new Date();
  if (difference <= 0) {
    return null;
  }

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / 1000 / 60) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
};

export function Countdown({ targetDate }: { targetDate: Date }) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  
  useEffect(() => {
    // Set initial value on client-side only to avoid hydration mismatch
    setTimeLeft(calculateTimeLeft(targetDate));

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetDate));
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);


  if (timeLeft === null) {
    return <div className="text-2xl font-bold text-primary">Kegiatan sedang berlangsung!</div>;
  }
  
  const timeUnits = [
    { value: timeLeft.days, label: 'Hari' },
    { value: timeLeft.hours, label: 'Jam' },
    { value: timeLeft.minutes, label: 'Menit' },
    { value: timeLeft.seconds, label: 'Detik' },
  ];

  return (
    <div className="grid grid-cols-4 gap-4 text-center">
      {timeUnits.map((unit, index) => (
        <div key={index} className="flex flex-col items-center justify-center rounded-lg bg-muted p-4">
          <span className="text-4xl font-bold tracking-tighter text-primary">
            {unit.value.toString().padStart(2, '0')}
          </span>
          <span className="text-sm text-muted-foreground">{unit.label}</span>
        </div>
      ))}
    </div>
  );
}
