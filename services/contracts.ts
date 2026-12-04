import type { WorkspaceData, Session, TenantSettings, IntegrationSettings } from '@/types';
export interface WorkspaceService {
 saveData(session: Session, data: WorkspaceData): Promise<void>;
 load(session: Session): Promise<WorkspaceData>;
 saveSettings(session: Session, settings: TenantSettings): Promise<void>;
 saveIntegration(session: Session, settings: IntegrationSettings): Promise<void>;
}
