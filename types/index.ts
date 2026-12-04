export type ISODateString = string;
export type Channel = 'web' | 'email' | 'whatsapp' | 'telegram';
export interface TenantSettings { id:string; name:string; appName:string; accentColor:string; supportEmail:string; timezone:string; welcomeMessage:string; updatedAt:ISODateString; logoUrl?:string; provider?:'gemini'|'openai'; model?:string; temperature?:number; persona?:string; availability?:Availability }
export interface Availability { days:number[]; start:string; end:string; duration:number; location:string }
export interface KnowledgeItem { id:string; tenantId:string; title:string; type:'text'|'url'|'file'; content:string; status:'draft'|'ready'; createdAt:ISODateString; updatedAt:ISODateString }
export interface Conversation { id:string; tenantId:string; customerName:string; customerEmail:string; subject:string; status:'open'|'resolved'; channel:Channel; updatedAt:ISODateString; autoReply?:boolean; address?:string; interested?:boolean; followUpAt?:string; optedIn?:boolean; lastInboundAt?:string }
export interface Message { id:string; tenantId:string; conversationId:string; role:'customer'|'assistant'|'agent'; content:string; createdAt:ISODateString; action?:'reply'|'followup'|'reminder'|'booking' }
export interface Appointment { id:string; tenantId:string; customerName:string; customerEmail:string; service:string; startsAt:ISODateString; durationMinutes:number; timezone:string; status:'confirmed'|'pending'|'cancelled'; channel?:Channel; conversationId?:string; reminderAt?:string }
export interface FollowUpRule { id:string; tenantId:string; name:string; trigger:'after_appointment'|'unanswered_conversation'|'before_appointment'; delayMinutes:number; channel:'email'|'all'; enabled:boolean; template:string }
export interface IntegrationSettings { webhookUrl:string; enabled:boolean; whatsappPhoneId?:string; whatsappFollowupTemplate?:string; whatsappReminderTemplate?:string; whatsappTemplateLanguage?:string; whatsappEnabled?:boolean; telegramEnabled?:boolean; aiConfigured?:boolean; whatsappConfigured?:boolean; telegramConfigured?:boolean }
export interface WorkspaceData { revision?:string; settings:TenantSettings; knowledge:KnowledgeItem[]; conversations:Conversation[]; messages:Message[]; appointments:Appointment[]; followUpRules:FollowUpRule[]; integration:IntegrationSettings }
export interface Session { userId:string; email:string; tenantId:string; mode:'demo'|'firebase' }
export interface Secrets { aiKey?:string; whatsappToken?:string; whatsappVerify?:string; whatsappAppSecret?:string; telegramToken?:string; telegramSecret?:string }
