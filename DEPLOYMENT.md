# Gmail Contact Extractor - Deployment Guide

This guide will help you deploy your Gmail Contact Extractor to Heroku (free tier).

## Prerequisites

1. **Git** installed on your computer
2. **Heroku CLI** installed ([Download here](https://devcenter.heroku.com/articles/heroku-cli))
3. **GitHub account** (optional, for easier deployment)

## Step 1: Prepare Your Project

### 1.1 Initialize Git Repository
```bash
cd E:\API_contactList
git init
git add .
git commit -m "Initial commit"
```

### 1.2 Create GitHub Repository (Optional but Recommended)
1. Go to [GitHub.com](https://github.com)
2. Create a new repository named `gmail-contact-extractor`
3. Push your code:
```bash
git remote add origin https://github.com/YOUR_USERNAME/gmail-contact-extractor.git
git branch -M main
git push -u origin main
```

## Step 2: Update Google OAuth Configuration

### 2.1 Update Google Cloud Console
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project
3. Go to "APIs & Services" > "Credentials"
4. Click on your OAuth 2.0 Client ID
5. Add these authorized redirect URIs:
   - `https://YOUR_APP_NAME.herokuapp.com/auth/google/callback`
   - `http://localhost:3000/auth/google/callback` (for local development)

### 2.2 Note Your Credentials
- Client ID
- Client Secret
- You'll need these for Heroku environment variables

## Step 3: Deploy to Heroku

### 3.1 Login to Heroku
```bash
heroku login
```

### 3.2 Create Heroku App
```bash
heroku create your-app-name-here
```
Replace `your-app-name-here` with a unique name (e.g., `my-gmail-contacts-123`)

### 3.3 Set Environment Variables
```bash
heroku config:set GOOGLE_CLIENT_ID=your_google_client_id
heroku config:set GOOGLE_CLIENT_SECRET=your_google_client_secret
heroku config:set GOOGLE_REDIRECT_URI=https://your-app-name-here.herokuapp.com/auth/google/callback
heroku config:set SESSION_SECRET=your_random_session_secret_here
heroku config:set NODE_ENV=production
```

### 3.4 Deploy
```bash
git add .
git commit -m "Prepare for deployment"
git push heroku main
```

### 3.5 Open Your App
```bash
heroku open
```

## Step 4: Verify Deployment

1. Open your app URL
2. Click "Sign in with Google"
3. Complete OAuth flow
4. Test loading contacts

## Troubleshooting

### Common Issues:

1. **App crashes on startup**
   - Check Heroku logs: `heroku logs --tail`
   - Verify all environment variables are set

2. **OAuth redirect mismatch**
   - Ensure redirect URI in Google Console matches your Heroku app URL
   - Check that `GOOGLE_REDIRECT_URI` environment variable is correct

3. **Session issues**
   - Make sure `SESSION_SECRET` is set to a random string
   - Clear browser cookies and try again

### Useful Heroku Commands:
```bash
heroku logs --tail          # View real-time logs
heroku config               # View environment variables
heroku restart              # Restart the app
heroku open                 # Open app in browser
```

## Free Tier Limitations

- **Dyno hours**: 550 hours/month (enough for personal use)
- **Sleep mode**: App sleeps after 30 minutes of inactivity
- **Cold starts**: First request after sleep may be slow

## Upgrading (Optional)

If you need more resources:
- **Hobby Plan**: $7/month - No sleep mode, custom domains
- **Professional Plans**: Starting at $25/month

## Security Notes

- Never commit `.env` files to Git
- Use strong, random values for `SESSION_SECRET`
- Regularly rotate your Google OAuth credentials
- Consider using Heroku's built-in secrets management

## Support

If you encounter issues:
1. Check Heroku logs: `heroku logs --tail`
2. Verify Google OAuth configuration
3. Ensure all environment variables are set correctly
4. Test locally first before deploying
