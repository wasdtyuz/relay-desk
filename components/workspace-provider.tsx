"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { isFirebaseConfigured } from '@/lib/firebase';
import { firebaseAuth } from '@/services/firebase-auth';
import { DEMO_DATA_KEY, DEMO_SESSION_KEY, startDemo } from '@/services/demo';
import { api } from '@/services/firebase-workspace';
import { workspaceService } from '@/services';
import type { Session, WorkspaceData, TenantSettings, IntegrationSettings, Secrets } from '@/types';
interface Context {
 session: Session | null; data: WorkspaceData | null; ready: boolean; error: string;
 loginDemo(): Promise<void>; login(email: string, password: string): Promise<void>; logout(): Promise<void>;
 demoKey: string; saveSecrets(secrets: Secrets): Promise<void>; saveData(data: WorkspaceData): Promise<void>; refresh(): Promise<void>;
 saveSettings(settings: TenantSettings): Promise<void>; saveIntegration(settings: IntegrationSettings): Promise<void>; resetDemo(): Promise<void>;
}
const WorkspaceContext = createContext<Context | null>(null);
export function WorkspaceProvider({ children }: { children: ReactNode }) {
 const [session, setSession] = useState<Session | null>(null), [data, setData] = useState<WorkspaceData | null>(null);
 const [demoKey,setDemoKey]=useState('');
 const [ready, setReady] = useState(false), [error, setError] = useState('');
 async function activate(next: Session) { const loaded = await workspaceService(next).load(next); setData(loaded); setSession(next); setError(''); }
 useEffect(() => {
  let active = true; let unsubscribe: (() => void) | undefined;
  async function restore(next: Session | null) {
   try { const loaded = next ? await workspaceService(next).load(next) : null; if (active) { setSession(next); setData(loaded); } }
   catch { if (active) setError('Workspace could not be loaded. Check your connection and Firestore access rules, or use demo mode.'); }
   finally { if (active) setReady(true); }
  }
  try {
   if (localStorage.getItem(DEMO_SESSION_KEY) === 'active') void restore(startDemo(localStorage));
   else if (isFirebaseConfigured()) unsubscribe = firebaseAuth.observe(s => { if (!localStorage.getItem(DEMO_SESSION_KEY)) void restore(s); }, () => { setError('Could not restore your sign-in. Please try again.'); setReady(true); });
   else setReady(true);
  } catch { setError('Browser storage is unavailable. Enable local storage to use demo mode.'); setReady(true); }
  return () => { active = false; unsubscribe?.(); };
 }, []);
 useEffect(() => { document.documentElement.style.setProperty('--accent-color', data?.settings.accentColor ?? '#10B981'); }, [data?.settings.accentColor]);
 const value: Context = {
  session, data, ready, error, demoKey,
  async refresh(){if(session) setData(await workspaceService(session).load(session));},
  async saveData(next){if(!session)throw new Error('Sign in first.');await workspaceService(session).saveData(session,next);setData(next);},
  async saveSecrets(secrets){if(!session)throw new Error('Sign in first.');if(session.mode==='demo'){if(secrets.aiKey!==undefined)setDemoKey(secrets.aiKey);return;}await api('/api/secrets','PUT',secrets);setData(await workspaceService(session).load(session));},
  async loginDemo() { if (isFirebaseConfigured()) await firebaseAuth.logout(); const next = startDemo(localStorage); try { await activate(next); } catch (e) { localStorage.removeItem(DEMO_SESSION_KEY); throw e; } },
  async login(email, password) { localStorage.removeItem(DEMO_SESSION_KEY); await activate(await firebaseAuth.login(email, password)); },
  async logout() { if (isFirebaseConfigured()) await firebaseAuth.logout(); localStorage.removeItem(DEMO_SESSION_KEY); setSession(null); setData(null); setDemoKey(''); },
  async saveSettings(settings) { if (!session || !data) throw new Error('Sign in first.'); const next={...data,settings};await workspaceService(session).saveData(session,next);setData(next); },
  async saveIntegration(integration) { if (!session || !data) throw new Error('Sign in first.'); const next={...data,integration};await workspaceService(session).saveData(session,next);setData(next); },
  async resetDemo() { if (session?.mode !== 'demo') throw new Error('Demo mode is required.'); localStorage.removeItem(DEMO_DATA_KEY); setDemoKey(''); await activate(session); }
 };
 return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}
export function useWorkspace() { const ctx = useContext(WorkspaceContext); if (!ctx) throw new Error('WorkspaceProvider is missing.'); return ctx; }
