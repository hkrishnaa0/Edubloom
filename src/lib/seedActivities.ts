import domains from '@/data/activityDomains.json';
import bands from '@/data/activityBands.json';
import activities from '@/data/activities.json';
import {
  getActivityDomains,
  getActivityBands,
  getActivities,
  upsertActivityDomain,
  upsertActivityBand,
  upsertActivity,
} from '@/lib/firestoreService';

/**
 * Seed activity-first master data into Firestore if collections are empty.
 * Returns counts of items created (0 if pre-existing).
 */
export async function seedActivityData(institutionId?: string): Promise<{
  domainsCreated: number;
  bandsCreated: number;
  activitiesCreated: number;
}> {
  let domainsCreated = 0;
  let bandsCreated = 0;
  let activitiesCreated = 0;

  const existingDomains = await getActivityDomains(institutionId);
  if (!existingDomains || existingDomains.length === 0) {
    for (const d of domains as any[]) {
      await upsertActivityDomain(null, {
        id: d.id,
        nameKey: d.nameKey,
        order: d.order,
        institutionId,
      } as any);
      domainsCreated++;
    }
  }

  const existingBands = await getActivityBands(institutionId);
  if (!existingBands || existingBands.length === 0) {
    for (const b of bands as any[]) {
      await upsertActivityBand(null, {
        id: b.id,
        nameKey: b.nameKey,
        order: b.order,
        institutionId,
      } as any);
      bandsCreated++;
    }
  }

  const existingActivities = await getActivities(institutionId);
  if (!existingActivities || existingActivities.length === 0) {
    for (const a of activities as any[]) {
      await upsertActivity(null, {
        id: a.id,
        titleKey: a.titleKey,
        descKey: a.descKey,
        domainIds: a.domainIds,
        suggestedBandIds: a.suggestedBandIds,
        institutionId,
      } as any);
      activitiesCreated++;
    }
  }

  return { domainsCreated, bandsCreated, activitiesCreated };
}
