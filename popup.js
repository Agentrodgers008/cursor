// Popup script for URL Scanner extension

document.addEventListener('DOMContentLoaded', () => {
  const urlInput = document.getElementById('urlInput');
  const scanBtn = document.getElementById('scanBtn');
  const scanCurrentPageBtn = document.getElementById('scanCurrentPageBtn');
  const loading = document.getElementById('loading');
  const results = document.getElementById('results');
  const resultsContainer = document.getElementById('resultsContainer');
  const error = document.getElementById('error');
  const historyList = document.getElementById('historyList');

  // Load scan history
  loadHistory();

  // Scan button click
  scanBtn.addEventListener('click', () => {
    const url = urlInput.value.trim();
    if (url) {
      scanUrl(url);
    } else {
      showError('Please enter a URL to scan');
    }
  });

  // Enter key press
  urlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      scanBtn.click();
    }
  });

  // Scan current page button
  scanCurrentPageBtn.addEventListener('click', async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab.url) {
        scanUrl(tab.url);
        urlInput.value = tab.url;
      }
    } catch (err) {
      showError('Could not get current page URL');
    }
  });

  // Scan URL function
  async function scanUrl(url) {
    // Validate URL format
    if (!isValidUrl(url)) {
      showError('Invalid URL format. Please enter a valid URL (e.g., https://example.com)');
      return;
    }

    // Normalize URL
    const normalizedUrl = normalizeUrl(url);

    hideError();
    showLoading();
    hideResults();

    try {
      // Send scan request to background script
      const response = await chrome.runtime.sendMessage({
        action: 'scanUrl',
        url: normalizedUrl
      });

      hideLoading();

      if (response.success) {
        displayResult(response.result);
        saveToHistory(response.result);
      } else {
        showError(response.error || 'Failed to scan URL');
      }
    } catch (err) {
      hideLoading();
      showError('Error scanning URL: ' + err.message);
    }
  }

  // Display scan result
  function displayResult(result) {
    resultsContainer.innerHTML = '';
    
    const statusClass = verdictToClass(result.verdict || result.status);
    const resultItem = document.createElement('div');
    resultItem.className = `result-item ${statusClass}`;
    
    const header = document.createElement('div');
    header.className = 'result-header';
    
    const urlSpan = document.createElement('span');
    urlSpan.className = 'result-url';
    urlSpan.textContent = result.url;
    
    const statusSpan = document.createElement('span');
    statusSpan.className = `result-status ${statusClass}`;
    statusSpan.textContent = result.verdict || result.status;
    
    header.appendChild(urlSpan);
    header.appendChild(statusSpan);
    
    const details = document.createElement('div');
    details.className = 'result-details';
    const reasons = result.reasons?.length ? result.reasons.join(', ') : 'No significant issues';
    const adware = result.adwareMatches?.length ? result.adwareMatches.join(', ') : 'None';

    details.innerHTML = `
      <p><strong>Domain:</strong> ${result.domain || 'N/A'}</p>
      <p><strong>Score:</strong> ${result.score ?? 'N/A'} / 100 (${result.verdict || result.status})</p>
      <p><strong>Status:</strong> ${result.message || 'No issues detected'}</p>
      <p><strong>Threats Detected:</strong> ${result.threats?.length || 0}</p>
      ${result.threats?.length > 0 ? 
        `<p><strong>Threat Details:</strong> ${result.threats.join(', ')}</p>` : 
        '<p><strong>Threat Details:</strong> No known threats detected</p>'
      }
      <p><strong>Reasons:</strong> ${reasons}</p>
      <p><strong>Adware Indicators:</strong> ${adware}</p>
      <p><strong>Scan Time:</strong> ${new Date(result.scanTime).toLocaleString()}</p>
    `;
    
    resultItem.appendChild(header);
    resultItem.appendChild(details);
    resultsContainer.appendChild(resultItem);
    
    showResults();
  }

  // Save to history
  async function saveToHistory(result) {
    try {
      const { history = [] } = await chrome.storage.local.get(['history']);
      history.unshift({
        url: result.url,
        status: result.verdict || result.status,
        score: result.score,
        scanTime: result.scanTime
      });
      // Keep only last 20 scans
      const limitedHistory = history.slice(0, 20);
      await chrome.storage.local.set({ history: limitedHistory });
      loadHistory();
    } catch (err) {
      console.error('Error saving to history:', err);
    }
  }

  // Load history
  async function loadHistory() {
    try {
      const { history = [] } = await chrome.storage.local.get(['history']);
      historyList.innerHTML = '';
      
      if (history.length === 0) {
        historyList.innerHTML = '<p style="color: #999; font-size: 13px; text-align: center; padding: 10px;">No scan history</p>';
        return;
      }
      
      history.forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        
        const urlSpan = document.createElement('span');
        urlSpan.className = 'history-url';
        urlSpan.textContent = item.url;
        urlSpan.title = item.url;
        
        const statusSpan = document.createElement('span');
        statusSpan.className = `history-status ${verdictToClass(item.status)}`;
        statusSpan.textContent = item.status;
        
        historyItem.appendChild(urlSpan);
        historyItem.appendChild(statusSpan);
        
        historyItem.addEventListener('click', () => {
          urlInput.value = item.url;
          scanUrl(item.url);
        });
        
        historyList.appendChild(historyItem);
      });
    } catch (err) {
      console.error('Error loading history:', err);
    }
  }

  // Helper functions
  function isValidUrl(string) {
    try {
      const url = new URL(string);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (_) {
      return false;
    }
  }

  function normalizeUrl(url) {
    try {
      const urlObj = new URL(url);
      return urlObj.href;
    } catch (_) {
      return url;
    }
  }

  function verdictToClass(verdict) {
    if (!verdict) return 'safe';
    if (verdict === 'high' || verdict === 'danger') return 'danger';
    if (verdict === 'medium' || verdict === 'warning') return 'warning';
    return 'safe';
  }

  function showLoading() {
    loading.classList.remove('hidden');
  }

  function hideLoading() {
    loading.classList.add('hidden');
  }

  function showResults() {
    results.classList.remove('hidden');
  }

  function hideResults() {
    results.classList.add('hidden');
  }

  function showError(message) {
    error.textContent = message;
    error.classList.remove('hidden');
  }

  function hideError() {
    error.classList.add('hidden');
  }
});


