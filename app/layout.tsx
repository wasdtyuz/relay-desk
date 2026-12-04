import type { Metadata } from 'next';
import './globals.css';
import { WorkspaceProvider } from '@/components/workspace-provider';
export const metadata: Metadata = { title: 'Relay — Customer workspace', description: 'White-label customer support and appointments. Step 1 foundation.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><WorkspaceProvider>{children}</WorkspaceProvider></body></html>; }
