import { MediaTriggerRule, StreamAlert } from '../types';

/**
 * Matches an incoming alert/donation against configured MediaTriggerRules.
 * Priority:
 *   1. Exact amount match (specific eventType beats 'any')
 *   2. Minimum threshold match (highest amount wins; specific eventType breaks ties)
 */
export function matchMediaRule(
  alert: StreamAlert,
  rules: MediaTriggerRule[]
): MediaTriggerRule | null {
  if (!Array.isArray(rules) || rules.length === 0) return null;

  const amount = Number(alert.amount ?? 1);
  const eligible = rules.filter(
    (r) => r.enabled && (r.eventType === 'any' || r.eventType === alert.type)
  );

  // 1. Exact matches first
  const exactMatches = eligible.filter(
    (r) => r.matchMode === 'exact' && Number(r.amount) === amount
  );
  if (exactMatches.length > 0) {
    const specific = exactMatches.find((r) => r.eventType === alert.type);
    return specific || exactMatches[0];
  }

  // 2. Minimum threshold matches (highest threshold wins)
  const minMatches = eligible
    .filter((r) => r.matchMode === 'min' && amount >= Number(r.amount || 0))
    .sort((a, b) => {
      if (b.amount !== a.amount) return b.amount - a.amount;
      if (a.eventType === alert.type && b.eventType !== alert.type) return -1;
      if (b.eventType === alert.type && a.eventType !== alert.type) return 1;
      return 0;
    });

  return minMatches[0] || null;
}
