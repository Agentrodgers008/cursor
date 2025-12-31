// Content script for URL Scanner extension
// This script runs on all web pages and can extract URLs from the page

// Extract all URLs from the current page
function extractPageUrls() {
  const urls = new Set();
  
  // Extract from links
  const links = document.querySelectorAll('a[href]');
  links.forEach(link => {
    try {
      const href = link.href;
      if (href && (href.startsWith('http://') || href.startsWith('https://'))) {
        urls.add(href);
      }
    } catch (e) {
      // Ignore invalid URLs
    }
  });

  // Extract from images
  const images = document.querySelectorAll('img[src]');
  images.forEach(img => {
    try {
      const src = img.src;
      if (src && (src.startsWith('http://') || src.startsWith('https://'))) {
        urls.add(src);
      }
    } catch (e) {
      // Ignore invalid URLs
    }
  });

  // Extract from iframes
  const iframes = document.querySelectorAll('iframe[src]');
  iframes.forEach(iframe => {
    try {
      const src = iframe.src;
      if (src && (src.startsWith('http://') || src.startsWith('https://'))) {
        urls.add(src);
      }
    } catch (e) {
      // Ignore invalid URLs
    }
  });

  return Array.from(urls);
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getPageUrls') {
    const urls = extractPageUrls();
    sendResponse({ urls });
  }
  return true;
});




