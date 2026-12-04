import type { ReactNode, ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
export function Button({ className, variant = 'default', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'default' | 'primary' }) { return <button className={cn('btn', variant === 'primary' && 'btn-primary', className)} {...props} />; }
export function Badge({ children, active = false }: { children: ReactNode; active?: boolean }) { return <span className={cn('badge', active && 'badge-active')}>{children}</span>; }
export function Heading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) { return <div className="mb-9 flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow mb-3">{eyebrow}</p><h1 className="text-3xl font-semibold tracking-tight">{title}</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{description}</p></div>{action}</div>; }
export function Empty({ text }: { text: string }) { return <div className="p-10 text-center text-sm text-muted">{text}</div>; }
