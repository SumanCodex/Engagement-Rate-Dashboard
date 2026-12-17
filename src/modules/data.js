// MOCK DATA. Replace with real application state (API, storage, etc.).
const post = (id, name, likes, comments, shares, reach, engagementRate) =>
  ({ id, name, likes, comments, shares, reach, engagementRate });

export const samplePosts = [
  post(1, 'Product launch teaser', 1840, 212, 164, 24600, 9.01),
  post(2, 'Behind the scenes reel', 2310, 298, 341, 31200, 9.45),
  post(3, 'Customer story carousel', 960, 87, 73, 15800, 7.09),
  post(4, 'Weekend giveaway', 3120, 640, 410, 52400, 7.96),
  post(5, 'Feature tip thread', 540, 46, 38, 11900, 5.24),
];
