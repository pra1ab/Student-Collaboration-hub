# Zoom API Setup Guide

This guide will walk you through setting up Zoom API credentials for the Student Collaboration Hub.

## Prerequisites

- A Zoom account (free or paid)
- Access to Zoom Marketplace

## Step-by-Step Instructions

### Step 1: Create a Zoom Account (if you don't have one)

1. Go to [https://zoom.us/signup](https://zoom.us/signup)
2. Sign up for a free or paid Zoom account
3. Verify your email address

### Step 2: Access Zoom Marketplace

1. Go to [https://marketplace.zoom.us/](https://marketplace.zoom.us/)
2. Click **"Sign In"** in the top right corner
3. Log in with your Zoom account credentials

### Step 3: Create a Server-to-Server OAuth App

1. Once logged in, click on **"Develop"** in the top navigation menu
2. Click **"Build App"** button
3. Select **"Server-to-Server OAuth"** app type
   - This is the recommended type for backend integrations
   - It allows your application to make API calls on behalf of your Zoom account
4. Click **"Create"**

### Step 4: Configure Your App

1. **App Name**: Enter a name (e.g., "Student Collaboration Hub")
2. **Company Name**: Enter your company/organization name
3. **Developer Contact Information**: Enter your email address
4. **App Description**: Describe your application
5. Click **"Continue"**

### Step 5: Configure App Credentials

1. **Account Credentials** section will appear
2. You'll see:
   - **Account ID** - This is your `zoom.account.id`
   - **Client ID** - This is your `zoom.api.key`
   - **Client Secret** - This is your `zoom.api.secret`

### Step 6: Add Scopes (Permissions)

1. Scroll down to **"Scopes"** section
2. Click **"Add Scopes"**
3. Select the following scopes (permissions):
   - `meeting:write` - Create and manage meetings
   - `meeting:read` - Read meeting information
   - `user:read` - Read user information
4. Click **"Done"** and then **"Continue"**

### Step 7: Activate Your App

1. Review your app information
2. Click **"Activate"** button
3. Your app will be activated and ready to use

### Step 8: Copy Your Credentials

1. Go back to your app's **"App Credentials"** page
2. You'll see:
   - **Account ID** (also called Account ID)
   - **Client ID** (this is your API Key)
   - **Client Secret** (this is your API Secret)

### Step 9: Add Credentials to Application

1. Open `backend/src/main/resources/application.properties`
2. Replace the placeholder values:

```properties
# Zoom API Configuration
zoom.api.key=YOUR_CLIENT_ID_HERE
zoom.api.secret=YOUR_CLIENT_SECRET_HERE
zoom.account.id=YOUR_ACCOUNT_ID_HERE
```

**Example:**
```properties
zoom.api.key=abc123xyz789
zoom.api.secret=secret_key_here_12345
zoom.account.id=account_id_here_67890
```

### Step 10: Verify Setup

1. Make sure your backend application can access these credentials
2. Test by creating a meeting through the teacher interface
3. Check backend logs for any authentication errors

## Troubleshooting

### Error: "Invalid client_id or client_secret"

This error means your Zoom API credentials are incorrect. Follow these steps:

1. **Verify Your Credentials Are Different**
   - Your `zoom.api.key` (Client ID) and `zoom.api.secret` (Client Secret) **MUST be different values**
   - If they are the same, you've copied the wrong value

2. **Get Fresh Credentials**
   - Go to [Zoom Marketplace](https://marketplace.zoom.us/)
   - Sign in and go to "Develop" → "My Apps"
   - Click on your Server-to-Server OAuth app
   - Go to "App Credentials" tab
   - Copy the **Client ID** (this is your `zoom.api.key`)
   - Copy the **Client Secret** (this is your `zoom.api.secret`) - Click "Show" to reveal it
   - Copy the **Account ID** (this is your `zoom.account.id`)

3. **Regenerate Credentials (if needed)**
   - If you suspect your credentials were compromised or are incorrect
   - In your app's "App Credentials" page, click "Regenerate" for Client Secret
   - **Note**: Regenerating will invalidate the old secret immediately

4. **Verify App is Activated**
   - Make sure your app status shows "Activated" (not "Inactive")
   - If inactive, click "Activate" button

5. **Check Required Scopes**
   - Go to "Scopes" tab in your app
   - Ensure you have at least:
     - `meeting:write`
     - `meeting:read`
   - If missing, add them and save

6. **Update application.properties**
   ```properties
   # Zoom API Configuration
   zoom.api.key=YOUR_CLIENT_ID_HERE        # Should be different from secret
   zoom.api.secret=YOUR_CLIENT_SECRET_HERE # Should be different from key
   zoom.account.id=YOUR_ACCOUNT_ID_HERE
   ```

7. **Restart Your Application**
   - After updating credentials, restart your Spring Boot application
   - The new credentials will be loaded on startup

## Important Notes

### Security Best Practices

1. **Never commit credentials to Git**
   - Add `application.properties` to `.gitignore` if it contains secrets
   - Or use environment variables for production

2. **Use Environment Variables (Recommended for Production)**

   Instead of hardcoding in `application.properties`, use environment variables:

   ```properties
   zoom.api.key=${ZOOM_API_KEY}
   zoom.api.secret=${ZOOM_API_SECRET}
   zoom.account.id=${ZOOM_ACCOUNT_ID}
   ```

   Then set them in your environment:
   ```bash
   export ZOOM_API_KEY=your_key_here
   export ZOOM_API_SECRET=your_secret_here
   export ZOOM_ACCOUNT_ID=your_account_id_here
   ```

### Rate Limits

- Zoom API has rate limits:
  - Free accounts: 100 requests per day
  - Paid accounts: Higher limits
- Monitor your usage in the Zoom Developer Dashboard

### Testing

1. Test with a simple meeting creation first
2. Check the Zoom Developer Dashboard for API call logs
3. Verify meetings appear in your Zoom account

## Troubleshooting

### Common Issues

1. **"Invalid credentials" error**
   - Double-check that you copied the credentials correctly
   - Make sure there are no extra spaces
   - Verify the Account ID format

2. **"Insufficient permissions" error**
   - Go back to your app settings
   - Ensure all required scopes are added
   - Re-activate the app if needed

3. **"Token generation failed" error**
   - Verify Account ID, Client ID, and Client Secret are correct
   - Check that your app is activated
   - Ensure you're using Server-to-Server OAuth (not JWT)

### Getting Help

- Zoom Developer Documentation: [https://marketplace.zoom.us/docs/guides](https://marketplace.zoom.us/docs/guides)
- Zoom Developer Support: [https://devsupport.zoom.us/](https://devsupport.zoom.us/)

## Alternative: Using JWT App (Not Recommended)

If you prefer JWT instead of OAuth:
1. Create a **"JWT"** app type instead
2. You'll get an API Key and API Secret
3. Note: JWT apps are being deprecated by Zoom in favor of OAuth

## Next Steps

After setting up credentials:
1. Restart your Spring Boot backend
2. Test meeting creation from the teacher interface
3. Verify meetings are created in your Zoom account
