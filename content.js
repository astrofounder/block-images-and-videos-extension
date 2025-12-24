(function() {
  let blockImages = true;
  let blockVideos = true;
  let whitelist = [];

  // Load settings from storage
  function loadSettings() {
    chrome.storage.sync.get({
      blockImages: true,
      blockVideos: true,
      whitelist: []
    }, function(items) {
      blockImages = items.blockImages;
      blockVideos = items.blockVideos;
      whitelist = items.whitelist;
      applyBlocking();
    });
  }

  // Check if current domain is whitelisted
  function isWhitelisted() {
    const hostname = window.location.hostname;
    return whitelist.some(domain => {
      return hostname.includes(domain) || hostname === domain;
    });
  }

  // Apply blocking rules
  function applyBlocking() {
    if (isWhitelisted()) {
      return;
    }

    // Block images
    if (blockImages) {
      blockImagesOnPage();
    }

    // Block videos
    if (blockVideos) {
      blockVideosOnPage();
    }
  }

  // Block images on the page
  function blockImagesOnPage() {
    // Block existing images
    const images = document.querySelectorAll('img');
    images.forEach(img => {
      img.style.display = 'none';
      img.src = '';
    });

    // Block new images that might be loaded later
    const observer = new MutationObserver(function(mutations) {
      mutations.forEach(function(mutation) {
        if (mutation.addedNodes) {
          mutation.addedNodes.forEach(function(node) {
            if (node.nodeName === 'IMG') {
              node.style.display = 'none';
              node.src = '';
            } else if (node.querySelectorAll) {
              const nestedImages = node.querySelectorAll('img');
              nestedImages.forEach(img => {
                img.style.display = 'none';
                img.src = '';
              });
            }
          });
        }
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Prevent image loading via CSS
    const style = document.createElement('style');
    style.textContent = `
      img {
        display: none !important;
      }
    `;
    document.head.appendChild(style);
  }

  // Block videos on the page
  function blockVideosOnPage() {
    // Block existing video elements
    const videos = document.querySelectorAll('video');
    videos.forEach(video => {
      video.style.display = 'none';
      video.src = '';
      if (video.load) {
        video.load();
      }
    });

    // Block existing iframe elements that might contain videos
    const iframes = document.querySelectorAll('iframe');
    iframes.forEach(iframe => {
      const src = iframe.src.toLowerCase();
      if (src.includes('youtube') || src.includes('vimeo') || src.includes('dailymotion') || 
          src.includes('twitch') || src.includes('video')) {
        iframe.style.display = 'none';
        iframe.src = '';
      }
    });

    // Block new videos that might be loaded later
    const observer = new MutationObserver(function(mutations) {
      mutations.forEach(function(mutation) {
        if (mutation.addedNodes) {
          mutation.addedNodes.forEach(function(node) {
            if (node.nodeName === 'VIDEO') {
              node.style.display = 'none';
              node.src = '';
              if (node.load) {
                node.load();
              }
            } else if (node.nodeName === 'IFRAME') {
              const src = node.src.toLowerCase();
              if (src.includes('youtube') || src.includes('vimeo') || src.includes('dailymotion') || 
                  src.includes('twitch') || src.includes('video')) {
                node.style.display = 'none';
                node.src = '';
              }
            } else if (node.querySelectorAll) {
              const nestedVideos = node.querySelectorAll('video');
              nestedVideos.forEach(video => {
                video.style.display = 'none';
                video.src = '';
                if (video.load) {
                  video.load();
                }
              });

              const nestedIframes = node.querySelectorAll('iframe');
              nestedIframes.forEach(iframe => {
                const src = iframe.src.toLowerCase();
                if (src.includes('youtube') || src.includes('vimeo') || src.includes('dailymotion') || 
                    src.includes('twitch') || src.includes('video')) {
                  iframe.style.display = 'none';
                  iframe.src = '';
                }
              });
            }
          });
        }
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Prevent video loading via CSS
    const style = document.createElement('style');
    style.textContent = `
      video, iframe[src*="youtube"], iframe[src*="vimeo"], iframe[src*="dailymotion"], 
      iframe[src*="twitch"], iframe[src*="video"] {
        display: none !important;
      }
    `;
    document.head.appendChild(style);
  }

  // Listen for messages from popup
  chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    if (request.action === 'updateSettings') {
      loadSettings();
    }
  });

  // Initial load
  loadSettings();
})();