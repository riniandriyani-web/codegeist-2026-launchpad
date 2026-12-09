import Resolver from '@forge/resolver';
import api, { route, storage } from '@forge/api';

const resolver = new Resolver();

// Mengambil komentar tiket Jira secara live
resolver.define('getIssueComments', async (req) => {
  const issueKey = req.context.extension.issue.key;
  const res = await api.asApp().requestJira(route`/rest/api/3/issue/${issueKey}/comment`);
  const data = await res.json();
  return data.comments || [];
});

// Menyimpan dan mengambil SOW Baseline di Forge Storage
resolver.define('getBaselineVault', async () => {
  return (await storage.get('scopeguard_baseline')) || [];
});

resolver.define('saveBaselineVault', async ({ payload }) => {
  await storage.set('scopeguard_baseline', payload);
  return { success: true };
});

export const handler = resolver.getDefinitions();
