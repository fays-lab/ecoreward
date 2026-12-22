# EcoReward Deployment Guide

## Quick Deploy to GitHub Pages

### Option 1: Using GitHub Web Interface (Easiest)

1. **Create a new GitHub repository**
   - Go to https://github.com/new
   - Repository name: `ecoreward-website` (or your preferred name)
   - Make it Public (required for GitHub Pages free tier)
   - Don't initialize with README (we'll upload files)

2. **Upload your files**
   - After creating the repository, click "uploading an existing file"
   - Drag and drop these files:
     - `index.html`
     - `style.css`
     - `script.js`
     - `supabase.js`
     - `README.md`
     - `ECOCOMMUNITY_STATUS.md`
     - `.gitignore`
   - Commit changes

3. **Enable GitHub Pages**
   - Go to repository Settings → Pages
   - Source: Deploy from a branch
   - Branch: `main` (or `master`) → `/ (root)`
   - Click Save

4. **Access your site**
   - Wait 1-2 minutes for deployment
   - Your site will be at: `https://yourusername.github.io/ecoreward-website/`

### Option 2: Using Git Command Line

```bash
# Initialize git repository
git init

# Add all files
git add .

# Commit changes
git commit -m "Initial commit: EcoReward website"

# Create GitHub repository first, then add remote
git remote add origin https://github.com/YOUR_USERNAME/ecoreward-website.git

# Push to GitHub
git branch -M main
git push -u origin main
```

Then enable GitHub Pages in repository settings as shown in Option 1.

---

## Configuration for Hybrid Demo/Production Mode

### Environment Setup

Create a `config.js` file to manage demo vs production modes:

```javascript
// config.js - Environment configuration
const CONFIG = {
  // Set to true for production, false for demo mode
  isProduction: false,

  // Supabase configuration
  supabase: {
    url: "https://tiknujhizfnmvywvhcsd.supabase.co",
    key: "sb_publishable_-5epX9OWdgjTHwiLXmqklw_aMMLVM5G"
  },

  // Feature flags
  features: {
    localStorage: true,        // Use localStorage for demo data
    realtimeDatabase: false,   // Enable Supabase Realtime (requires setup)
    esp32Integration: false,   // Hardware integration
    paymentGateway: false      // Payment processing
  }
};
```

### Update index.html

Add config.js before other scripts:

```html
<script src="config.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="supabase.js"></script>
<script src="script.js"></script>
```

---

## Pre-Deployment Checklist

### Security
- [ ] Verify no secret keys are in browser code
- [ ] Confirm only publishable key is used
- [ ] Test authentication with Supabase
- [ ] Check RLS policies in Supabase (if using production)

### Functionality
- [ ] Test all 22 pages load correctly
- [ ] Verify navigation works
- [ ] Test form submissions
- [ ] Check responsive design on mobile
- [ ] Test photo upload feature
- [ ] Verify dark/light theme toggle
- [ ] Test language switch

### Performance
- [ ] Optimize images (if any)
- [ ] Minify CSS (already done)
- [ ] Consider minifying JavaScript for production
- [ ] Test load time

### Content
- [ ] Update contact information
- [ ] Review all placeholder text
- [ ] Check for demo notices that should be removed in production
- [ ] Verify Supabase project is active

---

## Post-Deployment Steps

1. **Test the live site**
   - Visit your GitHub Pages URL
   - Test all features
   - Check browser console for errors

2. **Set up custom domain (optional)**
   - Go to repository Settings → Pages
   - Add custom domain
   - Configure DNS records

3. **Enable HTTPS**
   - Automatic on GitHub Pages
   - Custom domains require SSL certificate setup

4. **Monitor analytics**
   - GitHub Pages provides basic analytics
   - Consider adding Google Analytics for production

---

## Custom Domain Setup (Optional)

### Using a custom domain like `ecoreward.yourdomain.com`

1. **Add domain in GitHub Pages settings**
   - Settings → Pages → Custom domain
   - Enter your domain

2. **Configure DNS records**
   - Add A record pointing to GitHub Pages IP
   - Or add CNAME record: `yourusername.github.io`

3. **Wait for DNS propagation**
   - Usually takes 24-48 hours
   - GitHub will provide SSL certificate automatically

---

## Troubleshooting

### Site not loading
- Check repository is Public
- Verify Pages is enabled in settings
- Check branch is set correctly
- Wait a few minutes for deployment

### Supabase not connecting
- Verify project URL is correct
- Check publishable key is valid
- Ensure Supabase project is active
- Check browser console for errors

### 404 errors
- Verify files are in repository root
- Check file names match exactly (case-sensitive)
- Ensure .gitignore isn't excluding files

### Styles not loading
- Check style.css is in repository
- Verify path in index.html is correct
- Clear browser cache

---

## Production Mode Activation

When ready for full production:

1. **Set `isProduction: true` in config.js**
2. **Enable Supabase Realtime** in Supabase dashboard
3. **Execute database migration** (`database/schema.sql`)
4. **Connect EcoCommunity to Supabase** (replace localStorage)
5. **Move point calculation to server-side** (Supabase Edge Functions)
6. **Remove all demo notices** from UI
7. **Add proper error handling and loading states**
8. **Set up monitoring and analytics**

---

## Backup and Maintenance

### Regular backups
- Export Supabase database regularly
- Keep a copy of the latest code
- Document any custom configurations

### Updates
- Test changes locally first
- Use feature branches for development
- Pull requests for code review
- Deploy to staging before production

---

## Support

For issues with:
- **GitHub Pages**: https://docs.github.com/en/pages
- **Supabase**: https://supabase.com/docs
- **EcoReward**: Check README.md and ECOCOMMUNITY_STATUS.md
