// Default settings
const defaultSettings = {
  blockImages: true,
  blockVideos: true,
  whitelist: []
};

// Initialize default settings on install
chrome.runtime.onInstalled.addListener(function(details) {
  if (details.reason === 'install') {
    chrome.storage.sync.set(defaultSettings);
  }
});

// Listen for changes in settings
chrome.storage.onChanged.addListener(function(changes, namespace) {
  if (namespace === 'sync') {
    if (changes.blockImages || changes.blockVideos || changes.whitelist) {
      updateContentSettings();
    }
  }
});

// Update content settings for all tabs
function updateContentSettings() {
  chrome.storage.sync.get(defaultSettings, function(items) {
    const { blockImages, blockVideos, whitelist } = items;
    
    // Update content settings for all existing tabs
    chrome.tabs.query({}, function(tabs) {
      tabs.forEach(tab => {
        if (tab.url && tab.url.startsWith('http')) {
          const hostname = new URL(tab.url).hostname;
          const isWhitelisted = whitelist.some(domain => {
            return hostname.includes(domain) || hostname === domain;
          });
          
          if (!isWhitelisted) {
            // Update content settings for this tab
            if (chrome.contentSettings) {
              if (blockImages) {
                chrome.contentSettings.images.set({
                  primaryPattern: `<all_urls>`,
                  setting: 'block'
                });
              } else {
                chrome.contentSettings.images.clear({});
              }
            }
          }
        }
      });
    });
  });
}

// Listen for tab updates to apply settings
chrome.tabs.onUpdated.addListener(function(tabId, changeInfo, tab) {
  if (changeInfo.status === 'complete' && tab.url && tab.url.startsWith('http')) {
    chrome.storage.sync.get(defaultSettings, function(items) {
      const { blockImages, blockVideos, whitelist } = items;
      
      const hostname = new URL(tab.url).hostname;
      const isWhitelisted = whitelist.some(domain => {
        return hostname.includes(domain) || hostname === domain;
      });
      
      if (!isWhitelisted) {
        // Send message to content script
        chrome.tabs.sendMessage(tabId, {
          action: 'updateSettings'
        });
      }
    });
  }
});