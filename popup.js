document.addEventListener('DOMContentLoaded', function() {
  const blockImagesToggle = document.getElementById('blockImages');
  const blockVideosToggle = document.getElementById('blockVideos');
  const whitelistInput = document.getElementById('whitelistInput');
  const addWhitelistBtn = document.getElementById('addWhitelist');
  const whitelistList = document.getElementById('whitelistList');
  const refreshPageBtn = document.getElementById('refreshPage');

  // Load current settings
  chrome.storage.sync.get({
    blockImages: true,
    blockVideos: true,
    whitelist: []
  }, function(items) {
    blockImagesToggle.checked = items.blockImages;
    blockVideosToggle.checked = items.blockVideos;
    updateWhitelist(items.whitelist);
  });

  // Save settings when toggles are changed
  blockImagesToggle.addEventListener('change', function() {
    chrome.storage.sync.set({
      blockImages: blockImagesToggle.checked
    }, function() {
      notifyContentScript();
    });
  });

  blockVideosToggle.addEventListener('change', function() {
    chrome.storage.sync.set({
      blockVideos: blockVideosToggle.checked
    }, function() {
      notifyContentScript();
    });
  });

  // Add domain to whitelist
  addWhitelistBtn.addEventListener('click', function() {
    const domain = whitelistInput.value.trim();
    if (domain) {
      chrome.storage.sync.get({
        whitelist: []
      }, function(items) {
        const whitelist = items.whitelist;
        if (!whitelist.includes(domain)) {
          whitelist.push(domain);
          chrome.storage.sync.set({
            whitelist: whitelist
          }, function() {
            updateWhitelist(whitelist);
            whitelistInput.value = '';
            notifyContentScript();
          });
        }
      });
    }
  });

  // Refresh current page
  refreshPageBtn.addEventListener('click', function() {
    chrome.tabs.query({
      active: true,
      currentWindow: true
    }, function(tabs) {
      chrome.tabs.reload(tabs[0].id);
    });
  });

  // Update whitelist display
  function updateWhitelist(whitelist) {
    whitelistList.innerHTML = '';
    whitelist.forEach(function(domain) {
      const item = document.createElement('div');
      item.className = 'whitelist-item';
      
      const domainText = document.createElement('span');
      domainText.textContent = domain;
      
      const removeBtn = document.createElement('button');
      removeBtn.className = 'remove-btn';
      removeBtn.textContent = 'Remove';
      removeBtn.addEventListener('click', function() {
        removeFromWhitelist(domain);
      });
      
      item.appendChild(domainText);
      item.appendChild(removeBtn);
      whitelistList.appendChild(item);
    });
  }

  // Remove domain from whitelist
  function removeFromWhitelist(domain) {
    chrome.storage.sync.get({
      whitelist: []
    }, function(items) {
      const whitelist = items.whitelist.filter(item => item !== domain);
      chrome.storage.sync.set({
        whitelist: whitelist
      }, function() {
        updateWhitelist(whitelist);
        notifyContentScript();
      });
    });
  }

  // Notify content script about settings changes
  function notifyContentScript() {
    chrome.tabs.query({
      active: true,
      currentWindow: true
    }, function(tabs) {
      chrome.tabs.sendMessage(tabs[0].id, {
        action: 'updateSettings'
      });
    });
  }
});