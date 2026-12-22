/* EcoReward Configuration
   Hybrid Demo/Production Mode Setup
   ===================================
   Set isProduction to true when ready for full production deployment.
   Keep false for demo mode with localStorage.
*/

const CONFIG = {
  // DEPLOYMENT MODE
  // false = Demo mode (localStorage, client-side calculations)
  // true = Production mode (Supabase database, server-side validation)
  isProduction: false,

  // SUPABASE CONFIGURATION
  supabase: {
    url: "https://tiknujhizfnmvywvhcsd.supabase.co",
    key: "sb_publishable_-5epX9OWdgjTHwiLXmqklw_aMMLVM5G"
  },

  // FEATURE FLAGS
  features: {
    // Data storage
    localStorage: true,              // Use localStorage for demo data
    realtimeDatabase: false,         // Enable Supabase Realtime (requires setup)
    syncAcrossDevices: false,        // Sync data between devices

    // Hardware integration
    esp32Integration: false,         // Connect to ESP32 hardware sensors
    automaticWeighing: false,        // Automatic weight detection

    // Payments & rewards
    paymentGateway: false,            // Payment processing (Stripe, etc.)
    realGiftRedemption: false,        // Actual gift redemption system

    // Security
    serverSideValidation: false,     // Server-side form validation
    rateLimiting: false,              // API rate limiting
    moderation: false                  // Content moderation system
  },

  // DEMO LIMITATIONS (only shown when isProduction is false)
  demoWarnings: {
    show: true,                      // Show demo warning banners
    localStorageOnly: true,           // Warn that data is local only
    noRealPayments: true,             // Warn no real payments
    esp32NotConnected: true           // Warn hardware not connected
  },

  // SITE CONFIGURATION
  site: {
    name: "EcoReward",
    tagline: "From Waste to Worth",
    version: "1.0.0",
    environment: "demo"               // auto-set based on isProduction
  }
};

// Auto-set environment based on production flag
CONFIG.site.environment = CONFIG.isProduction ? "production" : "demo";

// Make CONFIG available globally
window.EcoConfig = CONFIG;

// Log configuration in development
if (!CONFIG.isProduction && window.console) {
  console.log("EcoReward running in DEMO mode");
  console.log("Features:", CONFIG.features);
  console.log("To enable production mode, set isProduction: true in config.js");
}
