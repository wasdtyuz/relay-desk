import assert from 'node:assert/strict';
import test from 'node:test';
import { createDemoService, DEMO_DATA_KEY, DEMO_SESSION_KEY, readDemoData, startDemo, type StoragePort } from '../services/demo';
function memory(): StoragePort { const values = new Map<string,string>(); return { getItem: k => values.get(k) ?? null, setItem: (k,v) => { values.set(k,v); }, removeItem: k => { values.delete(k); } }; }
test('demo login persists and restores edits through a new service instance', async () => {
 const storage = memory(), session = startDemo(storage); assert.equal(storage.getItem(DEMO_SESSION_KEY), 'active');
 const service = createDemoService(storage); const data = await service.load(session);
 await service.saveSettings(session, { ...data.settings, appName: 'Custom Brand', accentColor: '#22CC88' });
 await service.saveIntegration(session, { webhookUrl: 'https://example.com/hook', enabled: false });
 const restored = await createDemoService(storage).load(startDemo(storage));
 assert.equal(restored.settings.appName, 'Custom Brand'); assert.equal(restored.integration.webhookUrl, 'https://example.com/hook');
 storage.removeItem(DEMO_SESSION_KEY); assert.equal(readDemoData(storage).settings.appName, 'Custom Brand');
});
test('invalid storage recovers and reset restores defaults', () => {
 const storage = memory(); storage.setItem(DEMO_DATA_KEY, '{broken'); assert.equal(readDemoData(storage).settings.appName, 'Relay');
 storage.setItem(DEMO_DATA_KEY, JSON.stringify({settings:{id:'foreign'}})); assert.equal(readDemoData(storage).settings.id, 'demo-studio');
 storage.removeItem(DEMO_DATA_KEY); assert.equal(readDemoData(storage).conversations.length, 3);
});
test('demo repository rejects Firebase identities', async () => {
 const service = createDemoService(memory()); await assert.rejects(service.load({userId:'u', tenantId:'u', email:'x@example.com', mode:'firebase'}), /Invalid demo/);
});
