// Same default pictures the server uses (server/src/models/Event.js).
// Shown when an event's image link is broken.
const CATEGORY_IMAGES = {
  Music: "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800",
  Tech: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",
  Sports: "https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?w=800",
  Arts: "https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=800",
  Business: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800",
  Other: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800",
};

export const categoryImage = (category) => CATEGORY_IMAGES[category] || CATEGORY_IMAGES.Other;

// Use as <img onError={fallbackToCategoryImage(category)} />: swaps a broken picture once
export const fallbackToCategoryImage = (category) => (e) => {
  e.currentTarget.onerror = null;
  e.currentTarget.src = categoryImage(category);
};
