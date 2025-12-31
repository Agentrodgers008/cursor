// Background service worker for URL Scanner extension

// Listen for messages from popup and content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'scanUrl') {
    scanUrl(request.url)
      .then(result => {
        sendResponse({ success: true, result });
      })
      .catch(error => {
        sendResponse({ success: false, error: error.message });
      });
    return true; // Will respond asynchronously
  }
});

// Risk heuristics and adware patterns
const SUSPICIOUS_TLDS = new Set(['zip', 'mov', 'gq', 'tk', 'ml', 'cf', 'work', 'quest']);
const TRACKING_PARAMS = ['utm_', 'fbclid', 'gclid', 'cid', 'msclkid', 'aff', 'ref', 'redirect'];
const ADWARE_PATH_REGEXES = [
  /\/redirect\//i,
  /\/go\/[a-z0-9]{5,}/i,
  /\/out\/[a-z0-9]{5,}/i,
  /\/clk/i,
  /\/adserv(er)?/i,
  /\/install(er)?/i,
  /\/setup/i
];

// URL scanning function
async function scanUrl(url) {
  try {
    const domain = extractDomain(url);

    // Heuristic score + adware detection
    const heuristics = scoreUrl(url);

    // Simulate scanning with multiple checks
    const checks = await Promise.all([
      checkDomainReputation(domain),
      checkUrlPattern(url),
      checkSuspiciousKeywords(url),
      checkKnownMalicious(url)
    ]);

    // Aggregate results
    const threats = [];
    checks.forEach(check => {
      if (check.threats && check.threats.length > 0) {
        threats.push(...check.threats);
      }
      if (check.status === 'danger') {
        heuristics.score += 25;
        heuristics.reasons.push(check.message);
      } else if (check.status === 'warning') {
        heuristics.score += 10;
        heuristics.reasons.push(check.message);
      }
    });

    // Cap and derive verdict again after adjustments
    heuristics.score = Math.min(100, heuristics.score);
    heuristics.verdict = scoreToVerdict(heuristics.score);

    return {
      url,
      domain,
      status: heuristics.verdict, // kept for popup styling
      verdict: heuristics.verdict,
      score: heuristics.score,
      message: heuristics.reasons[0] || 'This URL appears to be safe',
      threats,
      adwareMatches: heuristics.adwareMatches,
      reasons: heuristics.reasons,
      scanTime: new Date().toISOString()
    };
  } catch (error) {
    throw new Error('Failed to scan URL: ' + error.message);
  }
}

function scoreUrl(rawUrl) {
  let score = 50; // neutral baseline
  const reasons = [];
  const adwareMatches = [];
  let parsed;

  try {
    parsed = new URL(rawUrl);
  } catch {
    return { score: 100, verdict: 'high', reasons: ['Invalid URL'], adwareMatches };
  }

  const host = parsed.hostname.toLowerCase();
  const tld = host.split('.').pop() || '';
  const isHttps = parsed.protocol === 'https:';

  if (!isHttps) {
    score += 10;
    reasons.push('Not using HTTPS');
  }

  if (SUSPICIOUS_TLDS.has(tld)) {
    score += 10;
    reasons.push(`Suspicious TLD .${tld}`);
  }

  // Length and obfuscation checks
  if (rawUrl.length > 150) {
    score += 5;
    reasons.push('Very long URL');
  }
  if (parsed.search.length > 80) {
    score += 5;
    reasons.push('Long query string');
  }
  if (/%[0-9a-f]{2}/i.test(parsed.pathname)) {
    score += 5;
    reasons.push('Encoded path characters');
  }
  if (/[0-9a-f]{20,}/i.test(parsed.pathname)) {
    score += 5;
    reasons.push('Hex-like path segment');
  }

  // Query params that look like tracking / redirects / affiliates
  const queryFlags = [];
  parsed.searchParams.forEach((_, key) => {
    if (TRACKING_PARAMS.some(p => key.toLowerCase().startsWith(p))) {
      queryFlags.push(key);
    }
  });
  if (queryFlags.length) {
    score += 5;
    reasons.push(`Tracking/redirect params: ${queryFlags.slice(0, 4).join(', ')}${queryFlags.length > 4 ? '…' : ''}`);
  }

  // Adware-ish path patterns
  ADWARE_PATH_REGEXES.forEach(regex => {
    if (regex.test(parsed.pathname)) {
      adwareMatches.push(regex.toString());
    }
  });
  if (adwareMatches.length) {
    score += 15;
    reasons.push('Adware-like path detected');
  }

  score = Math.min(100, score);
  return { score, verdict: scoreToVerdict(score), reasons, adwareMatches };
}

function scoreToVerdict(score) {
  if (score >= 75) return 'high';
  if (score >= 55) return 'medium';
  return 'low';
}

// Extract domain from URL
function extractDomain(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname;
  } catch {
    return url;
  }
}

// Check domain reputation (mock implementation)
async function checkDomainReputation(domain) {
  // In a real implementation, you would query a reputation service
  // For now, we'll use a simple mock check
  
  const knownBadDomains = [
    'malicious-site.com',
    'phishing-example.net',
    'suspicious-domain.org'
  ];

  const suspiciousPatterns = [
    /^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$/, // IP addresses
  ];

  const threats = [];
  let status = 'safe';

  // Check against known bad domains
  if (knownBadDomains.some(bad => domain.includes(bad))) {
    threats.push('Known malicious domain');
    status = 'danger';
  }

  // Check for suspicious patterns
  if (suspiciousPatterns.some(pattern => pattern.test(domain))) {
    threats.push('Suspicious domain pattern');
    if (status === 'safe') {
      status = 'warning';
    }
  }

  return {
    status,
    threats,
    message: status === 'danger' 
      ? 'Domain flagged as potentially malicious'
      : status === 'warning'
      ? 'Domain shows suspicious characteristics'
      : 'Domain reputation looks good'
  };
}

// Check URL pattern
async function checkUrlPattern(url) {
  const threats = [];
  let status = 'safe';

  // Suspicious patterns
  const suspiciousPatterns = [
    /bit\.ly|tinyurl|t\.co|goo\.gl/i, // URL shorteners (warning, not danger)
    /[a-zA-Z0-9-]{50,}/, // Very long paths
    /%[0-9A-F]{2}/, // URL encoding (common in phishing)
  ];

  const dangerousPatterns = [
    /\.exe|\.bat|\.scr|\.com|\.pif/i, // Executable extensions
  ];
              
  suspiciousPatterns.forEach(pattern => {
    if (pattern.test(url)) {
      threats.push('Suspicious URL pattern detected');
      if (status === 'safe') {
        status = 'warning';
      }
    }
  });

  dangerousPatterns.forEach(pattern => {
    if (pattern.test(url)) {
      threats.push('Potentially dangerous file type');
      status = 'danger';
    }
  });

  return {
    status,
    threats,
    message: status === 'danger'
      ? 'URL contains potentially dangerous patterns'
      : status === 'warning'
      ? 'URL shows some suspicious characteristics'
      : 'URL pattern looks normal'
  };
}

// Check for suspicious keywords
async function checkSuspiciousKeywords(url) {
  const urlLower = url.toLowerCase();
  const threats = [];
  let status = 'safe';

  const suspiciousKeywords = [
    'login', 'account', 'verify', 'confirm', 'update', 'secure',
    'bank', 'paypal', 'amazon', 'microsoft', 'apple'
  ];

  const dangerousKeywords = [
    'phishing', 'malware', 'virus', 'trojan'
  ];

  suspiciousKeywords.forEach(keyword => {
    if (urlLower.includes(keyword)) {
      threats.push(`Suspicious keyword: ${keyword}`);
      if (status === 'safe') {
        status = 'warning';
      }
    }
  });

  dangerousKeywords.forEach(keyword => {
    if (urlLower.includes(keyword)) {
      threats.push(`Dangerous keyword: ${keyword}`);
      status = 'danger';
    }
  });

  return {
    status,
    threats,
    message: status === 'danger'
      ? 'URL contains dangerous keywords'
      : status === 'warning'
      ? 'URL contains suspicious keywords'
      : 'No suspicious keywords found'
  };
}

// Check against known malicious URLs (mock)
async function checkKnownMalicious(url) {
  // In a real implementation, this would query a threat intelligence database
  // like Google Safe Browsing, VirusTotal, etc.
  
  const knownMaliciousUrls = [
    'http://malicious-site.com',
    'https://phishing-example.net'
  ];

  const threats = [];
  let status = 'safe';

  if (knownMaliciousUrls.some(malicious => url.includes(malicious))) {
    threats.push('Known malicious URL');
    status = 'danger';
  }

  return {
    status,
    threats,
    message: status === 'danger'
      ? 'URL found in malicious database'
      : 'URL not found in malicious databases'
  };
}

// Optional: Listen for tab updates to scan URLs automatically
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  // This is commented out to avoid excessive scanning
  // You can uncomment and customize as needed
  /*
  if (changeInfo.status === 'complete' && tab.url) {
    // Auto-scan if enabled in options
    chrome.storage.local.get(['autoScan'], (result) => {
      if (result.autoScan) {
        scanUrl(tab.url);
      }
    });
  }
  */
});


