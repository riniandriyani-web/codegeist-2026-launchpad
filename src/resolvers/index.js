import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';

const resolver = new Resolver();

// Cache Baseline Vault di backend Forge
let baselineVault = [];

// Mengambil komentar tiket Jira secara live
resolver.define('getIssueComments', async (req) => {
  try {
    const issueKey = req.context?.extension?.issue?.key;
    if (!issueKey) return [];
    const res = await api.asApp().requestJira(route`/rest/api/3/issue/${issueKey}/comment`);
    const data = await res.json();
    return data.comments || [];
  } catch (err) {
    console.error('Error fetching Jira comments:', err);
    return [];
  }
});

// Menyimpan dan mengambil SOW Baseline
resolver.define('getBaselineVault', async () => {
  return baselineVault;
});

resolver.define('saveBaselineVault', async ({ payload }) => {
  baselineVault = payload || [];
  return { success: true };
});

export const handler = resolver.getDefinitions();
