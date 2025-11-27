'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bot,
  Book,
  LayoutDashboard,
  MessageSquare,
  QrCode,
  Trophy,
  User,
  PanelLeft,
  Calendar,
  Shield,
  ArrowLeft,
} from 'lucide-react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
} from '@/components/ui/sidebar';
import { Logo } from './logo';
import { UserNav } from './user-nav';
import { Button } from './ui/button';
import { useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useMemo } from 'react';

const memberNavItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/ai-assistant', icon: Bot, label: 'Kakak Bima (AI)' },
  { href: '/community', icon: MessageSquare, label: 'Dinding Ambalan' },
  { href: '/events', icon: Calendar, label: 'Kegiatan' },
  { href: '/attendance', icon: QrCode, label: 'Presensi' },
  { href: '/library', icon: Book, label: 'Pustaka' },
  { href: '/leaderboard', icon: Trophy, label: 'Papan Peringkat' },
  { href: '/profile', icon: User, label: 'Profil' },
];

const adminNavItems = [
  { href: '/admin', icon: Shield, label: 'Panel Admin' },
  { href: '/profile', icon: User, label: 'Profil' },
];


export default function MainNav({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { firestore, user } = useFirebase();

  const userDocRef = useMemoFirebase(() => {
    return user ? doc(firestore, 'users', user.uid) : null;
  }, [firestore, user]);
  const { data: userData } = useDoc(userDocRef);
  const isAdmin = useMemo(() => userData?.role === 'admin', [userData]);

  const navItems = isAdmin ? adminNavItems : memberNavItems;
  
  const mainPaths = useMemo(() => [...navItems.map(item => item.href)], [navItems]);

  const isSubPage = !mainPaths.some(p => pathname === p);

  const getPageTitle = () => {
    if (pathname.startsWith('/admin/users')) return 'Kelola Progres Pengguna';
    if (pathname.startsWith('/admin')) return 'Panel Admin';
    if (pathname.startsWith('/events/')) return 'Detail Kegiatan';
    const currentItem = navItems.find((item) => pathname.startsWith(item.href));
    return currentItem ? currentItem.label : 'PRAMUDA';
  };

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Logo />
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <Link href={item.href}>
                  <SidebarMenuButton
                    isActive={pathname.startsWith(item.href)}
                    tooltip={{ children: item.label, side:'right', align: 'center' }}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          {/* Footer content can go here */}
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 md:px-6">
          <SidebarTrigger className="md:hidden"/>
          {isSubPage && (
            <Button variant="ghost" size="icon" onClick={() => router.back()} className="h-8 w-8">
                <ArrowLeft className="h-5 w-5" />
                <span className="sr-only">Kembali</span>
            </Button>
          )}
          <h1 className="text-lg font-semibold md:text-xl">{getPageTitle()}</h1>
          <div className="ml-auto">
            <UserNav />
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
