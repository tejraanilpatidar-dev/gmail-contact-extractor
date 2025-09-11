const express = require('express');
const { google } = require('googleapis');
const cors = require('cors');
const session = require('express-session');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Trust proxy for Heroku
app.set('trust proxy', 1);
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

app.use(passport.initialize());
app.use(passport.session());

// Passport configuration
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: process.env.GOOGLE_REDIRECT_URI || "http://localhost:3000/auth/google/callback"
}, async (accessToken, refreshToken, profile, done) => {
  // Store user info and tokens
  const user = {
    id: profile.id,
    email: profile.emails[0].value,
    name: profile.displayName,
    accessToken: accessToken,
    refreshToken: refreshToken
  };
  return done(null, user);
}));

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});

// Routes
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

// Google OAuth routes
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email', 'https://www.googleapis.com/auth/contacts'] })
);

app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/?error=auth_failed' }),
  (req, res) => {
    res.redirect('/dashboard');
  }
);

// Dashboard route
app.get('/dashboard', (req, res) => {
  if (!req.isAuthenticated()) {
    return res.redirect('/?error=not_authenticated');
  }
  res.sendFile(__dirname + '/public/dashboard.html');
});

// Get user info
app.get('/api/user', (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  res.json({
    id: req.user.id,
    email: req.user.email,
    name: req.user.name
  });
});

// Extract contacts
app.get('/api/contacts', async (req, res) => {
  try {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({
      access_token: req.user.accessToken,
      refresh_token: req.user.refreshToken
    });

    const people = google.people({ version: 'v1', auth: oauth2Client });
    
    // Get all contacts
    const response = await people.people.connections.list({
      resourceName: 'people/me',
      personFields: 'names,emailAddresses,phoneNumbers,organizations,addresses',
      pageSize: 1000
    });

    const contacts = response.data.connections || [];
    
    // Format contacts for easier use
    const formattedContacts = contacts.map(contact => ({
      id: contact.resourceName,
      name: contact.names?.[0]?.displayName || 'Unknown',
      emails: contact.emailAddresses?.map(email => email.value) || [],
      phones: contact.phoneNumbers?.map(phone => phone.value) || [],
      organization: contact.organizations?.[0]?.name || '',
      addresses: contact.addresses?.map(addr => ({
        formatted: addr.formattedValue,
        type: addr.type
      })) || []
    }));

    res.json({
      success: true,
      contacts: formattedContacts,
      total: formattedContacts.length
    });

  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({ 
      error: 'Failed to fetch contacts',
      details: error.message 
    });
  }
});

// Download contacts as CSV
app.get('/api/contacts/download', async (req, res) => {
  try {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({
      access_token: req.user.accessToken,
      refresh_token: req.user.refreshToken
    });

    const people = google.people({ version: 'v1', auth: oauth2Client });
    
    const response = await people.people.connections.list({
      resourceName: 'people/me',
      personFields: 'names,emailAddresses,phoneNumbers,organizations,addresses',
      pageSize: 1000
    });

    const contacts = response.data.connections || [];
    
    // Convert to CSV
    let csv = 'Name,Email,Phone,Organization,Address\n';
    contacts.forEach(contact => {
      const name = contact.names?.[0]?.displayName || 'Unknown';
      const email = contact.emailAddresses?.[0]?.value || '';
      const phone = contact.phoneNumbers?.[0]?.value || '';
      const org = contact.organizations?.[0]?.name || '';
      const address = contact.addresses?.[0]?.formattedValue || '';
      
      // Escape CSV values
      const escapeCsv = (str) => `"${str.replace(/"/g, '""')}"`;
      
      csv += `${escapeCsv(name)},${escapeCsv(email)},${escapeCsv(phone)},${escapeCsv(org)},${escapeCsv(address)}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="gmail_contacts.csv"');
    res.send(csv);

  } catch (error) {
    console.error('Error downloading contacts:', error);
    res.status(500).json({ 
      error: 'Failed to download contacts',
      details: error.message 
    });
  }
});

// Logout route
app.get('/logout', (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.redirect('/');
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Make sure to set up your Google OAuth2 credentials in the .env file');
});
