# URL Scanner Chrome Extension

A Chrome extension that scans URLs for security threats, suspicious patterns, and malicious content.

## Features

- 🔍 **Manual URL Scanning**: Enter any URL to scan for threats
- 🌐 **Current Page Scanning**: Quickly scan the URL of the current tab
- ⚠️ **Threat Detection**: Detects various types of threats including:
  - Known malicious domains
  - Suspicious URL patterns
  - Dangerous file types
  - Suspicious keywords
- 📊 **Scan History**: Keeps track of your recent scans
- 🎨 **Modern UI**: Beautiful and intuitive user interface

## Installation

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (toggle in the top right)
3. Click "Load unpacked"
4. Select this project directory
5. The extension should now appear in your extensions list

## Usage

1. Click the extension icon in your Chrome toolbar
2. Enter a URL in the input field or click "Scan Current Page URLs" to scan the current tab
3. Click "Scan URL" to start the scan
4. Review the results which will show:
   - Security status (Safe/Warning/Danger)
   - Detected threats
   - Domain information
   - Scan timestamp
5. View your scan history in the bottom section

## File Structure

```
.
├── manifest.json       # Extension manifest file
├── popup.html         # Popup UI HTML
├── popup.css          # Popup styling
├── popup.js           # Popup logic
├── background.js      # Background service worker for scanning
├── content.js         # Content script for page interaction
├── icons/             # Extension icons (you need to add these)
└── README.md          # This file
```

## Adding Icons

You need to add icon files to the `icons/` directory:
- `icon16.png` (16x16 pixels)
- `icon48.png` (48x48 pixels)
- `icon128.png` (128x128 pixels)

### Quick Setup (Recommended)

1. Open `icons/create-icons.html` in your web browser
2. Click "Download All Icons" button
3. Save the downloaded files to the `icons/` directory

### Alternative Methods

You can also create these icons using any image editor, or download free icons from sites like:
- [Flaticon](https://www.flaticon.com)
- [Icons8](https://icons8.com)
- [Material Icons](https://fonts.google.com/icons)

For a quick setup, you can create simple placeholder icons or use any security/shield icon.

## How It Works

1. **Background Script** (`background.js`): 
   - Handles URL scanning logic
   - Performs multiple security checks
   - Returns scan results

2. **Popup Script** (`popup.js`):
   - Manages UI interactions
   - Sends scan requests to background script
   - Displays results and manages history

3. **Content Script** (`content.js`):
   - Extracts URLs from web pages
   - Can be extended for more advanced features

## Security Checks Performed

The scanner performs the following checks:

1. **Domain Reputation**: Checks if the domain is known to be malicious
2. **URL Pattern Analysis**: Detects suspicious URL patterns (shorteners, encoded URLs, etc.)
3. **Keyword Detection**: Scans for suspicious or dangerous keywords
4. **Malicious Database Check**: Compares against known malicious URLs

## Customization

You can enhance the scanner by:

- **Integrating Real APIs**: Replace the mock checks with real threat intelligence APIs:
  - Google Safe Browsing API
  - VirusTotal API
  - PhishTank API
  - URLhaus API

- **Adding More Checks**: Extend the scanning logic in `background.js`

- **Auto-Scan**: Enable automatic scanning of visited pages (see commented code in `background.js`)

## Permissions

The extension requires the following permissions:
- `activeTab`: To access the current tab's URL
- `storage`: To save scan history
- `tabs`: To interact with browser tabs
- `host_permissions`: To scan URLs on various domains

## Development

To modify the extension:

1. Make your changes to the relevant files
2. Go to `chrome://extensions/`
3. Click the reload icon on the extension card
4. Test your changes

## Notes

- This is a basic implementation using mock threat detection
- For production use, integrate with real threat intelligence services
- The scanning is performed locally and doesn't send URLs to external services (except if you integrate APIs)

## License

This project is open source and available for use.

