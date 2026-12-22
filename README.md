# EcoReward — Prototype + Backend Foundation

This package keeps the 22-menu EcoReward prototype and adds a first database security migration for the existing Supabase tables plus EcoCommunity.

## What is included
- Responsive web prototype and 22 navigation menus.
- Email/password Supabase authentication UI.
- EcoCommunity demo UI (local browser data until its database integration is connected).
- `database/schema.sql`: idempotent SQL migration for RLS policies, indexes, and EcoCommunity tables.
- **Deployment-ready configuration** for GitHub Pages with hybrid demo/production mode.

## Quick Start

### Local Development
1. Open `index.html` in a browser, or
2. Run a local server: `python -m http.server 8000` then visit `http://localhost:8000`

### Deploy to GitHub Pages
See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed instructions.

Quick deploy:
1. Create a GitHub repository
2. Upload files (index.html, style.css, script.js, supabase.js, config.js)
3. Enable GitHub Pages in repository settings
4. Access at `https://yourusername.github.io/repository-name/`

## Configuration

Edit `config.js` to switch between demo and production modes:

```javascript
const CONFIG = {
  isProduction: false,  // Set to true for production
  features: {
    localStorage: true,
    realtimeDatabase: false,
    // ... other feature flags
  }
};
```

## Before Running in Production

1. Open the correct Supabase project: `https://supabase.com/dashboard/project/tiknujhizfnmvywvhcsd`.
2. Back up/export the current schema first.
3. Confirm the 10 existing tables and columns match the schema described in the project notes.
4. Paste `database/schema.sql` into Supabase SQL Editor and run it.
5. Inspect the result and test using separate normal-user accounts. Do not test admin features using a normal account.
6. Set `isProduction: true` in `config.js` when ready.

## Important limitations
- The SQL migration is prepared from the known table structure; it has not been executed against the live Supabase project from this package.
- Google OAuth must also be enabled in Supabase Auth and configured in Google Cloud with the correct redirect URL.
- EcoCommunity frontend still uses localStorage in this version; the migration creates the secure database foundation but does not by itself connect the chat UI to Supabase Realtime.
- Points, gift redemption, partner approval, marketplace moderation, device updates, and admin actions must be implemented with trusted server-side functions. Do not accept client-submitted points or verification status.
- ESP32 integration remains pending actual hardware.

## Security Notice

Never put a Supabase `sb_secret` or `service_role` key in browser code or firmware distributed to users. The publishable key is designed for client use only when RLS is correctly configured.

## Documentation

- [DEPLOYMENT.md](DEPLOYMENT.md) - Deployment guide and configuration
- [QUICK_START.md](QUICK_START.md) - 5-minute deployment guide
- [FEATURES_CHECKLIST.md](FEATURES_CHECKLIST.md) - Complete feature testing checklist
- [ECOCOMMUNITY_STATUS.md](ECOCOMMUNITY_STATUS.md) - EcoCommunity feature status
- [database/schema.sql](database/schema.sql) - Database migration for RLS and EcoCommunity tables
