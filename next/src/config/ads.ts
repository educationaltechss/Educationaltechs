export const ADSENSE_CLIENT =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "ca-pub-3375297497848318";

export const AD_SLOTS = {
  inArticle: "9829927601", // Replace with your AdSense In-article ad unit slot ID
  sidebar: "4260003271",   // Replace with your AdSense Sidebar display slot ID
  endOfPost: "3149422264", // Replace with your AdSense End-of-post display slot ID
  category: "4239813824",  // Replace with your AdSense Category feed slot ID
} as const;