export type User = {
  id: string;
  name: string;
  email: string;
  avatar: string;
  level: 'Penegak' | 'Bantara' | 'Laksana';
  ambalan: 'Sultan Adam' | 'Dewi Sartika';
  stats: {
    points: number;
    badges: number;
    attendance: number;
  };
  skuProgress: number;
};

export type Badge = {
  id: string;
  name: string;
  icon: any; // Lucide icon
};

export type Activity = {
  id: string;
  type: 'announcement' | 'achievement' | 'post';
  user: {
    name: string;
    avatar: string;
  };
  content: string;
  timestamp: string;
};

export type LeaderboardEntry = {
  rank: number;
  user: {
    name: string;
    avatar: string;
  };
  points: number;
  level: 'Penegak' | 'Bantara' | 'Laksana';
};

export type LibraryMaterial = {
  id: string;
  title: string;
  category: string;
  format: 'video' | 'pdf' | 'text';
  imageUrl: string;
  imageHint: string;
};

export type AttendanceRecord = {
  id: string;
  event: string;
  date: string;
  status: 'Hadir' | 'Izin' | 'Sakit';
};

export const currentUser: User = {
  id: 'user-1',
  name: 'Budi Santoso',
  email: 'budi.santoso@example.com',
  avatar: '1',
  level: 'Bantara',
  ambalan: 'Sultan Adam',
  stats: {
    points: 1250,
    badges: 8,
    attendance: 92,
  },
  skuProgress: 75,
};

export const activities: Activity[] = [
  {
    id: 'act-1',
    type: 'announcement',
    user: { name: 'Dewan Ambalan', avatar: '10' },
    content: 'Latihan rutin Pramuka akan diadakan hari Sabtu pukul 14:00. Jangan lupa membawa tongkat dan tali!',
    timestamp: '2 jam lalu',
  },
  {
    id: 'act-2',
    type: 'achievement',
    user: { name: 'Siti Aminah', avatar: '2' },
    content: 'Baru saja mendapat Lencana P3K Dasar! 🎉',
    timestamp: '5 jam lalu',
  },
  {
    id: 'act-3',
    type: 'post',
    user: { name: 'Andi Wijaya', avatar: '3' },
    content: 'Serunya kegiatan Persami kemarin! Ini beberapa foto yang berhasil kuambil.',
    timestamp: '1 hari lalu',
  },
];

export const nextEvent = {
  name: 'Perkemahan Sabtu Minggu (PERSAMI)',
  date: new Date(new Date().getTime() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
};

export const leaderboard: LeaderboardEntry[] = [
    { rank: 1, user: { name: 'Budi Santoso', avatar: '1' }, points: 1250, level: 'Bantara' },
    { rank: 2, user: { name: 'Siti Aminah', avatar: '2' }, points: 1180, level: 'Bantara' },
    { rank: 3, user: { name: 'Andi Wijaya', avatar: '3' }, points: 1120, level: 'Laksana' },
    { rank: 4, user: { name: 'Dewi Lestari', avatar: '4' }, points: 1050, level: 'Penegak' },
    { rank: 5, user: { name: 'Eko Prasetyo', avatar: '5' }, points: 980, level: 'Bantara' },
];

export const libraryMaterials: LibraryMaterial[] = [
    { id: 'mat-1', title: 'Dasar-Dasar Tali Temali', category: 'Teknik Pramuka', format: 'video', imageUrl: 'https://picsum.photos/seed/lib1/600/400', imageHint: 'knots rope' },
    { id: 'mat-2', title: 'Panduan P3K untuk Pramuka', category: 'Kesehatan', format: 'pdf', imageUrl: 'https://picsum.photos/seed/lib2/600/400', imageHint: 'first aid' },
    { id: 'mat-3', title: 'Sejarah Gerakan Pramuka Dunia', category: 'Sejarah', format: 'text', imageUrl: 'https://picsum.photos/seed/lib3/600/400', imageHint: 'scout history' },
    { id: 'mat-4', title: 'Mengenal Sandi Morse & Semaphore', category: 'Teknik Pramuka', format: 'video', imageUrl: 'https://picsum.photos/seed/lib4/600/400', imageHint: 'signal flags' },
    { id: 'mat-5', title: 'Cara Mendirikan Tenda', category: 'Petualangan', format: 'video', imageUrl: 'https://picsum.photos/seed/lib5/600/400', imageHint: 'tent camping' },
    { id: 'mat-6', title: 'Api Unggun & Manfaatnya', category: 'Petualangan', format: 'text', imageUrl: 'https://picsum.photos/seed/lib6/600/400', imageHint: 'campfire night' },
];

export const attendanceHistory: AttendanceRecord[] = [
    { id: 'att-1', event: 'Latihan Rutin', date: '2024-07-20', status: 'Hadir' },
    { id: 'att-2', event: 'Latihan Rutin', date: '2024-07-13', status: 'Hadir' },
    { id: 'att-3', event: 'PERSAMI', date: '2024-07-06', status: 'Hadir' },
    { id: 'att-4', event: 'Latihan Rutin', date: '2024-06-29', status: 'Izin' },
    { id: 'att-5', event: 'Bakti Sosial', date: '2024-06-22', status: 'Hadir' },
];

export const quizTopics = [
    { value: 'dasa-dharma', label: 'Dasa Dharma' },
    { value: 'sejarah-pramuka', label: 'Sejarah Pramuka' },
    { value: 'tali-temali', label: 'Tali Temali' },
    { value: 'sandi', label: 'Sandi Pramuka' },
    { value: 'p3k', label: 'P3K' },
];
