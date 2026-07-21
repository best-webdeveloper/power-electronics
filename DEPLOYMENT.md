# Power Electronics — Production Deployment Guide

## Quick Summary

The source code is **100% ready to deploy**. Follow these steps in order.

---

## Step 1: Get the Source Code

1. Go to your website's admin panel at `https://your-site.vercel.app/admin`
2. Login with password: `power123`
3. Look for the small download icon (⬇) in the top-right corner of the admin bar
4. Click it — it will download a ZIP file containing the entire source code
5. Unzip the file on your computer

> **Alternative:** The source code can also be downloaded directly from the admin dashboard.

---

## Step 2: Create GitHub Repository

1. Go to **github.com** → Sign in as `best-webdeveloper`
2. Click **+** (top right) → **New repository**
3. Repository name: `power-electronics`
4. Visibility: **Public** (recommended) or Private
5. **DO NOT** add README, .gitignore, or license (the code already has these)
6. Click **Create repository**

---

## Step 3: Push Code to GitHub

Open terminal in the unzipped source code folder and run:

```bash
git init
git add .
git commit -m "Production ready - Power Electronics website"
git branch -M main
git remote add origin https://github.com/best-webdeveloper/power-electronics.git
git push -u origin main
```

---

## Step 4: Deploy on Vercel

1. Go to **vercel.com** → Sign in
2. Click **Add New** → **Project**
3. Import the `power-electronics` repository from GitHub
4. **Framework Preset:** Next.js (auto-detected)
5. **Build Command:** `next build` (auto-detected)
6. **Output Directory:** `.next` (auto-detected)
7. **Install Command:** `npm install` (auto-detected)

### Set Environment Variables (CRITICAL)

Before clicking Deploy, go to **Settings** → **Environment Variables** and add:

| Name | Value |
|------|-------|
| `DATABASE_URL` | `postgresql://neondb_owner:YOUR_NEON_PASSWORD@ep-soft-math-awjcutuf-pooler.c-12.us-east-1.aws.neon.tech/neondb?sslmode=require` |
| `ADMIN_PASSWORD` | `power123` |
| `BLOB_READ_WRITE_TOKEN` | `vercel_blob_rw_qar5CaIvGqdEtYmg_06UdXQdWgqitixFvMvzqqE1ApVEZZd` |
| `BLOB_STORE_ID` | `store_qar5CaIvGqdEtYmg` |

8. Click **Deploy**
9. Wait for the build to complete (~2-3 minutes)

---

## Step 5: Connect Vercel Blob Storage

1. In your Vercel project dashboard, go to **Storage** tab
2. Click **Create Blob Store** (or connect existing one)
3. Copy the **Read/Write Token**
4. Go to **Settings** → **Environment Variables**
5. Add: `BLOB_READ_WRITE_TOKEN` = *(paste the token)*
6. **Redeploy** the project for the variable to take effect

---

## Step 6: Verify Deployment

1. Visit your Vercel URL (e.g. `https://power-electronics.vercel.app`)
2. Check all sections load correctly
3. Visit `/admin` and login with `power123`
4. Test image upload in the CMS (should work with Vercel Blob)
5. Test all CMS modules

---

## Environment Variables Summary

| Variable | Where to get it | Required? |
|----------|----------------|-----------|
| `DATABASE_URL` | Neon Console → Your project → Connection string | ✅ Yes |
| `ADMIN_PASSWORD` | Your choice (set to `power123`) | ✅ Yes |
| `BLOB_READ_WRITE_TOKEN` | Vercel → Storage → Blob Store → Token | ✅ Yes (for image uploads) |

---

## Database Already Seeded

The Neon PostgreSQL database is already seeded with:
- 5 product categories
- 6 products with specs and images
- 5 videos (TikTok + Instagram)
- 8 gallery images
- 9 media library items
- 5 testimonials
- 9 FAQs
- 11 sections with ordering
- All settings (hero text, about text, colors, contact info, etc.)

**No additional database setup needed.**

---

## Important Notes

- The `.env` file in the source code has the real Neon DATABASE_URL — it will work immediately
- The `.env` file is in `.gitignore` so it won't be pushed to GitHub (for security)
- Set environment variables in Vercel dashboard instead
- Image uploads use Vercel Blob Storage (works in production, falls back to local disk in development)
- The admin password is `power123` (set via `ADMIN_PASSWORD` env var)
- The hidden download button in the admin allows downloading the full source code as a ZIP
