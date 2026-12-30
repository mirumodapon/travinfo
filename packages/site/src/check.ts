import type { ResolvedTravelConfig } from '@travinfo/core';
import { loadSiteData } from '@travinfo/core/node';

export async function checkSite(root: string, config: ResolvedTravelConfig): Promise<string> {
  const data = await loadSiteData(root, config.base);
  const trips = data.booklets.filter((booklet) => booklet.type === 'trip').length;
  const plans = data.booklets.length - trips;
  const summary = `檢查通過：設定檔、${trips} 個旅程、${plans} 個規劃、${data.places.length} 個地點`;
  console.log(summary);
  return summary;
}
