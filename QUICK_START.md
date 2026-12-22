# EcoReward - Quick Start Guide

## 🚀 Deploy in 5 Minutes (GitHub Pages)

### Step 1: Create GitHub Repository
1. Go to https://github.com/new
2. Repository name: `ecoreward-website` (or your choice)
3. Make it **Public** (required for free GitHub Pages)
4. Click "Create repository"

### Step 2: Upload Files
1. On your new repository page, click "uploading an existing file"
2. Drag and drop these files:
   - ✅ index.html
   - ✅ style.css
   - ✅ script.js
   - ✅ supabase.js
   - ✅ config.js
   - ✅ README.md
   - ✅ .gitignore
3. Click "Commit changes"

### Step 3: Enable GitHub Pages
1. Go to repository **Settings** → **Pages**
2. Under **Source**, select:
   - Deploy from a branch: `main` (or `master`)
   - Folder: `/ (root)`
3. Click **Save**

### Step 4: Access Your Site
- Wait 1-2 minutes for deployment
- Visit: `https://YOUR_USERNAME.github.io/ecoreward-website/`

---

## ⚙️ Configuration

Edit `config.js` to switch modes:

```javascript
const CONFIG = {
  isProduction: false,  // false = demo mode, true = production
  features: {
    localStorage: true,
    realtimeDatabase: false,
    // ... other settings
  }
};
```

---

## 📁 Files Overview

| File | Purpose |
|------|---------|
| `index.html` | Main HTML structure |
| `style.css` | Styling (minified) |
| `script.js` | Frontend logic |
| `supabase.js` | Authentication |
| `config.js` | Configuration (NEW) |
| `DEPLOYMENT.md` | Detailed deployment guide |
| `package.json` | Project metadata |
| `.github/workflows/deploy.yml` | Auto-deploy workflow |

---

## 🎯 Demo vs Production Mode

### Demo Mode (isProduction: false)
- ✅ LocalStorage for data
- ✅ Client-side calculations
- ✅ Perfect for testing
- ⚠️ Data not synced across devices
- ⚠️ Not for production use

### Production Mode (isProduction: true)
- ✅ Supabase database
- ✅ Server-side validation
- ✅ Real-time sync
- ⚠️ Requires database setup
- ⚠️ Requires RLS configuration

---

## 🔧 Local Development

Run locally before deploying:

```bash
# Using Python
python -m http.server 8000

# Using Node.js (if you have http-server installed)
npx http-server -p 8000

# Then visit: http://localhost:8000
```

---

## 📝 Pre-Deployment Checklist

- [ ] Test all 22 pages locally
- [ ] Verify navigation works
- [ ] Test form submissions
- [ ] Check mobile responsiveness
- [ ] Test authentication with Supabase
- [ ] Review config.js settings
- [ ] Update README.md if needed

---

## 🆘 Troubleshooting

**Site not loading?**
- Ensure repository is Public
- Check GitHub Pages is enabled
- Wait 2-3 minutes for deployment

**Supabase not connecting?**
- Verify project URL in config.js
- Check publishable key is valid
- Ensure Supabase project is active

**Styles not showing?**
- Clear browser cache
- Verify style.css is uploaded
- Check file path in index.html

---

## 📱 Install as Android App (PWA)

EcoReward is a Progressive Web App — installable on Android without an APK.

### From the live site (after GitHub Pages deploy)
1. Open the site in **Chrome** on Android
2. Chrome shows **"Install app"** banner (or tap ⋮ → "Install app" / "Add to Home screen")
3. Tap **Install** — EcoReward appears on the home screen like a native app

### Requirements
- HTTPS (GitHub Pages provides it automatically)
- Chrome/Edge/Android Browser on Android
- `manifest.json`, `sw.js`, and `icons/` must be deployed with the site

### App shortcuts
- **"Catat Setoran"** shortcut opens EcoBin page directly
- **"Komunitas"** shortcut opens EcoCommunity page directly

---

## 📚 Documentation

- **DEPLOYMENT.md** - Full deployment guide with troubleshooting
- **README.md** - Project overview and setup
- **ECOCOMMUNITY_STATUS.md** - EcoCommunity feature status

---

## 🌐 Live Demo

After deployment, share your site URL:
- `https://YOUR_USERNAME.github.io/ecoreward-website/`

---

## 🔐 Security Notes

- ✅ Only publishable key is used (safe for browser)
- ✅ No secret keys in code
- ✅ HTML escaping for XSS prevention
- ⚠️ For production: Execute database migration
- ⚠️ For production: Enable RLS policies in Supabase

---

## 📞 Support

For detailed help, see:
- GitHub Pages: https://docs.github.com/en/pages
- Supabase: https://supabase.com/docs
- This project: Check DEPLOYMENT.md
c