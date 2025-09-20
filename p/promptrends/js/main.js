// Mobile global search toggle
document.addEventListener('DOMContentLoaded', function() {
    const mobileSearchToggle = document.getElementById('mobile-search-toggle');
    const globalSearchBar = document.getElementById('global-search-bar');
    if (mobileSearchToggle && globalSearchBar) {
        mobileSearchToggle.addEventListener('click', function() {
            globalSearchBar.classList.toggle('active');
            if (globalSearchBar.classList.contains('active')) {
                setTimeout(() => {
                    const input = document.getElementById('global-search-input');
                    if (input) input.focus();
                }, 100);
            }
        });
    }
});
// Mobile nav toggle
document.addEventListener('DOMContentLoaded', function() {
    const navToggle = document.getElementById('nav-toggle');
    const navClose = document.getElementById('nav-close');
    const mainNav = document.getElementById('main-nav');
    if (navToggle && navClose && mainNav) {
        navToggle.addEventListener('click', function() {
            mainNav.classList.add('open');
            navToggle.classList.add('hide');
            navClose.classList.add('show');
        });
        navClose.addEventListener('click', function() {
            mainNav.classList.remove('open');
            navClose.classList.remove('show');
            navToggle.classList.remove('hide');
        });
        // Close nav when a link is clicked (for better UX)
        mainNav.querySelectorAll('a.nav-link').forEach(link => {
            link.addEventListener('click', function() {
                mainNav.classList.remove('open');
                navClose.classList.remove('show');
                navToggle.classList.remove('hide');
            });
        });
    }
    // Move nav-toggle, nav-close, and search-toggle into .mobile-header-icons for mobile
    if (window.innerWidth <= 700) {
        const headerContent = document.querySelector('.header-content');
        const navToggleBtn = document.getElementById('nav-toggle');
        const navCloseBtn = document.getElementById('nav-close');
        const searchToggleBtn = document.getElementById('mobile-search-toggle');
        const mobileIcons = document.querySelector('.mobile-header-icons');
        if (headerContent && navToggleBtn && navCloseBtn && searchToggleBtn && mobileIcons) {
            mobileIcons.appendChild(navToggleBtn);
            mobileIcons.appendChild(navCloseBtn);
            mobileIcons.appendChild(searchToggleBtn);
        }
    }
});
// Page Navigation
document.addEventListener('DOMContentLoaded', function() {
    // Scroll position memory per page
    const scrollPositions = {};

    function saveScrollPosition(page) {
        scrollPositions[page] = window.scrollY;
        try {
            localStorage.setItem('scrollPositions', JSON.stringify(scrollPositions));
        } catch (e) {}
    }
    function loadScrollPositions() {
        try {
            const saved = localStorage.getItem('scrollPositions');
            if (saved) {
                const obj = JSON.parse(saved);
                Object.assign(scrollPositions, obj);
            }
        } catch (e) {}
    }
    function restoreScrollPosition(page) {
        // Only restore if previously visited, else scroll to top
        if (Object.prototype.hasOwnProperty.call(scrollPositions, page)) {
            const y = scrollPositions[page] || 0;
            setTimeout(() => {
                // Only restore if content is long enough
                if (document.body.scrollHeight > y + window.innerHeight) {
                    window.scrollTo(0, y);
                } else {
                    window.scrollTo(0, 0);
                    // Clear invalid scroll position
                    delete scrollPositions[page];
                    try { localStorage.setItem('scrollPositions', JSON.stringify(scrollPositions)); } catch (e) {}
                }
            }, 0);
        } else {
            setTimeout(() => window.scrollTo(0, 0), 0);
        }
    }

    function restoreScrollAfterRender(page) {
        // Wait for DOM update, then restore scroll
        setTimeout(() => restoreScrollPosition(page), 0);
    }
    loadScrollPositions();
    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.page');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const pageId = this.getAttribute('data-page');
            // Save scroll position for current page
            const currentPage = document.querySelector('.page.active');
            if (currentPage) saveScrollPosition(currentPage.id);
            // For prompts, also check subpage type
            let hash = '#' + pageId;
            if (pageId === 'prompts') {
                const activeFilter = document.querySelector('.filter-btn.active');
                if (activeFilter) {
                    const type = activeFilter.textContent.trim().toLowerCase();
                    if (type !== 'all') hash += '?type=' + type;
                }
            }
            window.location.hash = hash;
            showPageFromHash();
        });
    });

    // Prompts subpage filter
    const filterButtons = document.querySelectorAll('.filter-btn');
    let currentPrompts = [];
    let currentPromptsFile = 'prompts.json';
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            const type = this.textContent.trim().toLowerCase();
            if (type === 'all') {
                currentPromptsFile = 'prompts.json';
            } else if (type === 'images') {
                currentPromptsFile = 'prompts-image.json';
            } else if (type === 'text') {
                currentPromptsFile = 'prompts-text.json';
            } else if (type === 'video') {
                currentPromptsFile = 'prompts-video.json';
            } else if (type === 'audio') {
                currentPromptsFile = 'prompts-audio.json';
            }
            // Update hash for subpage
            let hash = '#prompts';
            if (type !== 'all') hash += '?type=' + type;
            window.location.hash = hash;
            fetchPrompts(currentPromptsFile);
        });
    });

    // Listen for hash changes (back/forward navigation)
    window.addEventListener('hashchange', function() {
        // Save scroll position for current page before switching
        const currentPage = document.querySelector('.page.active');
        if (currentPage) saveScrollPosition(currentPage.id);
        showPageFromHash();
    });

    function showPageFromHash() {
        let hash = window.location.hash || '#home';
        let [page, param] = hash.replace('#', '').split('?');
        navLinks.forEach(navLink => navLink.classList.remove('active'));
        pages.forEach(pageEl => pageEl.classList.remove('active'));
        // Activate nav link and page
        const nav = document.querySelector(`[data-page="${page}"]`);
    if (nav) nav.classList.add('active');
    const pageDiv = document.getElementById(page);
    if (pageDiv) pageDiv.classList.add('active');
        // Load data for the selected page
        if (page === 'home' || page === 'trending') {
            fetchTrending();
                setTimeout(() => window.scrollTo(0, 0), 0);
            } else if (page === 'prompts') {
            // Set correct filter button
            let type = 'all';
            if (param && param.startsWith('type=')) type = param.split('=')[1];
            filterButtons.forEach(btn => {
                if (btn.textContent.trim().toLowerCase() === type) btn.classList.add('active');
                else btn.classList.remove('active');
            });
            if (type === 'all') {
                currentPromptsFile = 'prompts.json';
            } else if (type === 'images') {
                currentPromptsFile = 'prompts-image.json';
            } else if (type === 'text') {
                currentPromptsFile = 'prompts-text.json';
            } else if (type === 'video') {
                currentPromptsFile = 'prompts-video.json';
            } else if (type === 'audio') {
                currentPromptsFile = 'prompts-audio.json';
            }
                fetch('data/' + currentPromptsFile)
                    .then(response => response.json())
                    .then(data => {
                        currentPrompts = data.prompts;
                        renderPrompts(currentPrompts);
                        restoreScrollPosition(page);
                    });
        } else if (page === 'ai-tools') {
                fetch('data/ai-tools.json')
                    .then(response => response.json())
                    .then(data => {
                        renderAITools(data.aiTools);
                        restoreScrollPosition(page);
                    });
        } else if (page === 'profile') {
                fetch('data/profile.json')
                    .then(response => response.json())
                    .then(data => {
                        renderProfile(data.profile);
                        restoreScrollPosition(page);
                    });
        }
                setTimeout(() => window.scrollTo(0, 0), 0);
    }

    // Hashtag search for prompts
    const promptsPage = document.getElementById('prompts');
    if (promptsPage) {
        let searchBar = document.createElement('input');
        searchBar.type = 'text';
        searchBar.placeholder = 'Search by hashtag (e.g. #AI)';
        searchBar.style = 'margin-bottom:20px;padding:8px;width:100%;max-width:300px;border-radius:5px;border:1px solid #ccc;';
        promptsPage.insertBefore(searchBar, promptsPage.querySelector('.prompts-grid'));
        searchBar.addEventListener('input', function() {
            const val = searchBar.value.trim().toLowerCase();
            if (!val) {
                renderPrompts(currentPrompts);
                return;
            }
            const filtered = currentPrompts.filter(item => (item.hashtags || []).some(tag => tag.toLowerCase().includes(val)));
            renderPrompts(filtered);
        });
    }

    // Global search
    const globalSearchInput = document.getElementById('global-search-input');
    const globalSearchBtn = document.getElementById('global-search-btn');
    const globalSearchClear = document.getElementById('global-search-clear');
    if (globalSearchInput && globalSearchBtn && globalSearchClear) {
        globalSearchBtn.addEventListener('click', handleGlobalSearch);
        globalSearchInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') handleGlobalSearch();
        });
        globalSearchInput.addEventListener('input', function() {
            if (globalSearchInput.value.length > 0) {
                globalSearchClear.style.display = 'block';
            } else {
                globalSearchClear.style.display = 'none';
            }
        });
        globalSearchClear.addEventListener('click', function() {
            globalSearchInput.value = '';
            globalSearchClear.style.display = 'none';
            globalSearchInput.focus();
        });
    }

    function handleGlobalSearch() {
        const query = globalSearchInput.value.trim().toLowerCase();
        if (!query) return;
        // Load all prompts from all prompt JSONs
        Promise.all([
            fetch('data/prompts.json').then(r => r.json()),
            fetch('data/prompts-image.json').then(r => r.json()),
            fetch('data/prompts-text.json').then(r => r.json()),
            fetch('data/prompts-video.json').then(r => r.json()),
            fetch('data/prompts-audio.json').then(r => r.json())
        ]).then(results => {
            let allPrompts = [];
            results.forEach(res => {
                if (res.prompts) allPrompts = allPrompts.concat(res.prompts);
            });
            // Filter by keyword or hashtag
            const filtered = allPrompts.filter(item => {
                const text = [item.title, item.description, item.prompt].join(' ').toLowerCase();
                const hashtags = (item.hashtags || []).join(' ').toLowerCase();
                return text.includes(query) || hashtags.includes(query);
            });
            // Show prompts page and render results
            navLinks.forEach(navLink => navLink.classList.remove('active'));
            pages.forEach(page => page.classList.remove('active'));
            document.querySelector('[data-page="prompts"]').classList.add('active');
            document.getElementById('prompts').classList.add('active');
            renderPrompts(filtered);
        });
    }

    // Initial load: show page from hash or default to home
    showPageFromHash();

    function fetchTrending() {
        fetch('data/trending.json')
            .then(response => response.json())
            .then(data => renderTrending(data.trending));
    }

    function fetchPrompts(file) {
        fetch('data/' + file)
            .then(response => response.json())
            .then(data => {
                currentPrompts = data.prompts;
                renderPrompts(currentPrompts);
            });
    }

    function fetchAITools() {
        fetch('data/ai-tools.json')
            .then(response => response.json())
            .then(data => renderAITools(data.aiTools));
    }

    function fetchProfile() {
        fetch('data/profile.json')
            .then(response => response.json())
            .then(data => renderProfile(data.profile));
    }

    function renderTrending(trending) {
        const trendingGrid = document.querySelector('.trending-grid');
        if (!trendingGrid) return;
        trendingGrid.innerHTML = '';
        trending.forEach(item => {
            const card = document.createElement('div');
            card.className = 'trend-card';
            card.innerHTML = `
                <img src="${item.image}" alt="AI Trend">
                <div class="trend-content">
                    <h3>${item.title}</h3>
                    <p>${item.description}</p>
                    <div class="hashtags">
                        ${item.hashtags.map(tag => `<span class="hashtag">${tag}</span>`).join('')}
                    </div>
                </div>
            `;
            trendingGrid.appendChild(card);
        });
    }

    function renderPrompts(prompts) {
        const promptsGrid = document.querySelector('#prompts .prompts-grid');
        if (!promptsGrid) return;
        promptsGrid.innerHTML = '';
        prompts.forEach((item, idx) => {
            const card = document.createElement('div');
            card.className = 'prompt-card';
            const promptId = `prompt-text-${idx}`;
            card.innerHTML = `
                ${item.image ? `<img src="${item.image}" alt="Prompt output" class="prompt-img prompt-img-clickable">` : ''}
                <div class="prompt-content">
                    <h3>${item.title}</h3>
                    <p>${item.description}</p>
                    <div class="prompt-text" id="${promptId}">${item.prompt}</div>
                    <button class="expand-btn" data-target="${promptId}">Expand</button>
                    <button class="copy-btn" data-target="${promptId}" style="margin:8px 0 0 0;padding:6px 16px;border:none;border-radius:5px;background:var(--primary,#6c63ff);color:#fff;cursor:pointer;">Copy</button>
                    <div class="hashtags">
                        ${item.hashtags ? item.hashtags.map(tag => `<span class="hashtag">${tag}</span>`).join('') : ''}
                    </div>
                </div>
            `;
            promptsGrid.appendChild(card);
        });
        // Add expand/collapse event listeners
        const expandBtns = promptsGrid.querySelectorAll('.expand-btn');
        expandBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const targetId = btn.getAttribute('data-target');
                const promptDiv = document.getElementById(targetId);
                if (promptDiv.classList.contains('expanded')) {
                    promptDiv.classList.remove('expanded');
                    btn.textContent = 'Expand';
                } else {
                    promptDiv.classList.add('expanded');
                    btn.textContent = 'Collapse';
                }
            });
        });
        // Add copy event listeners
        const copyBtns = promptsGrid.querySelectorAll('.copy-btn');
        copyBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const targetId = btn.getAttribute('data-target');
                const text = document.getElementById(targetId).textContent;
                navigator.clipboard.writeText(text).then(() => {
                    btn.textContent = 'Copied!';
                    setTimeout(() => { btn.textContent = 'Copy'; }, 1200);
                });
            });
        });


        // Add image click event listeners for modal popup
        const imgEls = promptsGrid.querySelectorAll('.prompt-img-clickable');
        imgEls.forEach(img => {
            img.style.cursor = 'pointer';
            img.addEventListener('click', function() {
                const modal = document.getElementById('image-modal');
                const modalImg = document.getElementById('modal-img');
                modalImg.src = img.src;
                modal.style.display = 'flex';
            });
        });

        // Always re-attach modal close logic after rendering
        const modal = document.getElementById('image-modal');
        if (modal) {
            // Remove previous listeners by cloning
            const newModal = modal.cloneNode(true);
            modal.parentNode.replaceChild(newModal, modal);
            // Attach close logic
            newModal.addEventListener('click', function(e) {
                if (e.target === newModal || e.target.classList.contains('close-modal')) {
                    newModal.style.display = 'none';
                    var modalImg = document.getElementById('modal-img');
                    if (modalImg) modalImg.src = '';
                }
            });
        }
    }

    // Modal close logic (robust, event delegation)
    document.addEventListener('DOMContentLoaded', function() {
        const modal = document.getElementById('image-modal');
        if (modal) {
            modal.addEventListener('click', function(e) {
                // Close if click is on modal background or close button
                if (e.target === modal || e.target.classList.contains('close-modal')) {
                    modal.style.display = 'none';
                    var modalImg = document.getElementById('modal-img');
                    if (modalImg) modalImg.src = '';
                }
            });
        }
    });

    function renderAITools(aiTools) {
        const aiToolsGrid = document.querySelector('#ai-tools .ai-tools-grid');
        if (!aiToolsGrid) return;
        aiToolsGrid.innerHTML = '';
        aiTools.forEach(tool => {
            const card = document.createElement('div');
            card.className = 'ai-tool-card';
            card.innerHTML = `
                <div class="ai-tool-header">
                    ${tool.image ? `<img src="${tool.image}" alt="${tool.name} logo" style="height:48px;width:auto;display:block;margin-bottom:10px;">` : ''}
                    <h3>${tool.name}</h3>
                    <p>${tool.provider}</p>
                </div>
                <div class="ai-tool-body">
                    <p>${tool.description}</p>
                    <div class="ai-tool-features">
                        ${tool.features.map(f => `<li><i class='fas fa-check-circle'></i> ${f}</li>`).join('')}
                    </div>
                </div>
                <div class="ai-tool-footer">
                    <span>${tool.type}</span>
                    <a href="${tool.url ? tool.url : '#'}" class="btn" target="_blank" rel="noopener">Explore</a>
                </div>
            `;
            aiToolsGrid.appendChild(card);
        });
        restoreScrollAfterRender('ai-tools');
    }

    function renderProfile(profile) {
        // Optionally implement profile rendering if you want to make the profile page dynamic
        // Example: document.querySelector('.profile-header h2').textContent = profile.name;
        restoreScrollAfterRender('profile');
    }
});
