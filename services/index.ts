import type { Session } from '@/types';
import { createDemoService } from './demo';
import { firebaseWorkspace } from './firebase-workspace';
export function workspaceService(session: Session) { return session.mode === 'demo' ? createDemoService(window.localStorage) : firebaseWorkspace; }
