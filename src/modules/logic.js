// INTEGRATION POINT: all calculations live here.

/** Return a post's engagement rate (%) or null if unknown. TODO: add your formula. */
export const calculateEngagementRate = (post) => post.engagementRate ?? null;

/** Placeholder summary. TODO: replace with your own aggregation. */
export function getStats(posts) {
  const sum = (key) => posts.reduce((total, p) => total + p[key], 0);
  const rates = posts.map(calculateEngagementRate).filter((r) => r !== null);
  return {
    count: posts.length,
    reach: sum('reach'),
    likes: sum('likes'),
    comments: sum('comments'),
    shares: sum('shares'),
    // Temporary: simple average of the known rates
    rate: rates.length ? rates.reduce((a, b) => a + b, 0) / rates.length : null,
    top: posts.filter((p) => calculateEngagementRate(p) !== null)
      .sort((a, b) => calculateEngagementRate(b) - calculateEngagementRate(a))[0],
  };
}
