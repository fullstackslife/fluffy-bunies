/**
 * Fluffy Bunnies Plus tier config.
 *
 * PAYMENT_LINK is the only place the checkout URL goes.
 * Keep it as "PAYMENT_LINK" until Claude or Muse wires the real link.
 * While it is the placeholder, the Plus section stays hidden on the site.
 *
 * When the real link is ready:
 * 1. Replace PAYMENT_LINK with the full https checkout URL.
 * 2. Set the payment link's success return URL to https://fluffybunnies.site/?plus=unlocked
 * 3. Check the price shown on the checkout page before launch.
 */
window.FLUFFY_TIER = {
  PAYMENT_LINK: "PAYMENT_LINK",
  PLUS_STORY_IDS: ["story-01", "story-02", "story-03", "story-04", "story-05"]
};
