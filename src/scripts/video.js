let player = null;
let vimeoPlayer = null;
let currentQuality = 'auto';
let isVideoLoaded = false;
const PLYR_CSS_URL = 'https://cdn.plyr.io/3.7.8/plyr.css';
const PLYR_JS_URL = 'https://cdn.plyr.io/3.7.8/plyr.js';
// Fingerprints of these two files. The browser refuses a file that was changed on the other server.
const PLYR_CSS_HASH = 'sha384-FDFJN4eDoTbFzL8KHLAOmtAicPaFc44D0JrdAwgO91ZDgGmAHrcpMWLCwTxBSVI7';
const PLYR_JS_HASH = 'sha384-h7DbRbV9+m2ei8I957w+aTG5uTe4ZGvd81tIHJKueVXOAvqW7FSN/MB5ujB4MHUu';
const VIMEO_JS_URL = 'https://player.vimeo.com/api/player.js';

// Handle play button click - lazy load video
document.getElementById('playButton').addEventListener('click', function(e) {
  e.stopPropagation();
  if (!isVideoLoaded) {
    // Hide play button immediately
    this.style.display = 'none';
    loadVideo();
  }
});

// Also handle click on thumbnail
document.getElementById('videoThumbnail').addEventListener('click', function(e) {
  if (!isVideoLoaded) {
    // Hide play button immediately
    document.getElementById('playButton').style.display = 'none';
    loadVideo();
  }
});

async function loadVideo() {
  isVideoLoaded = true;
  
  // Hide thumbnail and play button immediately
  const thumbnail = document.getElementById('videoThumbnail');
  thumbnail.style.opacity = '0';
  thumbnail.style.pointerEvents = 'none';
  
  setTimeout(() => {
    thumbnail.classList.add('hidden');
  }, 300);
  
  try {
    await Promise.all([
      loadStylesheet(PLYR_CSS_URL, PLYR_CSS_HASH),
      loadScript(VIMEO_JS_URL),
      loadScript(PLYR_JS_URL, PLYR_JS_HASH)
    ]);
  } catch (error) {
    console.error('Error loading video player assets:', error);
    isVideoLoaded = false;
    thumbnail.style.opacity = '1';
    thumbnail.style.pointerEvents = '';
    document.getElementById('playButton').style.display = '';
    return;
  }

  // Get the iframe and move data-src to src
  const iframe = document.querySelector('#player iframe');
  const dataSrc = iframe.getAttribute('data-src');
  iframe.setAttribute('src', dataSrc);
  
  // Show player
  document.getElementById('player').style.display = 'block';
  
  // Initialize Plyr
  player = new Plyr('#player', {
    // Controls WITHOUT settings and pip initially - we'll add them manually
    controls: [
      'play',
      'progress',
      'current-time',
      'mute',
      'volume',
      'fullscreen'
    ],
    autoplay: true,
    muted: false,
    loop: { active: true },
    disableContextMenu: true,
    hideControls: false,
    speed: { selected: 1, options: [0.5, 0.75, 1, 1.25, 1.5, 2] },
    // Vimeo-specific settings
    vimeo: {
      byline: false,
      portrait: false,
      title: false,
      speed: true,
      pip: true,
      controls: false
    }
  });

  // Create custom settings button and menu
  player.on('ready', () => {
    
    const iframe = player.elements.container.querySelector('iframe');
    
    if (iframe && window.Vimeo) {
      vimeoPlayer = new Vimeo.Player(iframe);
      
      vimeoPlayer.getQualities().then((qualities) => {
        
        if (qualities && qualities.length > 0) {
          // Get current quality from Vimeo
          vimeoPlayer.getQuality().then((quality) => {
            currentQuality = quality || 'auto';
            
            // Create custom settings button with quality and speed
            createSettingsButton(qualities);
          });
        }
      }).catch((error) => {
        console.error('Error fetching qualities:', error);
      });
    }
  });
}

function loadStylesheet(href, hash) {
  const existing = document.querySelector(`link[href="${href}"]`);
  if (existing) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    if (hash) Object.assign(link, { integrity: hash, crossOrigin: 'anonymous' });
    link.href = href;
    link.onload = resolve;
    link.onerror = reject;
    document.head.appendChild(link);
  });
}

function loadScript(src, hash) {
  const existing = document.querySelector(`script[src="${src}"]`);
  if (existing) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    if (hash) Object.assign(script, { integrity: hash, crossOrigin: 'anonymous' });
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

function createSettingsButton(qualities) {
  const controls = document.querySelector('.plyr__controls');
  if (!controls) return;
  
  // Find fullscreen button to insert before it
  const fullscreenBtn = controls.querySelector('[data-plyr="fullscreen"]');
  
  // Speed options
  const speedOptions = [
    { value: 0.5, label: '0.5x' },
    { value: 0.75, label: '0.75x' },
    { value: 1, label: 'Normal' },
    { value: 1.25, label: '1.25x' },
    { value: 1.5, label: '1.5x' },
    { value: 2, label: '2x' }
  ];
  let currentSpeed = 1;
  
  // Create settings button container
  const settingsContainer = document.createElement('div');
  settingsContainer.className = 'plyr__menu';
  settingsContainer.innerHTML = `
    <button type="button" class="plyr__control" data-plyr="settings" aria-haspopup="true" aria-expanded="false">
      <svg class="icon--pressed" role="presentation"><use xlink:href="#plyr-settings"></use></svg>
      <svg class="icon--not-pressed" role="presentation"><use xlink:href="#plyr-settings"></use></svg>
      <span class="plyr__sr-only">Settings</span>
    </button>
    <div class="plyr__menu__container" data-menu="main" hidden>
      <div>
        <div role="menu">
          <button class="plyr__control plyr__control--forward" type="button" data-menu-item="quality">
            <span>Quality<span class="plyr__menu__value">${currentQuality === 'auto' ? 'Auto' : currentQuality}</span></span>
            <span class="plyr__menu__arrow">›</span>
          </button>
          <button class="plyr__control plyr__control--forward" type="button" data-menu-item="speed">
            <span>Speed<span class="plyr__menu__value">Normal</span></span>
            <span class="plyr__menu__arrow">›</span>
          </button>
        </div>
      </div>
    </div>
    <div class="plyr__menu__container" data-menu="quality" hidden>
      <div>
        <button class="plyr__control plyr__control--back" type="button" data-menu-back>
          <span class="plyr__menu__arrow">‹</span>
          <span>Quality</span>
        </button>
        <div role="menu">
          ${qualities.map(q => `
            <button class="plyr__control" type="button" role="menuitemradio" 
                    data-quality="${q.id}" 
                    aria-checked="${q.id === currentQuality ? 'true' : 'false'}">
              <span>${q.label}</span>
            </button>
          `).join('')}
        </div>
      </div>
    </div>
    <div class="plyr__menu__container" data-menu="speed" hidden>
      <div>
        <button class="plyr__control plyr__control--back" type="button" data-menu-back>
          <span class="plyr__menu__arrow">‹</span>
          <span>Speed</span>
        </button>
        <div role="menu">
          ${speedOptions.map(s => `
            <button class="plyr__control" type="button" role="menuitemradio" 
                    data-speed="${s.value}" 
                    aria-checked="${s.value === currentSpeed ? 'true' : 'false'}">
              <span>${s.label}</span>
            </button>
          `).join('')}
        </div>
      </div>
    </div>
  `;
  
  // Insert before fullscreen button
  if (fullscreenBtn) {
    controls.insertBefore(settingsContainer, fullscreenBtn);
  } else {
    controls.appendChild(settingsContainer);
  }
  
  // Get menu elements
  const settingsBtn = settingsContainer.querySelector('[data-plyr="settings"]');
  const mainMenu = settingsContainer.querySelector('[data-menu="main"]');
  const qualityMenu = settingsContainer.querySelector('[data-menu="quality"]');
  const speedMenu = settingsContainer.querySelector('[data-menu="speed"]');
  const qualityMenuItem = settingsContainer.querySelector('[data-menu-item="quality"]');
  const speedMenuItem = settingsContainer.querySelector('[data-menu-item="speed"]');
  const backButtons = settingsContainer.querySelectorAll('[data-menu-back]');
  const qualityButtons = settingsContainer.querySelectorAll('[data-quality]');
  const speedButtons = settingsContainer.querySelectorAll('[data-speed]');
  
  // Toggle main menu
  settingsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isHidden = mainMenu.hasAttribute('hidden');
    if (isHidden) {
      mainMenu.removeAttribute('hidden');
      settingsBtn.setAttribute('aria-expanded', 'true');
    } else {
      closeAllMenus();
    }
  });
  
  // Navigate to quality menu
  qualityMenuItem.addEventListener('click', (e) => {
    e.stopPropagation();
    mainMenu.setAttribute('hidden', '');
    qualityMenu.removeAttribute('hidden');
  });
  
  // Navigate to speed menu
  speedMenuItem.addEventListener('click', (e) => {
    e.stopPropagation();
    mainMenu.setAttribute('hidden', '');
    speedMenu.removeAttribute('hidden');
  });
  
  // Back buttons
  backButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      qualityMenu.setAttribute('hidden', '');
      speedMenu.setAttribute('hidden', '');
      mainMenu.removeAttribute('hidden');
    });
  });
  
  // Handle quality selection
  qualityButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const quality = btn.getAttribute('data-quality');
      
      if (vimeoPlayer) {
        vimeoPlayer.setQuality(quality).then(() => {
          currentQuality = quality;
          
          // Update UI
          qualityButtons.forEach(b => b.setAttribute('aria-checked', 'false'));
          btn.setAttribute('aria-checked', 'true');
          
          // Update main menu value
          const qualityValue = qualityMenuItem.querySelector('.plyr__menu__value');
          qualityValue.textContent = quality === 'auto' ? 'Auto' : quality;
          
          // Close menu
          closeAllMenus();
        }).catch((error) => {
          console.error('Error changing quality:', error);
        });
      }
    });
  });
  
  // Handle speed selection
  speedButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const speed = parseFloat(btn.getAttribute('data-speed'));
      
      if (vimeoPlayer) {
        vimeoPlayer.setPlaybackRate(speed).then(() => {
          currentSpeed = speed;
          
          // Update UI
          speedButtons.forEach(b => b.setAttribute('aria-checked', 'false'));
          btn.setAttribute('aria-checked', 'true');
          
          // Update main menu value
          const speedValue = speedMenuItem.querySelector('.plyr__menu__value');
          speedValue.textContent = btn.textContent.trim();
          
          // Close menu
          closeAllMenus();
        }).catch((error) => {
          console.error('Error changing speed:', error);
        });
      }
    });
  });
  
  // Close all menus
  function closeAllMenus() {
    mainMenu.setAttribute('hidden', '');
    qualityMenu.setAttribute('hidden', '');
    speedMenu.setAttribute('hidden', '');
    settingsBtn.setAttribute('aria-expanded', 'false');
  }
  
  // Close menu when clicking outside
  document.addEventListener('click', () => {
    closeAllMenus();
  });
  
}
