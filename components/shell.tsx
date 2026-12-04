"use client";
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { ArrowUpRight, CalendarDays, CircleHelp, Command, Database, Inbox, LayoutDashboard, LogOut, Menu, Palette, Plug, X } from 'lucide-react';
import { useWorkspace } from './workspace-provider';
import { cn } from '@/lib/utils';
export const navigation = [
 { href: '/dashboard', title: 'Dashboard', icon: LayoutDashboard },
 { href: '/inbox', title: 'Inbox & Live Test', icon: Inbox },
 { href: '/knowledge-base', title: 'Knowledge Base', icon: Database },
 { href: '/appointments', title: 'Appointments & Follow-up', icon: CalendarDays },
 { href: '/integrations', title: 'Integrations (Webhook)', icon: Plug },
 { href: '/settings', title: 'White-Label Settings', icon: Palette },
];
export function Shell({ children }: { children: ReactNode }) {
 const { session, data, ready, logout } = useWorkspace(); const path = usePathname(); const router = useRouter(); const [open, setOpen] = useState(false); const [error, setError] = useState('');
 useEffect(() => { if (ready && !session) router.replace('/login'); }, [ready, session, router]);
 useEffect(() => setOpen(false), [path]);
 useEffect(() => { const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); }; window.addEventListener('keydown', close); return () => window.removeEventListener('keydown', close); }, []);
 if (!ready || !session || !data) return <div className="grid min-h-screen place-content-center text-sm text-muted" role="status">Opening workspace…</div>;
 return <div><a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-panel focus:p-4">Skip to content</a>
 {open && <button aria-label="Close navigation" onClick={() => setOpen(false)} className="fixed inset-0 z-30 bg-black/70 lg:hidden" />}
 <aside className={cn('fixed inset-y-0 left-0 z-40 flex w-[240px] flex-col border-r border-line bg-canvas transition-transform lg:translate-x-0', open ? 'translate-x-0' : '-translate-x-full')}>
 <Link href="/dashboard" className="flex h-[72px] items-center gap-3 border-b border-line px-6">{data.settings.logoUrl ? <img src={data.settings.logoUrl} alt="" className="h-7 w-7 rounded object-contain" referrerPolicy="no-referrer"/> : <Command size={25} className="text-accent" />}<span className="truncate text-xl font-semibold tracking-tight">{data.settings.appName}</span><span className="ml-auto text-[10px] text-muted">WORKSPACE</span></Link>
 <div className="px-5 py-6"><div className="flex items-center gap-3 rounded-md border border-line bg-panel p-3"><div className="grid h-8 w-8 shrink-0 place-content-center rounded border border-line text-xs">{data.settings.name.slice(0, 2).toUpperCase()}</div><div className="min-w-0"><p className="truncate text-xs font-medium">{data.settings.name}</p><p className="mt-1 text-[10px] text-muted">{session.mode === 'demo' ? 'Demo workspace' : 'Owner workspace'}</p></div></div></div>
 <p className="eyebrow px-6 pb-3">Workspace</p>
 <nav aria-label="Main navigation" className="space-y-1 px-3">{navigation.map(({ href, title, icon: Icon }) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined} className={cn('flex min-h-11 items-center gap-3 rounded-md px-3 py-3 text-[12px] leading-5 text-muted hover:bg-panel hover:text-white', path === href && 'bg-panel text-white')}><Icon size={17} className={path === href ? 'text-accent' : ''} /><span>{title}</span>{path === href && <span className="ml-auto h-1 w-1 rounded-full bg-accent" />}</Link>)}</nav>
 <div className="mt-auto p-5"><div className="rounded-md border border-line p-4"><CircleHelp size={17} className="mb-3 text-muted"/><p className="text-xs font-medium">Setup & documentation</p><p className="mt-2 text-xs leading-5 text-muted">Connect your channels and configure your AI engine.</p><Link href="/inbox" className="mt-3 inline-flex items-center gap-2 text-xs text-accent">Open live test <ArrowUpRight size={13}/></Link></div></div>
 <div className="border-t border-line p-5"><p className="truncate text-xs">{session.email}</p><button className="mt-3 flex items-center gap-2 text-xs text-muted hover:text-white" onClick={async () => { try { await logout(); router.replace('/login'); } catch { setError('Could not sign out. Please try again.'); } }}><LogOut size={14}/>Sign out</button>{error && <p role="alert" className="mt-2 text-xs">{error}</p>}</div>
 </aside>
 <div className="lg:ml-[240px]"><header className="sticky top-0 z-20 flex h-[72px] items-center justify-between gap-3 border-b border-line bg-canvas px-5 lg:px-10"><div className="flex min-w-0 items-center gap-3"><button aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} className="lg:hidden" onClick={() => setOpen(!open)}>{open ? <X size={20}/> : <Menu size={20}/>}</button><span className="truncate text-xs text-muted">Workspace <span className="mx-3 text-[#52525B]">/</span><span className="text-white">{navigation.find(x => x.href === path)?.title}</span></span></div><div className="flex shrink-0 items-center gap-3"><span className="hidden text-[11px] text-muted sm:block">{session.mode === 'demo' ? 'Saved in this browser' : 'Firebase connected'}</span><span className="badge"><span className="h-1.5 w-1.5 rounded-full bg-accent"/>{session.mode === 'demo' ? 'Demo mode' : 'Firebase mode'}</span></div></header>
 <main id="main" className="mx-auto max-w-[1600px] px-5 py-9 lg:px-10 lg:py-10">{children}<footer className="mt-12 flex justify-between border-t border-line pt-5 text-[10px] text-muted"><span>{data.settings.appName} / Customer operations</span><span>Relay · v0.5.0</span></footer></main></div></div>;
}
