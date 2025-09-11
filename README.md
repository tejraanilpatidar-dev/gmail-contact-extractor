# Gmail Contact Extractor

A secure web application that allows users to extract and download their Gmail contacts using Google's OAuth2 authentication.

## Features

- 🔐 **Secure OAuth2 Authentication** - Uses Google's official OAuth2 for secure login
- 📋 **Contact Extraction** - Extracts all Gmail contacts with detailed information
- 💾 **CSV Download** - Export contacts as CSV file for easy use
- 🔍 **Search Functionality** - Search through your contacts
- 📱 **Responsive Design** - Works on desktop and mobile devices

## Prerequisites

- Node.js (version 14 or higher)
- npm (Node Package Manager)
- Google Cloud Console account

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
# Install dependencies
npm install
```

### 2. Google Cloud Console Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Gmail API and People API:
   - Go to "APIs & Services" > "Library"
   - Search for "Gmail API" and enable it
   - Search for "People API" and enable it
4. Create OAuth2 credentials:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "OAuth 2.0 Client IDs"
   - Choose "Web application"
   - Add authorized redirect URIs:
     - `http://localhost:3000/auth/google/callback`
     - `http://localhost:3000` (for development)
5. Copy your Client ID and Client Secret

### 3. Environment Configuration

1. Copy the example environment file:
   ```bash
   copy env.example .env
   ```

2. Edit the `.env` file with your Google OAuth2 credentials:
   ```
   GOOGLE_CLIENT_ID=your_google_client_id_here
   GOOGLE_CLIENT_SECRET=your_google_client_secret_here
   GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback
   SESSION_SECRET=your_session_secret_here
   PORT=3000
   NODE_ENV=development
   ```

### 4. Run the Application

```bash
# Start the server
npm start

# Or for development with auto-restart
npm run dev
```

The application will be available at `http://localhost:3000`

## Usage

1. **Login**: Click "Sign in with Google" to authenticate
2. **Load Contacts**: Click "Load Contacts" to extract your Gmail contacts
3. **Search**: Use the search box to find specific contacts
4. **Download**: Click "Download CSV" to export your contacts

## Security Features

- **OAuth2 Authentication**: No passwords are stored or transmitted
- **Token-based Access**: Uses secure access tokens for API calls
- **No Data Storage**: Your contacts are not permanently stored on the server
- **HTTPS Ready**: Configure for production with SSL certificates

## API Endpoints

- `GET /` - Home page with login
- `GET /auth/google` - Google OAuth2 login
- `GET /auth/google/callback` - OAuth2 callback
- `GET /dashboard` - Contact dashboard
- `GET /api/user` - Get authenticated user info
- `GET /api/contacts` - Get user's contacts
- `GET /api/contacts/download` - Download contacts as CSV
- `GET /logout` - Logout user

## Production Deployment

For production deployment:

1. Set up environment variables for production
2. Use a production-grade session store (Redis, MongoDB)
3. Configure HTTPS with SSL certificates
4. Update Google OAuth2 redirect URIs for your domain
5. Use a process manager like PM2
6. Set up proper logging and monitoring

## Troubleshooting

### Common Issues

1. **"Invalid Client" Error**: Check your Google OAuth2 credentials
2. **"Redirect URI Mismatch"**: Ensure redirect URI matches exactly in Google Console
3. **"Access Denied"**: Check if Gmail API and People API are enabled
4. **"No Contacts Found"**: Ensure you have contacts in your Google account

### Debug Mode

Set `NODE_ENV=development` in your `.env` file for detailed error logging.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Disclaimer

This application is for educational and personal use. Always respect Google's Terms of Service and API usage policies. The application does not store your personal data permanently and only accesses contacts with your explicit permission.
