import { createDemoData, normalizeData } from '@/lib/demo-data';
import type { WorkspaceData, Session } from '@/types';
import type { WorkspaceService } from './contracts';
export const DEMO_DATA_KEY = 'relay.demo.data.v1';
export const DEMO_SESSION_KEY = 'relay.demo.session.v1';
export interface StoragePort { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }
export function readDemoData(storage: StoragePort): WorkspaceData {
 const raw = storage.getItem(DEMO_DATA_KEY);
 if (raw) { try {
  const data = JSON.parse(raw) as WorkspaceData;
  const seed = createDemoData();
  // Local data is untrusted. Restore the fixture when schema/version or fields are invalid.
  if (data.settings?.id === seed.settings.id && typeof data.settings.appName === 'string' && typeof data.settings.name === 'string' && /^#[0-9a-f]{6}$/i.test(data.settings.accentColor) && typeof data.settings.welcomeMessage === 'string' && typeof data.settings.supportEmail === 'string' && typeof data.settings.timezone === 'string' && typeof data.integration?.webhookUrl === 'string' && typeof data.integration.enabled === 'boolean' && ['knowledge','conversations','messages','appointments','followUpRules'].every(k => Array.isArray(data[k as keyof WorkspaceData]))) {
   // Demo operational records stay in this browser; never use them as authenticated server data.
   return normalizeData(data);
  }
 } catch { /* Recover invalid JSON by reseeding. */ } }
 const data = createDemoData(); storage.setItem(DEMO_DATA_KEY, JSON.stringify(data)); return data;
}
export function createDemoService(storage: StoragePort): WorkspaceService {
 const assertDemo = (session: Session) => { if (session.mode !== 'demo' || session.tenantId !== 'demo-studio') throw new Error('Invalid demo session.'); };
 return {
  async saveData(session, data) { assertDemo(session); storage.setItem(DEMO_DATA_KEY, JSON.stringify(data)); },
  async load(session) { assertDemo(session); return readDemoData(storage); },
  async saveSettings(session, settings) { assertDemo(session); const data = readDemoData(storage); storage.setItem(DEMO_DATA_KEY, JSON.stringify({ ...data, settings: { ...settings, id: session.tenantId } })); },
  async saveIntegration(session, integration) { assertDemo(session); const data = readDemoData(storage); storage.setItem(DEMO_DATA_KEY, JSON.stringify({ ...data, integration })); }
 };
}
export function startDemo(storage: StoragePort): Session {
 const session: Session = { userId: 'demo-user', email: 'demo@example.com', tenantId: 'demo-studio', mode: 'demo' };
 readDemoData(storage); storage.setItem(DEMO_SESSION_KEY, 'active'); return session;
}
