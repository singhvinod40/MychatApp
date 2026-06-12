# DEPLOYMENT GUIDE

Complete guide to deploy the ChatApp React application to various platforms.

## Quick Start Development

```bash
npm install
npm run dev
```

Visit http://localhost:5173 in your browser.

## Build for Production

```bash
npm run build
npm run preview
```

The `dist` folder contains the optimized production build (~370KB gzipped).

---

## 1. DEPLOY TO VERCEL (Recommended - Easiest)

### Option A: Using Vercel CLI

```bash
npm install -g vercel
vercel
```

Follow the interactive prompts. The app will be deployed automatically.

### Option B: Using Git Integration

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "Import Project"
4. Select your repository
5. Click "Deploy"

**Configuration**: Vercel auto-detects Vite projects. The `vercel.json` file contains optimized settings.

**Result**: Your app is live at `<project-name>.vercel.app`

---

## 2. DEPLOY TO NETLIFY

### Option A: Using Netlify CLI

```bash
npm install -g netlify-cli
npm run build
netlify deploy --prod --dir=dist
```

### Option B: Using Git Integration

1. Push code to GitHub
2. Go to [netlify.com](https://netlify.com)
3. Click "New site from Git"
4. Select GitHub and your repository
5. Build settings auto-populate from `netlify.toml`
6. Click "Deploy"

**Configuration**: The `netlify.toml` file handles:
- Build command
- Asset caching
- SPA routing (all routes to index.html)

---

## 3. DEPLOY TO GITHUB PAGES

```bash
# Update vite.config.ts
# Change: export default defineConfig({
# To: export default defineConfig({
#   base: '/repository-name/',

npm run build
git add dist
git commit -m "Build for GitHub Pages"
git push
```

Then:
1. Go to your GitHub repository
2. Settings → Pages
3. Select "Deploy from branch"
4. Choose "main" branch and `/dist` folder
5. Click "Save"

**URL**: `https://your-username.github.io/repository-name`

---

## 4. DEPLOY WITH DOCKER

### Create Docker Image

```dockerfile
# Dockerfile
FROM node:18-alpine AS build

WORKDIR /app
COPY package*.json ./

RUN npm ci

COPY . .
RUN npm run build

# Production stage
FROM node:18-alpine

WORKDIR /app

RUN npm install -g serve

COPY --from=build /app/dist ./dist

EXPOSE 3000

CMD ["serve", "-s", "dist", "-l", "3000"]
```

### Build and Run

```bash
# Build image
docker build -t chatapp:latest .

# Run container
docker run -p 3000:3000 chatapp:latest

# Access at http://localhost:3000
```

### Push to Docker Hub

```bash
docker login
docker tag chatapp:latest your-username/chatapp:latest
docker push your-username/chatapp:latest
```

---

## 5. DEPLOY TO AWS

### Option A: AWS Amplify

```bash
npm install -g @aws-amplify/cli
amplify init
amplify add hosting
amplify publish
```

### Option B: AWS S3 + CloudFront

```bash
# Install AWS CLI
aws configure

# Build
npm run build

# Deploy to S3
aws s3 sync dist/ s3://your-bucket-name --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id YOUR_DISTRIBUTION_ID \
  --paths "/*"
```

---

## 6. DEPLOY TO HEROKU

### Create Heroku App

```bash
npm install -g heroku
heroku login
heroku create your-app-name
```

### Add Build Files

Create `Procfile`:
```
web: npm run build && npm install -g serve && serve -s dist -l $PORT
```

Create `package.json` scripts update:
```json
{
  "scripts": {
    "build": "tsc && vite build",
    "heroku-postbuild": "npm run build"
  }
}
```

### Deploy

```bash
git push heroku main
heroku open
```

---

## 7. DEPLOY TO FIREBASE

### Setup Firebase

```bash
npm install -g firebase-tools
firebase init hosting
firebase deploy
```

When prompted:
- Public directory: `dist`
- Single-page app: `Yes`

---

## 8. DEPLOY TO RAILWAY

1. Go to [railway.app](https://railway.app)
2. New Project
3. Deploy from GitHub
4. Select repository
5. Add environment variables if needed
6. Deploy

Railway auto-detects the Vite configuration.

---

## 9. TRADITIONAL HOSTING (Shared Hosting / VPS)

### Upload to Shared Hosting (Bluehost, GoDaddy, etc.)

```bash
npm run build
# Upload contents of 'dist' folder via FTP to public_html or www
```

Configure `.htaccess` for SPA:
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

### Deploy to VPS (Ubuntu/Linux)

```bash
# SSH into server
ssh user@your-vps-ip

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone repo and build
git clone <your-repo>
cd chatapp
npm install
npm run build

# Install PM2 for process management
sudo npm install -g pm2

# Start app
pm2 start "npm run preview" --name "chatapp"
pm2 startup
pm2 save

# Install Nginx as reverse proxy
sudo apt-get install nginx

# Create Nginx config
sudo nano /etc/nginx/sites-available/chatapp
```

Nginx config:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable and restart:
```bash
sudo ln -s /etc/nginx/sites-available/chatapp /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

Setup SSL with Let's Encrypt:
```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

## Environment Variables

Create `.env` file:
```env
VITE_API_URL=https://api.example.com
VITE_WS_URL=wss://ws.example.com
```

Access in code:
```typescript
const apiUrl = import.meta.env.VITE_API_URL;
```

---

## CI/CD Deployment

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - run: npm ci
      
      - run: npm run build
      
      - name: Deploy to Vercel
        uses: vercel/action@master
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

---

## Performance Optimization

### Build Size Analysis

```bash
npm install --save-dev vite-plugin-visualizer
```

Update `vite.config.ts`:
```typescript
import { visualizer } from 'vite-plugin-visualizer';

export default {
  plugins: [visualizer()],
}
```

Then check `dist/stats.html` after build.

### Compression

Enable gzip in your hosting:
- **Vercel**: Automatic
- **Netlify**: Automatic
- **VPS**: Configure in Nginx/Apache

---

## Testing Before Deployment

```bash
# Build locally
npm run build

# Preview production build
npm run preview

# Check for errors
npm run build 2>&1 | grep error
```

---

## Monitoring & Debugging

### View Deployment Logs

**Vercel**:
```bash
vercel logs <project-name>
```

**Netlify**:
```bash
netlify deploy --draft
```

**Docker**:
```bash
docker logs <container-id>
```

### Error Tracking

Add Sentry for error tracking:
```bash
npm install @sentry/react @sentry/tracing
```

Initialize in `main.tsx`:
```typescript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  integrations: [new Sentry.Replay()],
});
```

---

## Troubleshooting

### 404 on page refresh
**Solution**: Ensure SPA routing is configured (check platform-specific docs above)

### Large bundle size
**Solution**: 
```bash
# Analyze bundle
npm run build -- --analyze
```

### CORS errors
**Solution**: Set VITE_API_URL to backend domain in `.env`

### Static assets not loading
**Solution**: Check `base` in `vite.config.ts`

---

## Recommended Deployment Checklist

- [ ] Update `README.md` with your app details
- [ ] Set environment variables on hosting platform
- [ ] Run `npm run build` locally and verify no errors
- [ ] Test production build with `npm run preview`
- [ ] Setup monitoring/error tracking
- [ ] Configure custom domain (if applicable)
- [ ] Setup SSL/HTTPS (auto on Vercel/Netlify)
- [ ] Configure CDN for static assets
- [ ] Setup automatic deployments via GitHub Actions
- [ ] Monitor error logs after deployment
- [ ] Setup backup and disaster recovery plan

---

## Cost Estimates (2024)

| Platform | Free Tier | Paid Tier |
|----------|-----------|-----------|
| Vercel   | 1 project, 100 GB/month | $20/month |
| Netlify  | 300 build/month | $19/month |
| GitHub Pages | Unlimited | Free |
| Railway  | $5 credit | $5-50/month |
| Firebase | 125K reads/day | Pay-as-you-go |
| AWS | 1 year free | Variable |
| Heroku   | No free tier | $5-50/month |

---

## Support & Resources

- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
- [React Deployment Docs](https://react.dev/learn/deployment)
- [Vercel Docs](https://vercel.com/docs)
- [Netlify Docs](https://docs.netlify.com)

---

**Last Updated**: 2024
