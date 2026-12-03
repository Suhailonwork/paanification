/*
 * Paanification — site configuration (source of truth for ALL visitors)
 * ---------------------------------------------------------------------
 * The admin page (/admin.html) lets you edit these live and preview them.
 * To make a change PERMANENT for every customer, paste the updated values
 * here and redeploy (the admin page gives you a one-click "Copy config").
 */
window.PAANIFICATION_CONFIG = {
  // Brand / contact
  brand: "Paanification",
  domain: "https://paanification.com",
  phone: "+91 92118 86907",
  whatsapp: "919211886907",         // digits only, with country code
  email: "support@paanification.com",

  // Social — set these from the Admin page
  instagramProfile: "https://www.instagram.com/paanification/",
  facebookPageUrl: "",              // paste your Facebook page URL here (or via /admin.html)

  // Featured Instagram Reel/Post permalink shown on the homepage.
  // Example: https://www.instagram.com/reel/XXXXXXXXXXX/
  instagramReelUrl: "",

  // Optional: a specific Facebook post to feature (leave blank to show the Page feed)
  facebookPostUrl: "",

  // Shop links — paste your product listing URLs (leave blank to fall back to a store search)
  amazonUrl: "",
  flipkartUrl: ""
};
