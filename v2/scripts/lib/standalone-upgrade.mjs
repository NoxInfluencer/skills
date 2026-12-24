export const upgradeTrigger = 'For requests to update or upgrade this standalone Skill, verify both the NoxInfluencer product and Manager.';

/** Plugin and marketplace clients manage updates through their own installation channels. */
export function withoutStandaloneUpgrade(entry) {
  const text = entry.toString('utf8')
    .replace(' ' + upgradeTrigger, '')
    .replace(/^## Standalone Skill upgrades\r?\n[\s\S]*?(?=^## )/m, '');
  if (text.includes('UPGRADE.md')) throw new Error('Standalone upgrade guide leaked into a managed package');
  return Buffer.from(text);
}
