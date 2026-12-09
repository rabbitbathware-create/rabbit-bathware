    let dealerMerchant = null;
    let dealerCart = {};
    let activeAuthMode = 'pin';
    let lastSubmittedOrder = null;
    let activeCategoryFilter = 'all';
    let activeGradeFilter = 'all';
    let currentHeroSlide = 0;
    let heroAutoTimer = null;
    let activeView = 'home';
    let prodPhotoIndices = {};

    function openSearchModal() {
        const modal = document.getElementById('search-modal');
        if (modal) {
            modal.style.display = 'flex';
            setTimeout(() => modal.classList.add('active'), 10);
            const input = document.getElementById('modal-search-input');
            if (input) {
                input.value = '';
                input.focus();
            }
            onModalSearchInput();
        }
    }

    function closeSearchModal(event) {
        if (event && event.target !== event.currentTarget && !event.target.closest('.search-close-btn')) return;
        const modal = document.getElementById('search-modal');
        if (modal) {
            modal.classList.remove('active');
            setTimeout(() => {
                modal.style.display = 'none';
            }, 300);
        }
    }

    let _debouncedModalSearch = null;
    function onModalSearchInput() {
        if (!_debouncedModalSearch) {
            _debouncedModalSearch = (typeof debounce === 'function') ? debounce(_executeModalSearch, 180) : _executeModalSearch;
        }
        const val = document.getElementById('modal-search-input') ? document.getElementById('modal-search-input').value.trim() : '';
        if (!val) {
            const container = document.getElementById('search-results-container');
            if (container) {
                container.innerHTML = `
                    <div class="search-empty-state">
                        <i class="fa-solid fa-box-open" style="font-size: 2rem; color: #cbd5e1; margin-bottom: 0.5rem;"></i>
                        <p>Start typing to search products</p>
                    </div>`;
            }
            return;
        }
        _debouncedModalSearch();
    }

    function _executeModalSearch() {
        const val = document.getElementById('modal-search-input').value.trim().toLowerCase();
        const container = document.getElementById('search-results-container');
        if (!container) return;
        
        if (!val) {
            container.innerHTML = `
                <div class="search-empty-state">
                    <i class="fa-solid fa-box-open" style="font-size: 2rem; color: #cbd5e1; margin-bottom: 0.5rem;"></i>
                    <p>Start typing to search products</p>
                </div>`;
            return;
        }

        const results = (state.products || []).filter(p => 
            p && p.isHidden !== true &&
            (typeof isCategoryVisibleToMerchant === 'function' ? isCategoryVisibleToMerchant(p.category, dealerMerchant) : true) &&
            (typeof isProductGradeAllowed === 'function' ? isProductGradeAllowed(dealerMerchant, p) : (p.grade === 'Premium' || !p.grade)) &&
            ((p.model || '').toLowerCase().includes(val) || 
            (p.category || '').toLowerCase().includes(val) ||
            (p.subcategory || p.subCategory || '').toLowerCase().includes(val) ||
            (p.material || '').toLowerCase().includes(val) ||
            (p.grade || '').toLowerCase().includes(val))
        );

        if (results.length === 0) {
            container.innerHTML = `
                <div class="search-empty-state">
                    <i class="fa-solid fa-magnifying-glass" style="font-size: 2rem; color: #cbd5e1; margin-bottom: 0.5rem;"></i>
                    <p>No products found for "${val}"</p>
                </div>`;
            return;
        }

        container.innerHTML = results.map(p => {
            const varsList = (typeof getProductVariantsList === 'function') ? getProductVariantsList(p) : [];
            const activeVar = varsList.length > 0 ? (varsList.find(v => window.dealerCardVariants && v.id === window.dealerCardVariants[p.id]) || varsList[0]) : null;
            const pricing = dealerMerchant ? getMerchantPricing(dealerMerchant, p, 'pcs', activeVar ? activeVar.id : null) : getMerchantPricing(null, p, 'pcs', activeVar ? activeVar.id : null);
            const imgList = (p.imagesBase64 && p.imagesBase64.length > 0) ? p.imagesBase64 : (p.imageBase64 ? [p.imageBase64] : []);
            let imageHtml = '';
            if (imgList.length > 0) {
                imageHtml = `<img src="${imgList[0]}" class="search-result-img" alt="${p.model}" onclick="event.stopPropagation(); openLightbox('${imgList[0]}', '${p.model} - ${p.colour}')">`;
            } else {
                imageHtml = `<div class="search-result-img" style="display:flex; align-items:center; justify-content:center; background:#f1f5f9;"><i class="fa-solid fa-image" style="color:#94a3b8"></i></div>`;
            }

            const allowedGrades = (typeof getMerchantAllowedGrades === 'function')
                ? getMerchantAllowedGrades(dealerMerchant)
                : ['Premium'];
            const hasMultiGrades = (allowedGrades.length > 1);

            const gradeBadge = (() => {
                const g = p.grade || 'Premium';
                if (!hasMultiGrades && g === 'Premium') return '';
                if (g === 'Commercial') return `<span style="font-size:0.65rem; color:#dc2626; background:#fee2e2; border:1px solid #fca5a5; border-radius:3px; padding:1px 4px; font-weight:700;">🔻 Commercial</span>`;
                if (g === 'STD') return `<span style="font-size:0.65rem; color:#c2410c; background:#ffedd5; border:1px solid #fdba74; border-radius:3px; padding:1px 4px; font-weight:700;">🔸 STD</span>`;
                if (g === 'ROK') return `<span style="font-size:0.65rem; color:#16a34a; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:3px; padding:1px 4px; font-weight:700;">🔹 ROK</span>`;
                return `<span style="font-size:0.65rem; color:#1d4ed8; background:#eff6ff; border:1px solid #bfdbfe; border-radius:3px; padding:1px 4px; font-weight:700;">⭐ Premium</span>`;
            })();
            const materialText = p.material ? `${p.material} | ` : '';

            return `
            <div class="search-result-item" onclick="closeSearchModal(); switchDealerView('products'); filterDealerCategory('${p.category}'); scrollProductIntoView('${p.id}');">
                ${imageHtml}
                <div class="search-result-details">
                    <div class="search-result-title">${p.model}</div>
                    <div class="search-result-meta" style="display:flex; align-items:center; gap:0.35rem; flex-wrap:wrap; margin:2px 0;">
                        ${gradeBadge}
                        <span>${p.category} ${p.subcategory ? `> ${p.subcategory}` : ''} | ${materialText}${p.colour}</span>
                        ${(typeof isProductAsPerOrder === 'function' && isProductAsPerOrder(p)) ? `<span style="display:inline-block; margin-left:4px; color:#2563eb; background:#eff6ff; border:1px solid #bfdbfe; border-radius:3px; padding:1px 4px; font-size:0.65rem; font-weight:700;">📦 As Per Order</span>` : ''}
                    </div>
                    <div class="search-result-price">₹${pricing.price.toLocaleString('en-IN')}</div>
                </div>
                <div class="search-result-action">
                    <button class="btn btn-primary" style="padding:0.4rem 0.8rem; font-size:0.8rem; border-radius:6px; min-height:36px;" onclick="event.stopPropagation(); dealerQtyChange('${p.id}', 1);"><i class="fa-solid fa-plus"></i> Add</button>
                </div>
            </div>`;
        }).join('');
    }

    function scrollProductIntoView(prodId) {
        setTimeout(() => {
            const card = document.getElementById(`dcard-${prodId}`);
            if (card) {
                card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                card.style.outline = '3px solid #3b82f6';
                setTimeout(() => card.style.outline = 'none', 2000);
            }
        }, 200);
    }

    function switchAmazonSlide(prodId, index) {
        let p = (state.products || []).find(x => x.id === prodId);
        let offer = null;
        if (!p) {
            const cleanId = prodId.replace('offer:', '');
            offer = (state.offers || []).find(x => x.id === prodId || x.id === cleanId);
            if (offer) {
                p = (state.products || []).find(x => x.id === offer.productId) || {};
            }
        }
        const imgList = (offer && offer.imagesBase64 && offer.imagesBase64.length > 0)
            ? offer.imagesBase64
            : (offer && offer.image ? [offer.image] : [])
                .concat(p && p.imagesBase64 && p.imagesBase64.length > 0 ? p.imagesBase64 : (p && p.imageBase64 ? [p.imageBase64] : []))
                .filter(Boolean);
        if (imgList.length === 0) return;

        prodPhotoIndices[prodId] = index;
        const mainImg = document.getElementById(`main-img-${prodId}`);
        if (mainImg) {
            mainImg.src = imgList[index];
        }

        const dotsContainer = document.getElementById(`amz-dots-${prodId}`);
        if (dotsContainer) {
            const dots = dotsContainer.querySelectorAll('.amazon-slider-dot');
            dots.forEach((d, idx) => {
                if (idx === index) d.classList.add('active');
                else d.classList.remove('active');
            });
        }
    }

    function navAmazonSlide(prodId, dir) {
        let p = (state.products || []).find(x => x.id === prodId);
        let offer = null;
        if (!p) {
            const cleanId = prodId.replace('offer:', '');
            offer = (state.offers || []).find(x => x.id === prodId || x.id === cleanId);
            if (offer) {
                p = (state.products || []).find(x => x.id === offer.productId) || {};
            }
        }
        const imgList = (offer && offer.imagesBase64 && offer.imagesBase64.length > 0)
            ? offer.imagesBase64
            : (offer && offer.image ? [offer.image] : [])
                .concat(p && p.imagesBase64 && p.imagesBase64.length > 0 ? p.imagesBase64 : (p && p.imageBase64 ? [p.imageBase64] : []))
                .filter(Boolean);
        if (imgList.length <= 1) return;

        let currentIdx = prodPhotoIndices[prodId] || 0;
        currentIdx = (currentIdx + dir + imgList.length) % imgList.length;
        switchAmazonSlide(prodId, currentIdx);
    }

    // Robust Mobile Touch Swipe gesture support for product photos
    let prodTouchStartX = 0;
    let prodTouchStartY = 0;
    let prodTouchLastX = 0;
    let prodTouchLastY = 0;
    let prodTouchCardId = null;
    let prodTouchIsHorizontal = false;

    function handleProdTouchStart(e) {
        if (!e.touches || !e.touches[0]) return;
        const card = e.target.closest('.dealer-prod-card');
        if (!card) return;
        const pId = card.id ? card.id.replace('dcard-', '') : null;
        if (!pId) return;

        const touch = e.touches[0];
        prodTouchStartX = touch.clientX;
        prodTouchStartY = touch.clientY;
        prodTouchLastX = touch.clientX;
        prodTouchLastY = touch.clientY;
        prodTouchCardId = pId;
        prodTouchIsHorizontal = false;
    }

    function handleProdTouchMove(e) {
        if (!prodTouchCardId || !e.touches || !e.touches[0]) return;
        const touch = e.touches[0];
        prodTouchLastX = touch.clientX;
        prodTouchLastY = touch.clientY;

        const dx = touch.clientX - prodTouchStartX;
        const dy = touch.clientY - prodTouchStartY;

        // If user is swiping horizontally across the photo, claim the gesture and prevent vertical scroll cancel
        if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 6) {
            prodTouchIsHorizontal = true;
            if (e.cancelable) {
                e.preventDefault();
            }
        }
    }

    function handleProdTouchEnd(e) {
        if (!prodTouchCardId) return;
        const pId = prodTouchCardId;
        prodTouchCardId = null;

        const endX = (e.changedTouches && e.changedTouches[0]) ? e.changedTouches[0].clientX : prodTouchLastX;
        const endY = (e.changedTouches && e.changedTouches[0]) ? e.changedTouches[0].clientY : prodTouchLastY;

        const dx = endX - prodTouchStartX;
        const dy = endY - prodTouchStartY;

        // Threshold of 20px delta on mobile cards
        if (Math.abs(dx) >= 20 && (Math.abs(dx) > Math.abs(dy) * 0.6 || prodTouchIsHorizontal)) {
            window._ignoreGalleryClickUntil = Date.now() + 500;
            if (dx < 0) {
                navAmazonSlide(pId, 1);
            } else {
                navAmazonSlide(pId, -1);
            }
        }
    }

    document.addEventListener('touchstart', handleProdTouchStart, { passive: true });
    document.addEventListener('touchmove', handleProdTouchMove, { passive: false });
    document.addEventListener('touchend', handleProdTouchEnd, { passive: true });
    document.addEventListener('touchcancel', handleProdTouchEnd, { passive: true });

    function onDealerIdInput() {
        const val = document.getElementById('dealer-login-id').value.trim();
        const banner = document.getElementById('merchant-welcome-banner');
        const lockedBox = document.getElementById('dealer-locked-box');
        const pinInput = document.getElementById('dealer-pin-input');
        const loginBtn = document.getElementById('btn-dealer-login');
        const errEl = document.getElementById('dealer-pin-error-msg');
        
        if (errEl) errEl.style.display = 'none';
        
        if (val.length >= 3) {
            const m = findDealerMerchant(val);
            if (m) {
                if (document.getElementById('banner-merch-name')) document.getElementById('banner-merch-name').textContent = m.name;
                if (document.getElementById('banner-merch-addr')) document.getElementById('banner-merch-addr').textContent = m.address || '';
                if (document.getElementById('banner-merch-phone')) document.getElementById('banner-merch-phone').textContent = '+' + m.phone;
                if (banner) banner.style.display = 'block';

                if (m.isLocked === true || (m.failedAttempts || 0) >= 5) {
                    if (lockedBox) lockedBox.style.display = 'block';
                    if (pinInput) pinInput.disabled = true;
                    if (loginBtn) loginBtn.disabled = true;
                } else {
                    if (lockedBox) lockedBox.style.display = 'none';
                    if (pinInput) pinInput.disabled = false;
                    if (loginBtn) loginBtn.disabled = false;
                }
                return;
            }
        }
        if (banner) banner.style.display = 'none';
        if (lockedBox) lockedBox.style.display = 'none';
        if (pinInput) pinInput.disabled = false;
        if (loginBtn) loginBtn.disabled = false;
    }


    function switchDealerView(view) {
        if (view === 'offers') {
            if (!dealerMerchant) {
                alert("Please log in with your dealer account to view special offers.");
                openDealerLoginModal();
                return;
            }
            if (dealerMerchant.allowOffers !== true) {
                alert("Special bulk offers are currently not enabled for your account. Please contact admin.");
                return;
            }
            renderDealerOffers();
        }

        activeView = view;
        document.querySelectorAll('.kowf-nav-link').forEach(l => l.classList.remove('active'));
        const activeLink = document.getElementById(`nav-btn-${view}`);
        if (activeLink) activeLink.classList.add('active');

        document.getElementById('view-home').style.display = (view === 'home') ? 'block' : 'none';
        document.getElementById('view-products').style.display = (view === 'products') ? 'block' : 'none';
        document.getElementById('view-about').style.display = (view === 'about') ? 'block' : 'none';
        const offersViewEl = document.getElementById('view-offers');
        if (offersViewEl) offersViewEl.style.display = (view === 'offers') ? 'block' : 'none';

        if (view === 'home') {
            renderHeroSlider();
            renderHomeCategoryCards();
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function openMobileDrawer() {
        document.getElementById('mobile-nav-drawer').classList.add('open');
    }
    function closeMobileDrawer(e) {
        if (e && e.target !== e.currentTarget && !e.target.closest('.mobile-drawer-header button')) return;
        document.getElementById('mobile-nav-drawer').classList.remove('open');
    }

    function handleUserIconClick() {
        if (dealerMerchant) {
            openProfileModal();
        } else {
            openDealerLoginModal();
        }
    }

    function renderHeroSlider() {
        const track = document.getElementById('kowf-slider-track');
        const dots = document.getElementById('kowf-slider-dots');
        const prevBtn = document.querySelector('.kowf-slider-arrow.left');
        const nextBtn = document.querySelector('.kowf-slider-arrow.right');
        if (!track || !dots) return;

        let banners = (state.homeBanners && state.homeBanners.length > 0) ? state.homeBanners : DEFAULT_HOME_BANNERS;
        
        // If there are custom banners with images, ignore the empty default placeholder text slides
        const hasCustomWithImage = banners.some(b => b && (b.imageUrl || b.mobileImageUrl));
        if (hasCustomWithImage) {
            const filtered = banners.filter(b => b && (b.imageUrl || b.mobileImageUrl || (b.title && b.id !== 'banner-1' && b.id !== 'banner-2' && b.id !== 'banner-3')));
            if (filtered.length > 0) banners = filtered;
        }

        track.innerHTML = '';
        dots.innerHTML = '';

        const isMobileScreen = (window.innerWidth <= 768);
        banners.forEach((b, idx) => {
            const slide = document.createElement('div');
            slide.className = 'kowf-slide';
            
            const activeImg = (isMobileScreen && b.mobileImageUrl) ? b.mobileImageUrl : (b.imageUrl || b.mobileImageUrl);
            if (activeImg) {
                slide.classList.add('has-image');
                slide.style.background = 'transparent';
                slide.style.backgroundImage = `url('${activeImg}')`;
                slide.style.backgroundSize = 'cover';
                slide.style.backgroundPosition = 'center';
                slide.style.backgroundRepeat = 'no-repeat';
            } else {
                slide.style.background = b.bgGradient || '#0e254f';
            }

            const hasTitle = Boolean(b.title && b.title.trim());
            const hasSubtitle = Boolean(b.subtitle && b.subtitle.trim());

            if (activeImg && !hasTitle && !hasSubtitle) {
                // Pure image banner: clear original photo with no text obstruction
                slide.innerHTML = '';
                slide.style.cursor = 'pointer';
                slide.onclick = () => switchDealerView(b.btnTarget || 'products');
            } else {
                slide.innerHTML = `
                    <div class="kowf-slide-content">
                        ${b.tag ? `<div class="kowf-slide-tag"><i class="fa-solid fa-gem"></i> ${b.tag}</div>` : ''}
                        ${hasTitle ? `<h1 class="kowf-slide-title">${b.title}</h1>` : ''}
                        ${hasSubtitle ? `<p class="kowf-slide-subtitle">${b.subtitle}</p>` : ''}
                        <button class="kowf-slide-btn" onclick="switchDealerView('${b.btnTarget || 'products'}')">
                            ${b.btnText || 'Explore Catalog'} &nbsp;<i class="fa-solid fa-arrow-right"></i>
                        </button>
                    </div>
                `;
            }
            track.appendChild(slide);

            const dot = document.createElement('span');
            dot.className = `kowf-slider-dot ${idx === 0 ? 'active' : ''}`;
            dot.onclick = () => goToHeroSlide(idx);
            dots.appendChild(dot);
        });

        currentHeroSlide = 0;
        updateSliderPosition();

        if (banners.length <= 1) {
            if (prevBtn) prevBtn.style.display = 'none';
            if (nextBtn) nextBtn.style.display = 'none';
            if (dots) dots.style.display = 'none';
            if (heroAutoTimer) clearInterval(heroAutoTimer);
        } else {
            if (prevBtn) prevBtn.style.display = 'flex';
            if (nextBtn) nextBtn.style.display = 'flex';
            if (dots) dots.style.display = 'flex';
            startHeroAutoPlay();
        }

        // Hero Slider Touch Swipe for Mobile
        const heroWrap = document.getElementById('kowf-hero-wrap');
        if (heroWrap && !heroWrap._touchAttached) {
            heroWrap._touchAttached = true;
            let heroStartX = 0;
            let heroStartY = 0;
            let heroMoved = false;

            heroWrap.addEventListener('touchstart', (e) => {
                heroStartX = e.touches[0].clientX;
                heroStartY = e.touches[0].clientY;
                heroMoved = false;
                if (heroAutoTimer) clearInterval(heroAutoTimer);
            }, { passive: true });

            heroWrap.addEventListener('touchmove', (e) => {
                const dx = e.touches[0].clientX - heroStartX;
                const dy = e.touches[0].clientY - heroStartY;
                if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
                    heroMoved = true;
                }
            }, { passive: true });

            heroWrap.addEventListener('touchend', (e) => {
                if (heroMoved) {
                    const dx = e.changedTouches[0].clientX - heroStartX;
                    const dy = e.changedTouches[0].clientY - heroStartY;
                    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
                        if (dx < 0) {
                            nextHeroSlide();
                        } else {
                            prevHeroSlide();
                        }
                    }
                }
                startHeroAutoPlay();
            }, { passive: true });
        }
    }

    if (!window.heroSliderResizeAttached) {
        window.heroSliderResizeAttached = true;
        window.addEventListener('resize', () => {
            if (document.getElementById('view-home') && document.getElementById('view-home').style.display !== 'none') {
                renderHeroSlider();
            }
        });
    }

    function goToHeroSlide(idx) {
        const banners = (state.homeBanners && state.homeBanners.length > 0) ? state.homeBanners : DEFAULT_HOME_BANNERS;
        currentHeroSlide = (idx + banners.length) % banners.length;
        updateSliderPosition();
    }
    function nextHeroSlide() { goToHeroSlide(currentHeroSlide + 1); }
    function prevHeroSlide() { goToHeroSlide(currentHeroSlide - 1); }

    function updateSliderPosition() {
        const track = document.getElementById('kowf-slider-track');
        if (track) track.style.transform = `translateX(-${currentHeroSlide * 100}%)`;
        
        const dots = document.querySelectorAll('.kowf-slider-dot');
        dots.forEach((d, idx) => {
            if (idx === currentHeroSlide) d.classList.add('active');
            else d.classList.remove('active');
        });
    }

    function startHeroAutoPlay() {
        if (heroAutoTimer) clearInterval(heroAutoTimer);
        heroAutoTimer = setInterval(() => { nextHeroSlide(); }, 6000);
    }

    function onReqWhatsAppChange() {
        if (document.getElementById('req-same-phone').checked) {
            document.getElementById('req-calling-phone').value = document.getElementById('req-whatsapp').value;
        }
    }

    function onReqSamePhoneChange() {
        const isSame = document.getElementById('req-same-phone').checked;
        const callInput = document.getElementById('req-calling-phone');
        if (isSame) {
            callInput.value = document.getElementById('req-whatsapp').value;
            callInput.style.display = 'none';
        } else {
            callInput.style.display = 'block';
            callInput.focus();
        }
    }

    function submitNewDealerRequest(e) {
        e.preventDefault();
        if (!state || !Array.isArray(state.merchants) || state.merchants.length === 0) {
            if (typeof loadState === 'function') loadState();
        }

        const shopName = document.getElementById('req-shop-name').value.trim();
        const ownerName = document.getElementById('req-owner-name').value.trim();
        const city = document.getElementById('req-city').value.trim();
        const pincode = document.getElementById('req-pincode').value.trim();
        const whatsapp = document.getElementById('req-whatsapp').value.trim();
        const callingPhone = document.getElementById('req-same-phone').checked ? whatsapp : (document.getElementById('req-calling-phone').value.trim() || whatsapp);
        const gst = document.getElementById('req-gst').value.trim();
        const remarks = document.getElementById('req-remarks').value.trim();

        if (!shopName || !ownerName || !city || !pincode || !whatsapp) {
            alert('Please fill all required fields.');
            return;
        }

        // Phone normalization: extract last 10 digits
        function extract10Digits(num) {
            if (!num) return '';
            const digits = String(num).replace(/\D/g, '');
            return digits.length >= 10 ? digits.slice(-10) : digits;
        }

        const wa10 = extract10Digits(whatsapp);
        const call10 = extract10Digits(callingPhone);

        if (!wa10 || wa10.length !== 10) {
            alert('Please enter a valid 10-digit WhatsApp number.');
            return;
        }

        // 1. Check if number already belongs to an approved dealer (Merchant)
        const existingMerchant = (state.merchants || []).find(m => {
            if (!m) return false;
            const mPhone = extract10Digits(m.phone || m.whatsapp || '');
            return (wa10 && mPhone === wa10) || (call10 && mPhone === call10);
        });

        if (existingMerchant) {
            alert(`This mobile number (+91 ${wa10}) is already registered as an authorized dealer ("${existingMerchant.name || existingMerchant.shopName || ''}").\n\nPlease click on 'Dealer Login' to access your account via PIN or OTP.`);
            closeModal('new-dealer-modal');
            openDealerLoginModal();
            const idInput = document.getElementById('dealer-login-id');
            if (idInput) {
                idInput.value = wa10;
                idInput.focus();
            }
            return;
        }

        // 2. Check if registration request already submitted with this number
        const existingReq = (state.dealerRequests || []).find(r => {
            if (!r) return false;
            const rWa = extract10Digits(r.whatsapp || '');
            const rCall = extract10Digits(r.callingPhone || '');
            return (wa10 && (rWa === wa10 || rCall === wa10)) ||
                   (call10 && (rWa === call10 || rCall === call10));
        });

        let localSubmittedPhones = [];
        try {
            localSubmittedPhones = JSON.parse(localStorage.getItem('bms_submitted_dealer_phones') || '[]');
        } catch (err) {
            localSubmittedPhones = [];
        }

        const alreadyLocallySubmitted = localSubmittedPhones.includes(wa10) || (call10 && localSubmittedPhones.includes(call10));

        if (existingReq) {
            const reqShop = (existingReq && existingReq.shopName) ? ` ("${existingReq.shopName}")` : '';
            alert(`A dealer registration request has already been submitted for this mobile number (+91 ${wa10})${reqShop}.\n\nOur team is currently verifying your business details and area authorization.\nDuplicate registration is not required. Please wait for our team to contact you, or reach out to our helpline for assistance.`);
            return;
        }

        const cartEntries = Object.entries(dealerCart);
        const inquiryItems = cartEntries.map(([cartKey, qty]) => {
            const parsed = (typeof parseCartKey === 'function') ? parseCartKey(cartKey) : { prodId: cartKey, variantId: null };
            const p = state.products.find(x => x.id === parsed.prodId);
            const v = (p && parsed.variantId && typeof getProductVariant === 'function') ? getProductVariant(p, parsed.variantId) : null;
            return {
                productId: parsed.prodId,
                variantId: v ? v.id : null,
                variantName: v ? v.name : '',
                model: p ? (v ? `${p.model} [${v.name}]` : p.model) : 'Item',
                grade: p ? p.grade : '',
                colour: p ? p.colour : '',
                qty: qty
            };
        });

        const reqLatVal = document.getElementById('req-lat') ? parseFloat(document.getElementById('req-lat').value) : NaN;
        const reqLngVal = document.getElementById('req-lng') ? parseFloat(document.getElementById('req-lng').value) : NaN;

        if (!state.dealerRequests) state.dealerRequests = [];
        const newReq = {
            id: "req-" + Date.now(),
            shopName: shopName,
            ownerName: ownerName,
            city: city,
            pincode: pincode,
            whatsapp: whatsapp,
            callingPhone: callingPhone,
            gst: gst,
            remarks: remarks,
            lat: (!isNaN(reqLatVal) && reqLatVal !== 0) ? reqLatVal : undefined,
            lng: (!isNaN(reqLngVal) && reqLngVal !== 0) ? reqLngVal : undefined,
            date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' }),
            cartItems: inquiryItems
        };

        if (typeof cloudSubmitDealerRequest === 'function') {
            cloudSubmitDealerRequest(newReq);
        } else {
            state.dealerRequests.push(newReq);
            saveState();
        }

        // Remember submitted phone locally
        if (!localSubmittedPhones.includes(wa10)) {
            localSubmittedPhones.push(wa10);
            try {
                localStorage.setItem('bms_submitted_dealer_phones', JSON.stringify(localSubmittedPhones));
            } catch (e) {}
        }

        let msg = `*🆕 NEW DEALER REGISTRATION & ORDER INQUIRY*\n`;
        msg += `-----------------------------\n`;
        msg += `*Shop / Firm:* ${shopName}\n`;
        msg += `*Owner / Contact:* ${ownerName}\n`;
        msg += `*City / Village:* ${city}\n`;
        msg += `*Area PIN Code:* ${pincode}\n`;
        msg += `*WhatsApp:* +91 ${whatsapp}\n`;
        if (callingPhone && callingPhone !== whatsapp) msg += `*Calling No:* +91 ${callingPhone}\n`;
        if (gst) msg += `*GST No:* ${gst}\n`;
        if (remarks) msg += `*Remarks:* ${remarks}\n`;

        if (inquiryItems.length > 0) {
            msg += `-----------------------------\n*Inquiry Products (${inquiryItems.reduce((s, i) => s + i.qty, 0)} pcs):*\n`;
            inquiryItems.forEach(i => {
                msg += `- ${i.model} (${i.grade}/${i.colour}) × ${i.qty} pcs\n`;
            });
        }
        msg += `-----------------------------\n_Sent via Rabbit World Portal_`;

        const adminWA = (state.settings && state.settings.adminWA) ? state.settings.adminWA : "919876543210";
        window.open(`https://api.whatsapp.com/send?phone=${adminWA}&text=${encodeURIComponent(msg)}`, '_blank');

        closeModal('new-dealer-modal');
        alert(`🎉 Thank you, ${ownerName}!\nYour Dealer Registration Request has been sent via WhatsApp.\nOur team will review your area and contact you shortly.`);
    }

    function openDealerLoginModal() {
        const errEl = document.getElementById('dealer-pin-error-msg');
        if (errEl) errEl.style.display = 'none';
        const pinInput = document.getElementById('dealer-pin-input');
        if (pinInput) {
            pinInput.value = '';
            pinInput.disabled = false;
        }
        const loginBtn = document.getElementById('btn-dealer-login');
        if (loginBtn) loginBtn.disabled = false;
        const lockedBox = document.getElementById('dealer-locked-box');
        if (lockedBox) lockedBox.style.display = 'none';
        openModal('dealer-auth-modal');
        setTimeout(() => {
            const idInput = document.getElementById('dealer-login-id');
            if (idInput && !idInput.value) idInput.focus();
            else if (pinInput) pinInput.focus();
        }, 100);
    }
    window.openDealerLoginModal = openDealerLoginModal;

    function findDealerMerchant(inputVal) {
        if (!inputVal) return null;
        if (!state || !Array.isArray(state.merchants) || state.merchants.length === 0) {
            if (typeof loadState === 'function') loadState();
        }
        const cleanInput = inputVal.trim().toLowerCase();
        const digitsOnly = inputVal.replace(/\D/g, '');
        
        return (state.merchants || []).find(m => {
            if (!m) return false;
            if (m.uid && m.uid.toLowerCase() === cleanInput) return true;
            if (m.id && m.id.toLowerCase() === cleanInput) return true;
            const mDigits = (m.phone || '').replace(/\D/g, '');
            if (digitsOnly && mDigits) {
                if (mDigits === digitsOnly) return true;
                if (mDigits.endsWith(digitsOnly) && digitsOnly.length >= 10) return true;
                if (digitsOnly.endsWith(mDigits) && mDigits.length >= 10) return true;
            }
            return false;
        });
    }

    function dealerLoginViaPIN() {
        const idInput = document.getElementById('dealer-login-id');
        const pinInput = document.getElementById('dealer-pin-input');
        const errEl = document.getElementById('dealer-pin-error-msg');
        const lockedBox = document.getElementById('dealer-locked-box');
        const loginBtn = document.getElementById('btn-dealer-login');

        const idVal = idInput ? idInput.value.trim() : '';
        const pinVal = pinInput ? pinInput.value.trim() : '';

        if (!idVal) {
            alert('Please enter your Registered Mobile Number or Dealer UID.');
            if (idInput) idInput.focus();
            return;
        }

        const merchant = findDealerMerchant(idVal);
        if (!merchant) {
            alert(`❌ Dealer account not found for "${idVal}".\nPlease enter your registered 10-digit mobile number or Dealer UID (e.g. MEH811).\nNote: Login by shop or owner name is not supported.`);
            return;
        }

        // Check if account is locked
        if (merchant.isLocked === true || (merchant.failedAttempts || 0) >= 5) {
            if (lockedBox) lockedBox.style.display = 'block';
            if (pinInput) pinInput.disabled = true;
            if (loginBtn) loginBtn.disabled = true;
            if (errEl) {
                errEl.innerHTML = `<i class="fa-solid fa-shield-halved"></i> <b>Account Locked!</b> 5 incorrect attempts made. Contact Admin to reset.`;
                errEl.style.display = 'block';
            }
            alert(`🔒 Account Locked!\n\nThis account (${merchant.name}) is locked due to 5 consecutive incorrect PIN attempts.\n\nPlease click "Request PIN Reset on WhatsApp" to contact Admin.`);
            return;
        }

        if (!pinVal) {
            alert('Please enter your 6-digit Security PIN.');
            if (pinInput) pinInput.focus();
            return;
        }
        if (pinVal.length !== 6 || !/^\d{6}$/.test(pinVal)) {
            alert('Security PIN must be exactly 6 digits.');
            if (pinInput) pinInput.focus();
            return;
        }

        if (merchant.isSuspended) {
            alert('Your dealer portal account has been temporarily suspended by management. Please contact Rabbit Bathware support.');
            return;
        }

        const correctPin = String(merchant.pin || '').trim();
        if (correctPin && pinVal === correctPin) {
            // SUCCESS: Reset failed attempts counter
            merchant.failedAttempts = 0;
            merchant.isLocked = false;
            merchant.lastLoginAt = Date.now();
            if (typeof cloudUpdateMerchantFields === 'function') {
                cloudUpdateMerchantFields(merchant.id, { failedAttempts: 0, isLocked: false, lastLoginAt: merchant.lastLoginAt });
            } else {
                saveState();
            }

            dealerMerchant = merchant;
            sessionStorage.setItem("bms_dealer_session", merchant.id);
            if (typeof recordDealerActivity === 'function') { recordDealerActivity(merchant.id, 'visit', { title: 'Dealer Login via PIN', description: 'Logged into portal with 6-digit PIN' }); }
            closeModal('dealer-auth-modal');
            updateTopBarAuth();
            renderCategoryPills();
            renderDealerGradePills();
            renderDealerCatalog();
            renderDealerCart();
            alert(`🎉 Welcome back, ${merchant.name}!\nYour custom wholesale rates and permitted quality tiers are now active.`);
        } else {
            // INCORRECT PIN: Increment failed counter
            merchant.failedAttempts = (merchant.failedAttempts || 0) + 1;
            const remaining = 5 - merchant.failedAttempts;

            if (remaining > 0) {
                if (typeof cloudUpdateMerchantFields === 'function') {
                    cloudUpdateMerchantFields(merchant.id, { failedAttempts: merchant.failedAttempts });
                } else {
                    saveState();
                }

                if (errEl) {
                    errEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Incorrect PIN! <b>${remaining} attempt(s) remaining</b> before security lockout.`;
                    errEl.style.display = 'block';
                }
                alert(`❌ Incorrect Security PIN!\n\nYou have ${remaining} attempt(s) remaining before your account gets locked for security.\n\nIf you forgot your PIN, click "Forgot PIN?".`);
                if (pinInput) {
                    pinInput.value = '';
                    pinInput.focus();
                }
            } else {
                // 5th failed attempt -> LOCK ACCOUNT
                merchant.isLocked = true;
                merchant.failedAttempts = 5;
                merchant.lockedAt = Date.now();
                if (typeof cloudUpdateMerchantFields === 'function') {
                    cloudUpdateMerchantFields(merchant.id, { isLocked: true, failedAttempts: 5, lockedAt: merchant.lockedAt });
                } else {
                    saveState();
                }

                if (errEl) {
                    errEl.innerHTML = `<i class="fa-solid fa-shield-halved"></i> <b>Account Locked!</b> 5 incorrect attempts made. Contact Admin to reset.`;
                    errEl.style.display = 'block';
                }
                if (lockedBox) lockedBox.style.display = 'block';
                if (pinInput) {
                    pinInput.value = '';
                    pinInput.disabled = true;
                }
                if (loginBtn) loginBtn.disabled = true;

                alert(`🔒 Account Locked for Security!\n\n5 consecutive incorrect PIN attempts were made.\nTo protect your pricing and confidential orders, this account is locked.\n\nPlease contact Company Admin on WhatsApp to unlock and reset your PIN.`);
            }
        }
    }
    window.dealerLoginViaPIN = dealerLoginViaPIN;

    function handleForgotPin() {
        const idInput = document.getElementById('dealer-login-id');
        const idVal = idInput ? idInput.value.trim() : '';
        if (!idVal) {
            alert('Please enter your 10-digit registered Mobile Number or Dealer UID first.');
            if (idInput) idInput.focus();
            return;
        }
        const m = findDealerMerchant(idVal);
        const firmName = m ? m.name : 'Dealer Account';
        const phone = m ? m.phone : idVal;
        const uid = (m && m.uid) ? m.uid : idVal;

        const adminWA = (state.settings && state.settings.adminWA) ? state.settings.adminWA.replace(/\D/g, '') : "919876543210";
        const msg = `🔒 *RABBIT WORLD — PIN RESET REQUEST*\n` +
                    `-----------------------------------------\n` +
                    `*Dealer / Firm:* ${firmName}\n` +
                    `*Mobile No.:* ${phone}\n` +
                    `*Dealer UID:* ${uid}\n` +
                    `*Reason:* Forgot PIN / 5 Failed Attempts\n` +
                    `-----------------------------------------\n` +
                    `Hello Admin, please provide or reset my 6-digit login PIN for the Rabbit Bathware Dealer Portal.`;

        window.open(`https://api.whatsapp.com/send?phone=${adminWA}&text=${encodeURIComponent(msg)}`, '_blank');
        alert(`WhatsApp opened to contact Company Admin!\n\nAdmin will verify your firm (${firmName}) and send your 6-digit PIN on WhatsApp.`);
    }
    window.handleForgotPin = handleForgotPin;

    function dealerLogout() {
        dealerMerchant = null;
        sessionStorage.removeItem("bms_dealer_session");
        dealerCart = {};
        activeGradeFilter = 'all';
        localStorage.removeItem("bms_dealer_cart");
        if (activeView === 'offers') {
            switchDealerView('home');
        }
        updateTopBarAuth();
        renderCategoryPills();
        renderDealerGradePills();
        renderDealerCatalog();
        renderDealerCart();
        closeModal('profile-modal');
        alert('You have logged out of your dealer account.');
    }

    function openProfileModal() {
        if (!dealerMerchant) {
            openDealerLoginModal();
            return;
        }
        const nameEl = document.getElementById('profile-modal-name');
        const addrEl = document.getElementById('profile-modal-address');
        const phoneEl = document.getElementById('profile-modal-phone');

        if (nameEl) nameEl.textContent = dealerMerchant.name || 'N/A';
        if (addrEl) addrEl.textContent = dealerMerchant.address || 'N/A';
        if (phoneEl) phoneEl.textContent = 'Ph: ' + (dealerMerchant.phone || 'N/A');

        openModal('profile-modal');
    }
    window.openProfileModal = openProfileModal;

    function openShopProfileModal() {
        if (!dealerMerchant) {
            openDealerLoginModal();
            return;
        }

        // Fill all dealer profile fields
        const uidEl = document.getElementById('dsp-uid');
        const firmEl = document.getElementById('dsp-firm-name');
        const ownerEl = document.getElementById('dsp-owner-name');
        const waEl = document.getElementById('dsp-whatsapp');
        const callingEl = document.getElementById('dsp-calling');
        const cityEl = document.getElementById('dsp-city');
        const pinEl = document.getElementById('dsp-pincode');
        const addrEl = document.getElementById('dsp-full-address');
        const gstEl = document.getElementById('dsp-gst');
        const gstBadge = document.getElementById('dsp-gst-badge');
        const territoryBadge = document.getElementById('dsp-territory-badge');

        if (uidEl) uidEl.textContent = dealerMerchant.uid || dealerMerchant.id || 'N/A';
        if (firmEl) firmEl.textContent = dealerMerchant.name || dealerMerchant.shopName || 'N/A';
        if (ownerEl) ownerEl.textContent = dealerMerchant.ownerName || 'Authorized Partner';
        if (waEl) waEl.textContent = dealerMerchant.phone ? ('+91 ' + dealerMerchant.phone) : 'N/A';
        if (callingEl) callingEl.textContent = dealerMerchant.callingPhone ? ('+91 ' + dealerMerchant.callingPhone) : (dealerMerchant.phone ? ('+91 ' + dealerMerchant.phone) : 'N/A');
        
        const city = dealerMerchant.city || (dealerMerchant.address ? dealerMerchant.address.split(',')[0].trim() : 'Gujarat');
        if (cityEl) cityEl.textContent = city;
        if (pinEl) pinEl.textContent = dealerMerchant.pincode || '363641';
        if (addrEl) addrEl.textContent = dealerMerchant.address || 'Gujarat, India';
        
        if (gstEl) {
            if (dealerMerchant.gst && dealerMerchant.gst.trim()) {
                gstEl.textContent = dealerMerchant.gst.toUpperCase();
                if (gstBadge) { gstBadge.textContent = 'Verified GST'; gstBadge.style.color = '#15803d'; gstBadge.style.background = '#dcfce7'; }
            } else {
                gstEl.textContent = 'Not Registered';
                if (gstBadge) { gstBadge.textContent = 'Unregistered'; gstBadge.style.color = '#64748b'; gstBadge.style.background = '#f1f5f9'; }
            }
        }

        const radius = dealerMerchant.territoryRadiusKm !== undefined ? dealerMerchant.territoryRadiusKm : 5;
        if (territoryBadge) {
            territoryBadge.innerHTML = `<i class="fa-solid fa-shield-halved"></i> ${radius > 0 ? (radius + ' KM Buffer') : 'Open Area'}`;
        }

        // GPS Location & Territory State
        const lockedBox = document.getElementById('dsp-gps-locked-box');
        const unlockedBox = document.getElementById('dsp-gps-unlocked-box');
        const coordsText = document.getElementById('dsp-gps-coords-text');

        const hasGps = (dealerMerchant.lat !== undefined && dealerMerchant.lat !== null && !isNaN(dealerMerchant.lat) && dealerMerchant.lng !== undefined && dealerMerchant.lng !== null && !isNaN(dealerMerchant.lng));
        const isLocked = hasGps && (dealerMerchant.gpsUnlocked !== true);

        if (isLocked) {
            if (lockedBox) lockedBox.style.display = 'block';
            if (unlockedBox) unlockedBox.style.display = 'none';
            if (coordsText) {
                coordsText.textContent = `Coordinates: ${Number(dealerMerchant.lat).toFixed(4)}° N, ${Number(dealerMerchant.lng).toFixed(4)}° E`;
            }
        } else {
            if (lockedBox) lockedBox.style.display = 'none';
            if (unlockedBox) unlockedBox.style.display = 'block';
        }

        openModal('dealer-shop-profile-modal');
    }
    window.openShopProfileModal = openShopProfileModal;

    function captureAndLockShopGPS() {
        if (!dealerMerchant) {
            alert('Please login first.');
            return;
        }
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser.');
            return;
        }

        const confirmPresent = confirm("⚠️ Location Confirmation:\n\nAre you physically present at your shop or showroom right now?\n\nClicking 'OK' will permanently save and lock your shop location for territory protection.");
        if (!confirmPresent) return;

        const btn = document.getElementById('dsp-btn-capture-gps');
        const oldText = btn ? btn.innerHTML : '';
        if (btn) {
            btn.disabled = true;
            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Detecting & Saving Shop GPS...';
        }

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = pos.coords.latitude;
                const lng = pos.coords.longitude;
                dealerMerchant.lat = lat;
                dealerMerchant.lng = lng;
                dealerMerchant.gpsLocked = true;
                dealerMerchant.gpsUnlocked = false;
                dealerMerchant.locationChangeRequested = false;

                if (state && state.merchants) {
                    const idx = state.merchants.findIndex(m => m.id === dealerMerchant.id);
                    if (idx !== -1) {
                        state.merchants[idx].lat = lat;
                        state.merchants[idx].lng = lng;
                        state.merchants[idx].gpsLocked = true;
                        state.merchants[idx].gpsUnlocked = false;
                        state.merchants[idx].locationChangeRequested = false;
                    }
                }
                if (typeof cloudUpdateMerchantFields === 'function') {
                    cloudUpdateMerchantFields(dealerMerchant.id, {
                        lat: lat,
                        lng: lng,
                        gpsLocked: true,
                        gpsUnlocked: false,
                        locationChangeRequested: false
                    });
                } else {
                    saveState();
                }

                alert(`✅ Shop Location Successfully Locked!\n\nCoordinates: ${lat.toFixed(5)}, ${lng.toFixed(5)}\nYour shop is now permanently mapped and protected in our territory system.`);
                openShopProfileModal();
            },
            (err) => {
                if (btn) {
                    btn.disabled = false;
                    btn.innerHTML = oldText || '<i class="fa-solid fa-crosshairs"></i> 📍 Capture & Lock My Shop GPS Location';
                }
                alert('GPS Permission Denied. Please enable location access in your browser settings to lock your shop location.');
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
    }
    window.captureAndLockShopGPS = captureAndLockShopGPS;

    function requestDealerLocationChange() {
        if (!dealerMerchant) return;

        const adminPhone = (state && state.settings && state.settings.companyPhone) ? state.settings.companyPhone.replace(/\D/g, '') : '919876543210';
        const firm = dealerMerchant.name || dealerMerchant.shopName || 'Dealer';
        const uid = dealerMerchant.uid || dealerMerchant.id || '';
        const city = dealerMerchant.city || (dealerMerchant.address ? dealerMerchant.address.split(',')[0].trim() : '');

        dealerMerchant.locationChangeRequested = true;
        if (state && state.merchants) {
            const idx = state.merchants.findIndex(m => m.id === dealerMerchant.id);
            if (idx !== -1) {
                state.merchants[idx].locationChangeRequested = true;
            }
        }
        if (typeof cloudUpdateMerchantFields === 'function') {
            cloudUpdateMerchantFields(dealerMerchant.id, { locationChangeRequested: true });
        } else {
            saveState();
        }

        const msg = `*📍 REQUEST FOR SHOP LOCATION UPDATE*\n\n` +
                    `*Firm Name:* ${firm}\n` +
                    `*Dealer UID:* ${uid}\n` +
                    `*City:* ${city}\n\n` +
                    `Hello Rabbit World Admin, we have relocated / need to update our official shop GPS coordinates. Please unlock our GPS setting from your Admin Portal.`;

        const waUrl = `https://wa.me/${adminPhone}?text=${encodeURIComponent(msg)}`;
        window.open(waUrl, '_blank');
        alert("Your location change request has been submitted to the admin. Once approved in the Admin Portal, you will be able to re-detect your shop location here.");
    }
    window.requestDealerLocationChange = requestDealerLocationChange;

    function captureNewDealerRegistrationGPS() {
        if (!navigator.geolocation) {
            alert('Geolocation is not supported by your browser.');
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = pos.coords.latitude;
                const lng = pos.coords.longitude;
                const latEl = document.getElementById('req-lat');
                const lngEl = document.getElementById('req-lng');
                const badge = document.getElementById('req-gps-badge');
                if (latEl) latEl.value = lat;
                if (lngEl) lngEl.value = lng;
                if (badge) {
                    badge.style.display = 'block';
                    badge.innerHTML = `<i class="fa-solid fa-check-circle"></i> GPS Attached: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
                }
            },
            (err) => {
                alert('GPS access denied or unavailable. You can still register by typing your City.');
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    }
    window.captureNewDealerRegistrationGPS = captureNewDealerRegistrationGPS;

    function openDealerOrdersModal() {
        if (!dealerMerchant) {
            openDealerLoginModal();
            return;
        }
        document.getElementById('dealer-order-status-filter').value = 'All';
        openModal('dealer-orders-modal');
        renderDealerOrdersList();
    }

    function renderDealerOrdersList() {
        const container = document.getElementById('dealer-orders-list-container');
        if (!container) return;
        container.innerHTML = '';

        const selectedStatus = document.getElementById('dealer-order-status-filter').value;
        const filterDate = document.getElementById('dealer-order-date-filter') ? document.getElementById('dealer-order-date-filter').value : '';
        const filterMonth = document.getElementById('dealer-order-month-filter') ? document.getElementById('dealer-order-month-filter').value : 'All';
        const filterYear = document.getElementById('dealer-order-year-filter') ? document.getElementById('dealer-order-year-filter').value : 'All';

        const myOrders = (state.orders || []).filter(o => o.merchantId === dealerMerchant.id);
        
        const filteredOrders = myOrders.filter(o => {
            if (selectedStatus !== 'All' && o.status !== selectedStatus) return false;
            
            if (o.date) {
                // date format is dd/mm/yyyy
                const parts = o.date.split('/');
                if (parts.length === 3) {
                    const orderDateYYYYMMDD = `${parts[2]}-${parts[1]}-${parts[0]}`;
                    if (filterDate && orderDateYYYYMMDD !== filterDate) return false;
                    if (filterMonth !== 'All' && parts[1] !== filterMonth) return false;
                    if (filterYear !== 'All' && parts[2] !== filterYear) return false;
                }
            } else {
                if (filterDate || filterMonth !== 'All' || filterYear !== 'All') return false;
            }
            return true;
        });

        const countEl = document.getElementById('dealer-orders-count');
        if (countEl) countEl.textContent = `${filteredOrders.length} Orders Found`;

        if (filteredOrders.length === 0) {
            container.innerHTML = `
                <div style="padding:2rem; text-align:center; color:#64748b; font-style:italic;">
                    <i class="fa-solid fa-folder-open" style="font-size:2.5rem; margin-bottom:0.75rem; color:#cbd5e1;"></i>
                    <p>No orders found matching the criteria</p>
                </div>`;
            return;
        }

        // Sort descending: latest/newest orders first at the top
        filteredOrders.sort((a, b) => {
            const getTs = (o) => {
                if (o.timestamp) return o.timestamp;
                if (o.id && o.id.startsWith('ord-')) {
                    const parsed = parseInt(o.id.replace('ord-', ''));
                    if (!isNaN(parsed) && parsed > 0) return parsed;
                }
                if (o.date) {
                    let p = o.date.split('.');
                    if (p.length !== 3) p = o.date.split('/');
                    if (p.length === 3) return new Date(parseInt(p[2]), parseInt(p[1]) - 1, parseInt(p[0])).getTime();
                }
                return 0;
            };
            return getTs(b) - getTs(a);
        });

        filteredOrders.forEach(o => {
            const dt = o.date || 'N/A';
            const totalItems = (o.items || []).reduce((sum, item) => sum + (item.qty || 0), 0);
            
            let statusClass = 'badge-warning';
            if (o.status === 'Completed' || o.status === 'Delivered' || o.status === 'Dispatched') statusClass = 'badge-success';
            else if (o.status === 'Cancelled') statusClass = 'badge-danger';
            
            const isHideTotals = true;
            const grandTotal = o.totalBill || 0;

            const card = document.createElement('div');
            card.style = 'background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; padding:1rem; margin-bottom:1rem; box-shadow: 0 1px 3px rgba(0,0,0,0.05); text-align:left;';
            card.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e2e8f0; padding-bottom:0.5rem; margin-bottom:0.5rem;">
                    <div>
                        <strong style="color:#0e254f; font-size:1rem;">${o.id || 'N/A'}</strong><br>
                        <span style="font-size:0.75rem; color:#64748b;">${dt}</span>
                    </div>
                    <div><span class="badge ${statusClass}" style="cursor:pointer;" onclick="viewTimeline('${o.id}')" title="Click to view Order Timeline"><i class="fa-solid fa-clock-rotate-left"></i> ${o.status || 'Pending'}</span></div>
                </div>
                ${o.estimatedReadyDate ? `
                    <div style="background:#eff6ff; border:1px solid #bfdbfe; border-radius:6px; padding:0.4rem 0.6rem; margin-bottom:0.5rem; font-size:0.8rem; color:#1e40af;">
                        <i class="fa-solid fa-calendar-check" style="color:#2563eb;"></i> <b>Est. Ready / Dispatch:</b> <span style="font-weight:700;">${o.estimatedReadyDate}</span> ${o.deliveryNote ? `• <span style="color:#475569; font-style:italic;">${o.deliveryNote}</span>` : ''}
                    </div>
                ` : ''}
                ${(o.transportName || o.lrNo) ? `
                    <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:6px; padding:0.4rem 0.6rem; margin-bottom:0.5rem; font-size:0.8rem; color:#0e254f;">
                        <i class="fa-solid fa-truck-fast" style="color:#2563eb;"></i> <b>Transport:</b> ${o.transportName || '-'} | <b>LR No:</b> ${o.lrNo || '-'} ${o.vehicleNo ? `| <b>Veh:</b> ${o.vehicleNo}` : ''}
                    </div>
                ` : ''}
                <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.88rem;">
                    <span style="color:#475569;">Items: <b>${totalItems} pcs</b></span>
                    <div style="display:flex; gap:0.4rem; align-items:center;">
                        <button class="btn btn-secondary" style="padding:0.25rem 0.5rem; font-size:0.78rem; min-height:unset;" onclick="viewDealerReceipt('${o.id}')"><i class="fa-solid fa-file-invoice"></i> Slip</button>
                        ${(o.status === 'Pending' || !o.status) ? `<button class="btn btn-primary" style="padding:0.25rem 0.5rem; font-size:0.78rem; min-height:unset;" onclick="editDealerOrder('${o.id}')"><i class="fa-solid fa-pen"></i> Edit</button>` : ''}
                        ${!isHideTotals ? `<span style="margin-left:0.5rem; font-weight:700; color:#0e254f;">₹${grandTotal.toLocaleString('en-IN')}</span>` : ''}
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    }

    window.clearDealerOrderFilters = function() {
        const statusSel = document.getElementById("dealer-order-status-filter");
        const dateInput = document.getElementById("dealer-order-date-filter");
        const monthSel = document.getElementById("dealer-order-month-filter");
        const yearSel = document.getElementById("dealer-order-year-filter");
        
        if (statusSel) statusSel.value = "All";
        if (dateInput) dateInput.value = "";
        if (monthSel) monthSel.value = "All";
        if (yearSel) yearSel.value = "All";
        
        renderDealerOrdersList();
    };

    function editDealerOrder(orderId) {
        if (!confirm('This will load the order back into your cart for editing. The original order will be replaced when you check out. Proceed?')) return;
        const ordIndex = state.orders.findIndex(o => o.id === orderId);
        if (ordIndex === -1) return;
        const ord = state.orders[ordIndex];
        
        dealerCart = {};
        (ord.items || []).forEach(i => {
            const u = i.unit || 'pcs';
            const key = i.variantId
                ? `${i.productId}:${u}::v::${i.variantId}`
                : (u === 'box' ? `${i.productId}:box` : i.productId);
            const q = i.orderQty !== undefined ? i.orderQty : i.qty;
            dealerCart[key] = (dealerCart[key] || 0) + q;
        });
        localStorage.setItem("bms_dealer_cart", JSON.stringify(dealerCart));
        state.orders.splice(ordIndex, 1);
        if (typeof cloudRemoveOrderById === 'function') {
            cloudRemoveOrderById(orderId);
        } else {
            saveState();
        }
        
        closeModal('dealer-orders-modal');
        renderDealerCatalog();
        renderDealerCart();
        openModal('cart-modal');
    }


    function renderHomeCategoryCards() {
        const container = document.querySelector('.kowf-collections-grid');
        if (!container) return;

        const cards = (state.homeCategoryCards && state.homeCategoryCards.length > 0)
            ? state.homeCategoryCards
            : (window.DEFAULT_HOME_CATEGORY_CARDS || []);

        const activeCards = cards.filter(c => c.active !== false && (typeof isCategoryVisibleToMerchant !== 'function' || isCategoryVisibleToMerchant(c.category, dealerMerchant)));

        if (activeCards.length === 0) {
            container.innerHTML = '';
            const titleSec = container.previousElementSibling;
            if (titleSec && titleSec.classList.contains('kowf-section-title')) {
                titleSec.style.display = 'none';
            }
            return;
        }

        const titleSec = container.previousElementSibling;
        if (titleSec && titleSec.classList.contains('kowf-section-title')) {
            titleSec.style.display = 'block';
        }

        container.innerHTML = activeCards.map(c => `
            <div class="kowf-collection-card" onclick="switchDealerView('products'); filterDealerCategory('${(c.category || '').replace(/'/g, "\\'")}');">
                <div class="kowf-collection-icon"><i class="fa-solid ${c.icon || 'fa-layer-group'}"></i></div>
                <h3>${c.title || ''}</h3>
                <p>${c.subtitle || ''}</p>
            </div>
        `).join('');
    }

    function syncDealerMerchantFromSession() {
        const urlParams = new URLSearchParams(window.location.search);
        const qMerchId = urlParams.get('merchantId') || urlParams.get('id') || urlParams.get('m') || urlParams.get('uid') || urlParams.get('phone');
        let resolved = null;
        if (qMerchId) {
            resolved = findDealerMerchant(qMerchId);
            if (resolved) {
                sessionStorage.setItem("bms_dealer_session", resolved.id);
            }
        }
        if (!resolved) {
            const activeMerchId = sessionStorage.getItem("bms_dealer_session");
            if (activeMerchId && state && Array.isArray(state.merchants)) {
                resolved = state.merchants.find(x => x && (x.id === activeMerchId || x.uid === activeMerchId)) || null;
            }
        }
        if (resolved) {
            dealerMerchant = resolved;
        }
        return dealerMerchant;
    }

    function dealerInit() {
        loadState();
        
        const savedCart = localStorage.getItem("bms_dealer_cart");
        if (savedCart) {
            try {
                dealerCart = JSON.parse(savedCart);
            } catch(e) {
                dealerCart = {};
            }
        }
        
        syncDealerMerchantFromSession();

        renderHeroSlider();
        renderHomeCategoryCards();
        renderCategoryPills();
        renderDealerGradePills();
        updateTopBarAuth();
        renderDealerCatalog();
        renderDealerCart();
    }

    function updateTopBarAuth() {
        const userBtn = document.getElementById('nav-user-btn');
        const drawerUserBadge = document.getElementById('drawer-user-badge');
        const drawerAuthAction = document.getElementById('drawer-auth-action');
        const drawerMyOrders = document.getElementById('drawer-my-orders-link');
        const drawerShareCatalog = document.getElementById('drawer-share-catalog-link');
        const offersNavBtn = document.getElementById('nav-btn-offers');
        const mobileOffersNavBtn = document.getElementById('mobile-nav-btn-offers');
        const canSeeOffers = !!(dealerMerchant && dealerMerchant.allowOffers === true);
        if (offersNavBtn) offersNavBtn.style.display = canSeeOffers ? 'inline-flex' : 'none';
        if (mobileOffersNavBtn) mobileOffersNavBtn.style.display = canSeeOffers ? 'flex' : 'none';

        if (dealerMerchant) {
            userBtn.innerHTML = `<i class="fa-solid fa-circle-user" style="color:#16a34a;"></i>`;
            userBtn.title = dealerMerchant.name;

            if (drawerUserBadge) {
                drawerUserBadge.innerHTML = `<div style="font-weight:700; color:#0e254f;"><i class="fa-solid fa-circle-check" style="color:#16a34a;"></i> ${dealerMerchant.name}</div><div style="font-size:0.75rem; color:#64748b;">${dealerMerchant.address}</div>`;
            }
            if (drawerAuthAction) {
                drawerAuthAction.innerHTML = `<a class="mobile-menu-link" style="color:#ef4444;" onclick="closeMobileDrawer(); dealerLogout();"><i class="fa-solid fa-arrow-right-from-bracket"></i> Logout</a>`;
            }
            if (drawerMyOrders) drawerMyOrders.style.display = 'flex';
            if (drawerShareCatalog) drawerShareCatalog.style.display = 'flex';
        } else {
            userBtn.innerHTML = `<i class="fa-regular fa-user"></i>`;
            userBtn.title = "Login / Register";

            if (drawerUserBadge) {
                drawerUserBadge.innerHTML = `<div style="font-weight:600; color:#64748b;">Welcome, Guest Visitor</div><div style="font-size:0.75rem; color:#94a3b8;">Explore our catalog freely</div>`;
            }
            if (drawerAuthAction) {
                drawerAuthAction.innerHTML = `<a class="mobile-menu-link" style="color:#0e254f; font-weight:700;" onclick="closeMobileDrawer(); openDealerLoginModal();"><i class="fa-solid fa-key"></i> Dealer Login</a>`;
            }
            if (drawerMyOrders) drawerMyOrders.style.display = 'none';
            if (drawerShareCatalog) drawerShareCatalog.style.display = 'none';
        }
    }

    let activeSubCategoryFilter = 'all';
    let activeSubSubCategoryFilter = 'all';
    let dealerSortOption = 'featured';

    function renderCategoryPills() {
        const container = document.getElementById('dealer-cat-pills');
        if (!container) return;
        if (typeof normalizeCategoryName === 'function') {
            activeCategoryFilter = normalizeCategoryName(activeCategoryFilter);
        }
        const availableCats = (state.categories || []).filter(c => typeof isCategoryVisibleToMerchant !== 'function' || isCategoryVisibleToMerchant(c, dealerMerchant));
        if (activeCategoryFilter !== 'all' && !availableCats.includes(activeCategoryFilter)) {
            const mapped = (typeof normalizeCategoryName === 'function') ? normalizeCategoryName(activeCategoryFilter) : 'all';
            activeCategoryFilter = availableCats.includes(mapped) ? mapped : 'all';
        }
        const cats = ['all', ...availableCats];
        container.innerHTML = cats.map(c => `
            <button class="dealer-cat-pill ${c === activeCategoryFilter ? 'active' : ''}" onclick="filterDealerCategory('${c}')">
                ${c === 'all' ? 'All Products' : c}
            </button>
        `).join('');

        renderSubCategoryPills();
    }

    function filterDealerCategory(cat) {
        activeCategoryFilter = (typeof normalizeCategoryName === 'function') ? normalizeCategoryName(cat) : cat;
        activeSubCategoryFilter = 'all';
        activeSubSubCategoryFilter = 'all';
        activeGradeFilter = 'all';
        renderCategoryPills();
        renderDealerSubSubCategoryPills();
        renderDealerGradePills();
        renderDealerCatalog();
    }

    function renderSubCategoryPills() {
        const container = document.getElementById('dealer-subcat-pills');
        if (!container) return;

        if (activeCategoryFilter === 'all') {
            container.innerHTML = `<span style="font-size:0.78rem; color:#64748b; font-weight:600;"><i class="fa-solid fa-layer-group"></i> Showing All Products</span>`;
            return;
        }

        const tree = (state.categoryTree && Object.keys(state.categoryTree).length > 0) ? state.categoryTree : DEFAULT_CATEGORY_TREE;
        const subCats = tree[activeCategoryFilter] || [];

        if (subCats.length === 0) {
            container.innerHTML = `<span style="font-size:0.78rem; color:#64748b; font-style:italic;">All items in ${activeCategoryFilter}</span>`;
            return;
        }

        // Filter products in active category allowed for this party, matching the active grade filter
        const prodsInCat = (state.products || []).filter(p => {
            if (!p || p.isHidden === true) return false;
            const matchesCat = (typeof isProductInCategory === 'function')
                ? isProductInCategory(p, activeCategoryFilter)
                : (p.category === activeCategoryFilter);
            if (!matchesCat) return false;
            if (typeof isProductGradeAllowed === 'function') {
                if (!isProductGradeAllowed(dealerMerchant, p)) return false;
            } else {
                if ((p.grade || 'Premium') !== 'Premium') return false;
            }
            if (activeGradeFilter !== 'all') {
                if ((p.grade || 'Premium') !== activeGradeFilter) return false;
            }
            return true;
        });

        const totalCatCount = prodsInCat.length;

        let pillsHtml = `
            <button class="dealer-cat-pill ${activeSubCategoryFilter === 'all' ? 'active' : ''}" style="font-size:0.75rem; padding:0.25rem 0.6rem;" onclick="filterDealerSubCategory('all')">
                All ${activeCategoryFilter} <span style="font-size:0.68rem; opacity:0.8;">(${totalCatCount})</span>
            </button>
        `;

        subCats.forEach(sc => {
            const count = prodsInCat.filter(p => (p.subcategory === sc || p.subCategory === sc)).length;
            pillsHtml += `
                <button class="dealer-cat-pill ${activeSubCategoryFilter === sc ? 'active' : ''}" style="font-size:0.75rem; padding:0.25rem 0.6rem;" onclick="filterDealerSubCategory('${sc.replace(/'/g, "\\'")}')">
                    ${sc} <span style="font-size:0.68rem; opacity:0.8;">(${count})</span>
                </button>
            `;
        });

        container.innerHTML = pillsHtml;
    }

    function filterDealerSubCategory(subCat) {
        activeSubCategoryFilter = subCat;
        renderSubCategoryPills();
        renderDealerGradePills();
        renderDealerCatalog();
    }

        function filterDealerSubSubCategory(type) {
        activeSubSubCategoryFilter = type;
        renderDealerSubSubCategoryPills();
        renderDealerCatalog();
    }
    window.filterDealerSubSubCategory = filterDealerSubSubCategory;

    function renderDealerSubSubCategoryPills() {
        const bar = document.getElementById('dealer-subsubcat-filter-bar');
        const container = document.getElementById('dealer-subsubcat-pills');
        if (!bar || !container) return;

        let cat = activeCategoryFilter;
        let availableTypes = [];

        if (cat !== 'all') {
            if (activeSubCategoryFilter !== 'all') {
                availableTypes = (typeof getSubSubCategories === 'function')
                    ? getSubSubCategories(cat, activeSubCategoryFilter)
                    : [];
            } else {
                const tree = (typeof getSubSubCategoryTree === 'function') ? getSubSubCategoryTree() : {};
                const normCat = (typeof normalizeCategoryName === 'function') ? normalizeCategoryName(cat) : cat;
                const catMap = tree[cat] || tree[normCat] || {};
                Object.values(catMap).forEach(arr => {
                    if (Array.isArray(arr)) {
                        arr.forEach(t => { if (!availableTypes.includes(t)) availableTypes.push(t); });
                    }
                });
            }
        }

        // Also check products in view
        const prodsInView = (state.products || []).filter(p => {
            if (!p || p.isHidden === true) return false;
            const matchCat = (cat === 'all') || ((typeof isProductInCategory === 'function') ? isProductInCategory(p, cat) : p.category === cat);
            const matchSub = (activeSubCategoryFilter === 'all') || (p.subcategory === activeSubCategoryFilter || p.subCategory === activeSubCategoryFilter);
            return matchCat && matchSub;
        });

        prodsInView.forEach(p => {
            const t = (typeof getProductSubSubCategory === 'function') ? getProductSubSubCategory(p) : (p.subSubCategory || p.bowlType);
            if (t && !availableTypes.includes(t)) availableTypes.push(t);
        });

        if (availableTypes.length === 0) {
            bar.style.display = 'none';
            activeSubSubCategoryFilter = 'all';
            return;
        }

        bar.style.display = 'flex';
        const allCount = prodsInView.length;

        let pillsHtml = `
            <button class="dealer-cat-pill ${activeSubSubCategoryFilter === 'all' ? 'active' : ''}" style="font-size:0.75rem; padding:0.25rem 0.6rem;" onclick="filterDealerSubSubCategory('all')">
                All Types <span style="font-size:0.68rem; opacity:0.8;">(${allCount})</span>
            </button>
        `;

        availableTypes.forEach(t => {
            const count = prodsInView.filter(p => {
                const pt = (typeof getProductSubSubCategory === 'function') ? getProductSubSubCategory(p) : (p.subSubCategory || p.bowlType);
                return pt && pt.toLowerCase() === t.toLowerCase();
            }).length;
            pillsHtml += `
                <button class="dealer-cat-pill ${activeSubSubCategoryFilter.toLowerCase() === t.toLowerCase() ? 'active' : ''}" style="font-size:0.75rem; padding:0.25rem 0.6rem;" onclick="filterDealerSubSubCategory('${t.replace(/'/g, "\\'")}')">
                    ${t} <span style="font-size:0.68rem; opacity:0.8;">(${count})</span>
                </button>
            `;
        });

        container.innerHTML = pillsHtml;
    }
    window.renderDealerSubSubCategoryPills = renderDealerSubSubCategoryPills;

function renderDealerGradePills() {
        const container = document.getElementById('dealer-grade-pills');
        if (!container) return;

        const allowedGrades = (typeof getMerchantAllowedGrades === 'function')
            ? getMerchantAllowedGrades(dealerMerchant)
            : ['Premium'];

        const filterBar = document.getElementById('dealer-grade-filter-bar');

        if (!allowedGrades.includes(activeGradeFilter) && activeGradeFilter !== 'all') {
            activeGradeFilter = 'all';
        }

        // If guest mode OR only 1 grade allowed (e.g. Premium only):
        // COMPLETELY HIDE the Grade filter bar so retail visitors and showroom parties never see or suspect non-premium tiers!
        if (!dealerMerchant || allowedGrades.length <= 1) {
            if (filterBar) filterBar.style.display = 'none';
            container.innerHTML = '';
            activeGradeFilter = 'all';
            return;
        }

        // Show the filter bar ONLY for logged-in authorized dealers with multiple grades
        if (filterBar) filterBar.style.display = 'flex';

        // Multiple grades allowed for this dealer
        let prodsInScope = (state.products || []).filter(p => {
            if (!p || p.isHidden === true) return false;
            if (typeof isProductGradeAllowed === 'function' && !isProductGradeAllowed(dealerMerchant, p)) return false;
            if (activeCategoryFilter !== 'all' && p.category !== activeCategoryFilter) return false;
            if (activeSubCategoryFilter !== 'all' && (p.subcategory || p.subCategory) !== activeSubCategoryFilter) return false;
            return true;
        });

        const gradeConfigs = {
            'Premium': { icon: '⭐', label: 'Premium' },
            'ROK': { icon: '🔹', label: 'ROK' },
            'STD': { icon: '🔸', label: 'STD' },
            'Commercial': { icon: '🔻', label: 'Commercial' }
        };

        let pillsHtml = `
            <button class="dealer-cat-pill ${activeGradeFilter === 'all' ? 'active' : ''}" style="font-size:0.75rem; padding:0.25rem 0.65rem;" onclick="filterDealerGrade('all')">
                All Grades <span style="font-size:0.68rem; opacity:0.8;">(${prodsInScope.length})</span>
            </button>
        `;

        allowedGrades.forEach(g => {
            const cfg = gradeConfigs[g] || { icon: '🏷️', label: g };
            const count = prodsInScope.filter(p => (p.grade || 'Premium') === g).length;
            const isActive = (activeGradeFilter === g);
            pillsHtml += `
                <button class="dealer-cat-pill ${isActive ? 'active' : ''}" style="font-size:0.75rem; padding:0.25rem 0.65rem;" onclick="filterDealerGrade('${g}')">
                    ${cfg.icon} ${cfg.label} <span style="font-size:0.68rem; opacity:0.8;">(${count})</span>
                </button>
            `;
        });

        container.innerHTML = pillsHtml;
    }

    function filterDealerGrade(grade) {
        activeGradeFilter = grade;
        renderSubCategoryPills();
        renderDealerGradePills();
        renderDealerCatalog();
    }

    function onDealerSortChange() {
        dealerSortOption = document.getElementById('dealer-sort-select').value;
        renderDealerCatalog();
    }

    window.dealerCardUnits = window.dealerCardUnits || {};
    function setDealerCardUnit(prodId, unit) {
        window.dealerCardUnits = window.dealerCardUnits || {};
        window.dealerCardUnits[prodId] = unit;
        renderDealerCatalog();
    }
    window.setDealerCardUnit = setDealerCardUnit;

    window.dealerCardVariants = window.dealerCardVariants || {};
    function setDealerCardVariant(prodId, variantId) {
        window.dealerCardVariants = window.dealerCardVariants || {};
        window.dealerCardVariants[prodId] = variantId;
        renderDealerCatalog();
    }
    window.setDealerCardVariant = setDealerCardVariant;

    function getVariantColorSwatchHtml(variantName) {
        if (!variantName) return '';
        const low = String(variantName).toLowerCase();
        let hex = '';
        if (low.includes('black')) hex = '#111827';
        else if (low.includes('charcoal') || low.includes('grey') || low.includes('gray')) hex = '#64748b';
        else if (low.includes('white')) hex = '#ffffff';
        else if (low.includes('ivory') || low.includes('cream')) hex = '#fefce8';
        else if (low.includes('beige') || low.includes('sand')) hex = '#d6d3d1';
        else if (low.includes('coffee') || low.includes('brown') || low.includes('walnut')) hex = '#78350f';
        else if (low.includes('gold')) hex = '#d97706';
        else if (low.includes('silver')) hex = '#cbd5e1';
        else if (low.includes('blue')) hex = '#2563eb';
        if (!hex) return '';
        return `<span style="display:inline-block; width:9px; height:9px; border-radius:50%; background:${hex}; border:1px solid rgba(15,23,42,0.3); margin-right:4px; vertical-align:middle;"></span>`;
    }

    function renderDealerCatalog() {
        const container = document.getElementById('dealer-catalog-left');
        if (!container) return;
        container.innerHTML = '';

        let catsToRender = activeCategoryFilter === 'all' ? (state.categories || Object.keys(DEFAULT_CATEGORY_TREE)) : [activeCategoryFilter];
        if (typeof isCategoryVisibleToMerchant === 'function') {
            catsToRender = catsToRender.filter(cat => isCategoryVisibleToMerchant(cat, dealerMerchant));
        }

        catsToRender.forEach(cat => {
            let prods = (state.products || []).filter(p => {
                if (!p || p.isHidden === true) return false;
                return (typeof isProductInCategory === 'function')
                    ? isProductInCategory(p, cat)
                    : (p.category === cat);
            });
            
            // Grade Access Control (Guest = only Premium, Dealers = permitted grades)
            if (typeof isProductGradeAllowed === 'function') {
                prods = prods.filter(p => isProductGradeAllowed(dealerMerchant, p));
            } else {
                prods = prods.filter(p => (p.grade || 'Premium') === 'Premium');
            }

            if (activeSubCategoryFilter !== 'all') {
                prods = prods.filter(p => p.subcategory === activeSubCategoryFilter || p.subCategory === activeSubCategoryFilter);
            }

            if (activeGradeFilter !== 'all') {
                prods = prods.filter(p => (p.grade || 'Premium') === activeGradeFilter);
            }

            if (activeSubSubCategoryFilter !== 'all') {
                prods = prods.filter(p => {
                    const pt = (typeof getProductSubSubCategory === 'function') ? getProductSubSubCategory(p) : (p.subSubCategory || p.bowlType);
                    return pt && pt.toLowerCase() === activeSubSubCategoryFilter.toLowerCase();
                });
            }

            if (prods.length === 0) return;

            // Apply sorting
            if (dealerSortOption === 'featured') {
                if (typeof sortProductsBySubcategoryAndOrder === 'function') {
                    prods = sortProductsBySubcategoryAndOrder(prods, cat);
                } else {
                    prods.sort((a, b) => (a.displayOrder || 100) - (b.displayOrder || 100));
                }
            } else if (dealerSortOption === 'name_asc') {
                prods.sort((a, b) => (a.model || '').localeCompare(b.model || ''));
            } else if (dealerSortOption === 'price_asc') {
                prods.sort((a, b) => (a.price || 0) - (b.price || 0));
            } else if (dealerSortOption === 'price_desc') {
                prods.sort((a, b) => (b.price || 0) - (a.price || 0));
            } else if (dealerSortOption === 'stock_desc') {
                prods.sort((a, b) => (b.stock || 0) - (a.stock || 0));
            }

            function buildDealerProductCard(p) {
                const isDual = (p.packagingType === 'dual' || (p.boxQty && p.boxQty > 1));
                const activeUnit = isDual ? ((window.dealerCardUnits && window.dealerCardUnits[p.id]) || 'box') : 'pcs';

                const varsList = (typeof getProductVariantsList === 'function') ? getProductVariantsList(p) : [];
                const activeVar = varsList.length > 0
                    ? (varsList.find(v => window.dealerCardVariants && v.id === window.dealerCardVariants[p.id]) || varsList[0])
                    : null;
                const activeVarId = activeVar ? activeVar.id : null;

                const pricing = dealerMerchant 
                    ? getMerchantPricing(dealerMerchant, p, activeUnit, activeVarId) 
                    : getMerchantPricing(null, p, activeUnit, activeVarId);

                const activeCartKey = (typeof buildCartKey === 'function')
                    ? buildCartKey(p.id, activeUnit, activeVarId)
                    : (activeVarId ? `${p.id}:${activeUnit}::v::${activeVarId}` : (isDual ? `${p.id}:${activeUnit}` : p.id));
                const activeQty = dealerCart[activeCartKey] || 0;

                const looseKey = activeVarId ? `${p.id}:pcs::v::${activeVarId}` : (isDual ? `${p.id}:pcs` : p.id);
                const boxKey = activeVarId ? `${p.id}:box::v::${activeVarId}` : `${p.id}:box`;
                const looseQty = dealerCart[looseKey] || 0;
                const boxCount = dealerCart[boxKey] || 0;

                // Summarize any variants of this product currently in dealerCart
                const varCartParts = [];
                if (varsList.length > 0) {
                    varsList.forEach(v => {
                        const vPcsKey = `${p.id}:pcs::v::${v.id}`;
                        const vBoxKey = `${p.id}:box::v::${v.id}`;
                        const qPcs = dealerCart[vPcsKey] || 0;
                        const qBox = dealerCart[vBoxKey] || 0;
                        if (qBox > 0 && isDual) varCartParts.push(`${v.name}: ${qBox} Box`);
                        if (qPcs > 0) varCartParts.push(`${v.name}: ${qPcs} pcs`);
                    });
                }
                const isAnyInCart = (activeQty > 0) || (looseQty > 0) || (boxCount > 0) || (varCartParts.length > 0);

                const imgList = (p.imagesBase64 && p.imagesBase64.length > 0) ? p.imagesBase64 : (p.imageBase64 ? [p.imageBase64] : []);
                
                let imgHtml = '';
                let dotsHtml = '';
                if (imgList.length > 0) {
                    dotsHtml = imgList.length > 1 ? `
                        <div class="amazon-slider-dots" id="amz-dots-${p.id}">
                            ${imgList.map((_, i) => `<span class="amazon-slider-dot ${i === 0 ? 'active' : ''}" onclick="event.stopPropagation(); switchAmazonSlide('${p.id}', ${i})"></span>`).join('')}
                        </div>
                    ` : '';

                    const arrowsHtml = imgList.length > 1 ? `
                        <button class="amazon-slider-arrow prev" onclick="event.stopPropagation(); navAmazonSlide('${p.id}', -1)"><i class="fa-solid fa-chevron-left"></i></button>
                        <button class="amazon-slider-arrow next" onclick="event.stopPropagation(); navAmazonSlide('${p.id}', 1)"><i class="fa-solid fa-chevron-right"></i></button>
                    ` : '';

                    const videoBadgeHtml = (p.videoUrl || p.videoBase64) ? `
                        <span style="position:absolute; bottom:6px; right:6px; background:rgba(220,38,38,0.92); color:#fff; font-size:0.62rem; font-weight:800; padding:2px 7px; border-radius:4px; z-index:2; box-shadow:0 2px 6px rgba(0,0,0,0.3); display:inline-flex; align-items:center; gap:3px;">
                            <i class="fa-solid fa-play" style="font-size:0.55rem;"></i> Video
                        </span>
                    ` : '';

                    imgHtml = `
                        <div class="dealer-prod-image" style="position:relative; cursor:pointer;" onclick="openGallery('${p.id}')">
                            <img id="main-img-${p.id}" src="${imgList[0]}" alt="${p.model}" style="width:100%; height:100%; max-width:100%; max-height:100%; object-fit:cover; border-radius:4px; display:block; margin:auto;">
                            ${arrowsHtml}
                            ${videoBadgeHtml}
                        </div>
                    `;
                } else {
                    const videoBadgeHtml = (p.videoUrl || p.videoBase64) ? `
                        <span style="position:absolute; bottom:6px; right:6px; background:rgba(220,38,38,0.92); color:#fff; font-size:0.62rem; font-weight:800; padding:2px 7px; border-radius:4px; z-index:2; box-shadow:0 2px 6px rgba(0,0,0,0.3); display:inline-flex; align-items:center; gap:3px;">
                            <i class="fa-solid fa-play" style="font-size:0.55rem;"></i> Video
                        </span>
                    ` : '';
                    imgHtml = `<div class="dealer-prod-image" style="position:relative; cursor:pointer;" onclick="openGallery('${p.id}')">${getProductSVG(p.category)}${videoBadgeHtml}</div>`;
                }

                const hotBadgeInline = p.isHot ? `
                    <span style="display:inline-flex; align-items:center; gap:3px; font-size:0.68rem; font-weight:800; background:linear-gradient(135deg, #fef3c7, #fde68a); color:#b45309; border:1px solid #fcd34d; border-radius:4px; padding:1px 6px;">
                        <i class="fa-solid fa-fire" style="color:#d97706;"></i> Hot Seller
                    </span>
                ` : '';

                const subSpecText = (p.subcategory || p.subCategory) ? `${p.subcategory || p.subCategory} • ` : '';
                const finishSpecText = p.finishType ? ` • ${p.finishType}` : '';
                const allowedGrades = (typeof getMerchantAllowedGrades === 'function')
                    ? getMerchantAllowedGrades(dealerMerchant)
                    : ['Premium'];
                const hasMultiGrades = (allowedGrades.length > 1);

                const gradeBadgeHtml = (() => {
                    const g = p.grade || 'Premium';
                    if (!hasMultiGrades && g === 'Premium') return '';
                    if (g === 'Commercial') return `<span style="display:inline-block; font-size:0.68rem; font-weight:800; background:#fee2e2; color:#dc2626; border:1px solid #fca5a5; border-radius:4px; padding:1px 6px;">🔻 Commercial</span>`;
                    if (g === 'STD') return `<span style="display:inline-block; font-size:0.68rem; font-weight:800; background:#ffedd5; color:#c2410c; border:1px solid #fdba74; border-radius:4px; padding:1px 6px;">🔸 STD</span>`;
                    if (g === 'ROK') return `<span style="display:inline-block; font-size:0.68rem; font-weight:800; background:#f0fdf4; color:#16a34a; border:1px solid #bbf7d0; border-radius:4px; padding:1px 6px;">🔹 ROK</span>`;
                    return `<span style="display:inline-block; font-size:0.68rem; font-weight:800; background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe; border-radius:4px; padding:1px 6px;">⭐ Premium</span>`;
                })();

                const materialSpecBadge = p.material ? `<span style="display:inline-block; font-size:0.68rem; font-weight:600; color:#475569; background:#f1f5f9; border:1px solid #cbd5e1; border-radius:4px; padding:1px 6px;" title="Material Specification"><i class="fa-solid fa-shapes" style="font-size:0.6rem; color:#94a3b8;"></i> ${p.material}</span>` : '';

                const sscType = (typeof getProductSubSubCategory === 'function') ? getProductSubSubCategory(p) : (p.subSubCategory || p.bowlType || '');
                const sscBadgeHtml = sscType ? `<span style="display:inline-flex; align-items:center; gap:3px; font-size:0.68rem; font-weight:700; color:#1d4ed8; background:#eff6ff; border:1px solid #bfdbfe; border-radius:4px; padding:1px 6px;" title="Bowl Configuration">${sscType}</span>` : '';

                const specBadgesRow = (hotBadgeInline || gradeBadgeHtml || materialSpecBadge || sscBadgeHtml) ? `
                    <div style="display:flex; align-items:center; flex-wrap:wrap; gap:4px; margin:0.25rem 0 0.4rem 0;">
                        ${hotBadgeInline}
                        ${gradeBadgeHtml}
                        ${materialSpecBadge}
                        ${sscBadgeHtml}
                    </div>
                ` : '';

                const specDetails = [p.colour, p.finishType].filter(Boolean).join(' • ') || (sscType ? `Bowl: ${sscType}` : '');

                const variantsHtml = varsList.length > 0 ? `
                    <div style="margin: 0.35rem 0;">
                        <div style="font-size:0.68rem; font-weight:800; color:#475569; margin-bottom:3px; text-transform:uppercase; letter-spacing:0.3px;">${p.variantLabel || 'Select Option'}:</div>
                        <div style="display:flex; flex-wrap:wrap; gap:4px; background:#f1f5f9; padding:3px; border-radius:6px;">
                            ${varsList.map(v => {
                                const isSel = (activeVarId === v.id);
                                const vQty = (dealerCart[`${p.id}:pcs::v::${v.id}`] || 0) + (dealerCart[`${p.id}:box::v::${v.id}`] || 0);
                                const swatch = getVariantColorSwatchHtml(v.name);
                                return `<button type="button" onclick="event.stopPropagation(); setDealerCardVariant('${p.id}', '${v.id}')" style="flex:1; min-width:fit-content; border:none; padding:4px 7px; font-size:0.74rem; border-radius:4px; cursor:pointer; font-weight:700; ${isSel ? 'background:#0e254f; color:#fff; box-shadow:0 1px 2px rgba(0,0,0,0.12);' : 'background:transparent; color:#475569;'}">${swatch}${v.name}${vQty > 0 ? ` <span style="opacity:0.85;">(${vQty})</span>` : ''}</button>`;
                            }).join('')}
                        </div>
                    </div>
                ` : '';

                const card = document.createElement('div');
                card.className = `dealer-prod-card ${isAnyInCart ? 'in-cart' : ''}`;
                card.id = `dcard-${p.id}`;
                card.style.position = 'relative';
                card.innerHTML = `
                    ${imgHtml}
                    ${dotsHtml}
                    <div class="dealer-prod-name">${p.model}</div>
                    ${specBadgesRow}
                    <div class="dealer-prod-spec">${subSpecText ? subSpecText.replace(/ • $/, '') : ''}${specDetails ? ' • ' + specDetails : ''}</div>
                    <button type="button" class="dealer-specs-btn" onclick="event.stopPropagation(); openProductSpecsModal('${p.id}')">
                        <i class="fa-solid fa-circle-info"></i> View Details
                    </button>
                    ${variantsHtml}
                    ${varCartParts.length > 0 ? `
                        <div style="font-size:0.68rem; color:#1d4ed8; background:#eff6ff; border:1px solid #bfdbfe; border-radius:4px; padding:2px 6px; margin:3px 0; font-weight:700;">
                            Cart: ${varCartParts.join(' + ')}
                        </div>
                    ` : ((isDual && (boxCount > 0 || looseQty > 0)) ? `
                        <div style="font-size:0.68rem; color:#1d4ed8; background:#eff6ff; border:1px solid #bfdbfe; border-radius:4px; padding:2px 6px; margin:3px 0; font-weight:700;">
                            Cart: ${[boxCount > 0 ? `📦 ${boxCount} Box (${boxCount * p.boxQty} pcs)` : '', looseQty > 0 ? `${looseQty} Pcs` : ''].filter(Boolean).join(' + ')}
                        </div>
                    ` : '')}
                    ${isDual ? `
                        <div style="display:flex; gap:4px; margin:0.35rem 0; background:#f1f5f9; padding:2px; border-radius:6px; box-sizing:border-box; width:100%;">
                            <button type="button" onclick="setDealerCardUnit('${p.id}', 'box')" style="flex:1; border:none; padding:4px 4px; font-size:0.75rem; border-radius:4px; cursor:pointer; font-weight:700; ${activeUnit === 'box' ? 'background:#0e254f; color:#fff;' : 'background:transparent; color:#64748b;'}">📦 Box (${p.boxQty})</button>
                            <button type="button" onclick="setDealerCardUnit('${p.id}', 'pcs')" style="flex:1; border:none; padding:4px 4px; font-size:0.75rem; border-radius:4px; cursor:pointer; font-weight:700; ${activeUnit === 'pcs' ? 'background:#0e254f; color:#fff;' : 'background:transparent; color:#64748b;'}">Loose Pcs</button>
                        </div>
                    ` : ''}
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-top:auto; gap:0.25rem; flex-wrap:wrap;">
                        <div>
                            <div class="dealer-prod-price">₹${pricing.price.toLocaleString('en-IN')}${activeUnit === 'box' ? '<span style="font-size:0.72rem; font-weight:normal; color:#64748b;">/pc</span>' : ''}</div>
                            ${activeUnit === 'box' ? `<div style="font-size:0.7rem; color:#64748b; font-weight:600;">₹${(pricing.price * p.boxQty).toLocaleString('en-IN')} / Box</div>` : ''}
                        </div>
                        ${(typeof isProductAsPerOrder === 'function' && isProductAsPerOrder(p))
                            ? `<div class="dealer-prod-stock as-per-order" title="Order based production"><i class="fa-solid fa-boxes-packing"></i> As Per Order</div>`
                            : `<div class="dealer-prod-stock"><i class="fa-solid fa-circle-check"></i> In Stock ${isDual ? `(${Math.floor((p.stock||0)/p.boxQty)} bxs)` : ''}</div>`
                        }
                    </div>
                    <div class="qty-adjuster-group">
                        <button type="button" class="qty-adj-btn" onclick="event.stopPropagation(); dealerQtyChange('${activeCartKey}', -1)">-</button>
                        <input type="number" class="qty-adj-val" id="dqty-${activeCartKey}" value="${activeQty}" onchange="dealerQtySet('${activeCartKey}', this.value)" onclick="event.stopPropagation()">
                        <button type="button" class="qty-adj-btn" onclick="event.stopPropagation(); dealerQtyChange('${activeCartKey}', +1)">+</button>
                    </div>
                    ${activeUnit === 'box' && activeQty > 0 ? `<div style="text-align:center; font-size:0.7rem; color:#2563eb; font-weight:700; margin-top:2px;">= ${activeQty * p.boxQty} total pcs</div>` : ''}
                `;
                return card;
            }

            const sec = document.createElement('div');
            sec.className = 'dealer-catalog-section';
            sec.innerHTML = `
                <div class="dealer-cat-section-header">
                    <span class="dealer-cat-title"><i class="fa-solid fa-layer-group" style="color:#3b82f6;"></i> ${cat} ${activeSubCategoryFilter !== 'all' ? `— ${activeSubCategoryFilter}` : ''}</span>
                    <span class="dealer-cat-count">${prods.length} Items</span>
                </div>
            `;

            // Group products by subcategory with clean headings when viewing all subcategories
            if (activeSubCategoryFilter === 'all' && dealerSortOption === 'featured') {
                const tree = (state.categoryTree && Object.keys(state.categoryTree).length > 0) ? state.categoryTree : DEFAULT_CATEGORY_TREE;
                const normCat = (typeof normalizeCategoryName === 'function') ? normalizeCategoryName(cat) : cat;
                const subCats = tree[cat] || tree[normCat] || (DEFAULT_CATEGORY_TREE && (DEFAULT_CATEGORY_TREE[normCat] || DEFAULT_CATEGORY_TREE[cat])) || [];

                const groups = {};
                prods.forEach(p => {
                    const sc = p.subcategory || p.subCategory || 'Other Products';
                    if (!groups[sc]) groups[sc] = [];
                    groups[sc].push(p);
                });

                const orderedSubCats = [];
                subCats.forEach(sc => {
                    const matchedKey = Object.keys(groups).find(k => k.trim().toLowerCase() === sc.trim().toLowerCase());
                    if (matchedKey && groups[matchedKey] && groups[matchedKey].length > 0) {
                        orderedSubCats.push({ name: sc, prods: groups[matchedKey] });
                        delete groups[matchedKey];
                    }
                });
                Object.keys(groups).forEach(k => {
                    if (groups[k] && groups[k].length > 0) {
                        orderedSubCats.push({ name: k, prods: groups[k] });
                    }
                });

                if (orderedSubCats.length > 0) {
                    orderedSubCats.forEach(subGroup => {
                        const subHeader = document.createElement('div');
                        subHeader.className = 'dealer-subcat-section-header';
                        subHeader.innerHTML = `
                            <div class="dealer-subcat-title">
                                <i class="fa-solid fa-tag" style="color:#2563eb; font-size:0.85rem;"></i> ${subGroup.name}
                            </div>
                            <span class="dealer-subcat-count">${subGroup.prods.length} Items</span>
                        `;
                        sec.appendChild(subHeader);

                        const subSubList = (typeof getSubSubCategories === 'function') ? getSubSubCategories(cat, subGroup.name) : [];
                        if (subSubList.length > 0 && activeSubSubCategoryFilter === 'all') {
                            const sscGroups = {};
                            subGroup.prods.forEach(p => {
                                const ssc = (typeof getProductSubSubCategory === 'function') ? getProductSubSubCategory(p) : (p.subSubCategory || p.bowlType || 'Other Models');
                                const key = ssc || 'Other Models';
                                if (!sscGroups[key]) sscGroups[key] = [];
                                sscGroups[key].push(p);
                            });

                            const orderedSsc = [];
                            subSubList.forEach(t => {
                                const mKey = Object.keys(sscGroups).find(k => k.trim().toLowerCase() === t.trim().toLowerCase());
                                if (mKey && sscGroups[mKey] && sscGroups[mKey].length > 0) {
                                    orderedSsc.push({ name: t, prods: sscGroups[mKey] });
                                    delete sscGroups[mKey];
                                }
                            });
                            Object.keys(sscGroups).forEach(k => {
                                if (sscGroups[k] && sscGroups[k].length > 0) {
                                    orderedSsc.push({ name: k, prods: sscGroups[k] });
                                }
                            });

                            if (orderedSsc.length > 0) {
                                orderedSsc.forEach(sg => {
                                    const sscHeader = document.createElement('div');
                                    sscHeader.className = 'dealer-subsubcat-section-header';
                                    sscHeader.innerHTML = `
                                        <div class="dealer-subsubcat-title"><i class="fa-solid fa-circle-dot" style="color:#2563eb; font-size:0.72rem;"></i> ${sg.name}</div>
                                        <span class="dealer-subsubcat-count">${sg.prods.length} Items</span>
                                    `;
                                    sec.appendChild(sscHeader);

                                    const sscGrid = document.createElement('div');
                                    sscGrid.className = 'dealer-catalog-grid';
                                    sg.prods.forEach(p => sscGrid.appendChild(buildDealerProductCard(p)));
                                    sec.appendChild(sscGrid);
                                });
                            } else {
                                const subGrid = document.createElement('div');
                                subGrid.className = 'dealer-catalog-grid';
                                subGroup.prods.forEach(p => subGrid.appendChild(buildDealerProductCard(p)));
                                sec.appendChild(subGrid);
                            }
                        } else {
                            const subGrid = document.createElement('div');
                            subGrid.className = 'dealer-catalog-grid';
                            subGroup.prods.forEach(p => subGrid.appendChild(buildDealerProductCard(p)));
                            sec.appendChild(subGrid);
                        }
                    });
                } else {
                    const grid = document.createElement('div');
                    grid.className = 'dealer-catalog-grid';
                    prods.forEach(p => {
                        grid.appendChild(buildDealerProductCard(p));
                    });
                    sec.appendChild(grid);
                }
            } else {
                // When viewing a single subcategory, check if it has sub-subcategories
                const subSubList = (typeof getSubSubCategories === 'function') ? getSubSubCategories(cat, activeSubCategoryFilter) : [];
                if (subSubList.length > 0 && activeSubSubCategoryFilter === 'all') {
                    const sscGroups = {};
                    prods.forEach(p => {
                        const ssc = (typeof getProductSubSubCategory === 'function') ? getProductSubSubCategory(p) : (p.subSubCategory || p.bowlType || 'Other Models');
                        const key = ssc || 'Other Models';
                        if (!sscGroups[key]) sscGroups[key] = [];
                        sscGroups[key].push(p);
                    });

                    const orderedSsc = [];
                    subSubList.forEach(t => {
                        const mKey = Object.keys(sscGroups).find(k => k.trim().toLowerCase() === t.trim().toLowerCase());
                        if (mKey && sscGroups[mKey] && sscGroups[mKey].length > 0) {
                            orderedSsc.push({ name: t, prods: sscGroups[mKey] });
                            delete sscGroups[mKey];
                        }
                    });
                    Object.keys(sscGroups).forEach(k => {
                        if (sscGroups[k] && sscGroups[k].length > 0) {
                            orderedSsc.push({ name: k, prods: sscGroups[k] });
                        }
                    });

                    if (orderedSsc.length > 0) {
                        orderedSsc.forEach(sg => {
                            const sscHeader = document.createElement('div');
                            sscHeader.className = 'dealer-subsubcat-section-header';
                            sscHeader.innerHTML = `
                                <div class="dealer-subsubcat-title"><i class="fa-solid fa-circle-dot" style="color:#2563eb; font-size:0.72rem;"></i> ${sg.name}</div>
                                <span class="dealer-subsubcat-count">${sg.prods.length} Items</span>
                            `;
                            sec.appendChild(sscHeader);

                            const sscGrid = document.createElement('div');
                            sscGrid.className = 'dealer-catalog-grid';
                            sg.prods.forEach(p => sscGrid.appendChild(buildDealerProductCard(p)));
                            sec.appendChild(sscGrid);
                        });
                    } else {
                        const grid = document.createElement('div');
                        grid.className = 'dealer-catalog-grid';
                        prods.forEach(p => grid.appendChild(buildDealerProductCard(p)));
                        sec.appendChild(grid);
                    }
                } else {
                    const grid = document.createElement('div');
                    grid.className = 'dealer-catalog-grid';
                    prods.forEach(p => grid.appendChild(buildDealerProductCard(p)));
                    sec.appendChild(grid);
                }
            }

            container.appendChild(sec);
        });

        if (container.innerHTML === '') {
            container.innerHTML = `<div style="text-align:center; padding:3rem; color:#94a3b8; font-style:italic;"><i class="fa-solid fa-box-open" style="font-size:2.5rem; color:#cbd5e1; display:block; margin-bottom:0.75rem;"></i>No products found in this category / sub-category.</div>`;
        }
    }

    function dealerQtySet(cartKey, value) {
        const { prodId, unit, isOffer, offerId, cartKey: normalizedKey } = parseCartKey(cartKey);
        if (isOffer) {
            const offer = (state.offers || []).find(o => o.id === offerId);
            if (!offer) return;
            let newQty = parseInt(value, 10);
            if (isNaN(newQty) || newQty <= 0) {
                delete dealerCart[normalizedKey];
            } else {
                const minQty = offer.minQty || 1;
                if (newQty < minQty) {
                    alert(`⚠️ Minimum order quantity for "${offer.model}" is ${minQty} pcs.`);
                    newQty = minQty;
                }
                dealerCart[normalizedKey] = newQty;
            }
            localStorage.setItem("bms_dealer_cart", JSON.stringify(dealerCart));
            renderDealerCart();
            renderDealerOffers();
            return;
        }

        const prod = (state.products || []).find(p => p.id === prodId);
        if (!prod) return;
        let newQty = parseInt(value, 10);
        if (isNaN(newQty) || newQty < 0) newQty = 0;
        
        const isBox = (unit === 'box' && prod.boxQty && prod.boxQty > 1);
        const boxMultiplier = isBox ? prod.boxQty : 1;
        const totalPcs = newQty * boxMultiplier;

        const isOrderBased = (typeof isProductAsPerOrder === 'function' && isProductAsPerOrder(prod));
        if (!isOrderBased) {
            const availableStock = prod.stock || 0;
            if (totalPcs > availableStock) {
                const maxBoxes = isBox ? Math.floor(availableStock / prod.boxQty) : availableStock;
                if (availableStock <= 0) {
                    alert(`Sorry, "${prod.model}" is currently out of stock.`);
                } else if (isBox && maxBoxes <= 0) {
                    alert(`Only ${availableStock} pieces available in stock, which is less than 1 full box (${prod.boxQty} pcs). Please switch to 'Loose Pcs' to order loose units.`);
                } else {
                    alert(`Only ${availableStock} units available in stock (${isBox ? `${maxBoxes} boxes` : ''}).`);
                }
                newQty = isBox ? maxBoxes : availableStock;
            }
        }
        
        if (newQty === 0) delete dealerCart[normalizedKey];
        else dealerCart[normalizedKey] = newQty;

        localStorage.setItem("bms_dealer_cart", JSON.stringify(dealerCart));
        renderDealerCatalog();
        renderDealerCart();
    }

    function dealerQtyChange(cartKey, delta) {
        const { prodId, unit, isOffer, offerId, cartKey: normalizedKey } = parseCartKey(cartKey);
        if (isOffer) {
            const offer = (state.offers || []).find(o => o.id === offerId);
            if (!offer) return;
            const current = dealerCart[normalizedKey] || 0;
            const minQty = offer.minQty || 1;
            let newQty = current + delta;
            if (delta < 0 && current <= minQty) {
                if (confirm(`Remove "${offer.model}" (Special Offer) from your cart?`)) {
                    delete dealerCart[normalizedKey];
                    localStorage.setItem("bms_dealer_cart", JSON.stringify(dealerCart));
                    renderDealerCart();
                    renderDealerOffers();
                }
                return;
            }
            if (newQty < minQty) newQty = minQty;
            dealerQtySet(normalizedKey, newQty);
            return;
        }

        const prod = (state.products || []).find(p => p.id === prodId);
        if (!prod) return;

        const current = dealerCart[normalizedKey] || 0;
        const isBox = (unit === 'box' && prod.boxQty && prod.boxQty > 1);
        const isOrderBased = (typeof isProductAsPerOrder === 'function' && isProductAsPerOrder(prod));
        let maxQty = 999999;
        if (!isOrderBased) {
            const availableStock = prod.stock || 0;
            maxQty = isBox ? Math.floor(availableStock / prod.boxQty) : availableStock;
        }

        if (delta > 0 && current >= maxQty && !isOrderBased) {
            const availableStock = prod.stock || 0;
            if (availableStock <= 0) {
                alert(`Sorry, "${prod.model}" is currently out of stock.`);
            } else if (isBox && Math.floor(availableStock / prod.boxQty) <= 0) {
                alert(`Only ${availableStock} pieces available in stock, which is less than 1 box (${prod.boxQty} pcs). Please select 'Loose Pcs' to order loose units.`);
            } else {
                alert(`Maximum available quantity reached (${maxQty} ${isBox ? 'boxes' : 'pcs'}).`);
            }
            return;
        }

        const newQty = Math.max(0, Math.min(maxQty, current + delta));
        dealerQtySet(normalizedKey, newQty);
    }

    function renderDealerCart() {
        const container = document.getElementById('dealer-cart-items');
        if (!container) return;
        container.innerHTML = '';

        // If party has NOT logged in (!dealerMerchant), NEVER show internal billing/cash breakdown!
        const isHideTotals = true; // PERMANENT HARDCODED: Zero cash or tax breakdown in dealer portal

        const breakdownEl = document.getElementById('dealer-cart-breakdown');
        if (breakdownEl) {
            breakdownEl.style.display = 'none';
        }
        
        const payWrapper = document.getElementById('dealer-cart-total-payment-wrapper');
        if (payWrapper) {
            payWrapper.style.display = 'block'; // Always show Total
        }

        const cartItems = Object.entries(dealerCart);
        const countBadge = document.getElementById('dealer-cart-count');
        if (countBadge) countBadge.textContent = cartItems.reduce((s, [_, q]) => s + q, 0);

        const emptyView = document.getElementById('dealer-cart-empty-view');
        const filledView = document.getElementById('dealer-cart-filled-view');

        if (cartItems.length === 0) {
            updateFloatingDealerCartBtn(0, 0);
            if (emptyView) emptyView.style.display = 'block';
            if (filledView) filledView.style.display = 'none';
            container.innerHTML = '';
            
            const basicEl = document.getElementById('dealer-sum-basic');
            if (basicEl) basicEl.textContent = '\u20B90';
            const gstEl = document.getElementById('dealer-sum-gst');
            if (gstEl) gstEl.textContent = '\u20B90';
            const billEl = document.getElementById('dealer-sum-bill');
            if (billEl) billEl.textContent = '\u20B90';
            const cashEl = document.getElementById('dealer-sum-cash');
            if (cashEl) cashEl.textContent = '\u20B90';
            const payEl = document.getElementById('dealer-sum-payment');
            if (payEl) payEl.textContent = '\u20B90';
            
            const totalLabel = document.getElementById('dealer-cart-total-label');
            if (totalLabel) totalLabel.textContent = (!dealerMerchant || isHideTotals) ? 'Total Amount:' : 'Total Payment:';
            const cashRow = document.getElementById('dealer-cart-cash-row');
            if (cashRow) cashRow.style.display = (!dealerMerchant || isHideTotals) ? 'none' : 'flex';
            
            const weightEl = document.getElementById('dealer-cart-total-weight');
            if (weightEl) weightEl.textContent = '0.00';
            
            const submitBtn = document.getElementById('dealer-submit-btn');
            if (submitBtn) submitBtn.disabled = true;
            return;
        }

        if (emptyView) emptyView.style.display = 'none';
        if (filledView) filledView.style.display = 'block';
        const submitBtn = document.getElementById('dealer-submit-btn');
        if (submitBtn) submitBtn.disabled = false;
        
        let totalCheque = 0;
        let totalCash = 0;
        let grandTotal = 0;
        let totalWeight = 0;

        const groupedCart = {};
        const offerCartItems = [];

        cartItems.forEach(([cartKey, qty]) => {
            const { prodId, unit, variantId, isOffer, offerId } = parseCartKey(cartKey);
            if (isOffer) {
                const offer = (state.offers || []).find(o => o.id === offerId);
                if (offer) {
                    offerCartItems.push({ offer, qty, unit, cartKey });
                }
                return;
            }
            const prod = state.products.find(p => p.id === prodId);
            if (!prod) return;
            const cat = prod.category || 'Uncategorized';
            if (!groupedCart[cat]) groupedCart[cat] = [];
            groupedCart[cat].push({ prod, qty, unit, variantId, cartKey });
        });

        // 1. Regular Product Categories (Standard Blue Category Header & Regular Rate)
        getOrderedCategories(groupedCart).forEach(cat => {
            let catTotal = 0;
            const catHeader = document.createElement('div');
            catHeader.style = "background:#0e254f; color:#fff; padding:0.45rem 0.75rem; font-weight:700; font-size:0.85rem; margin-top:0.75rem; border-radius:6px 6px 0 0; display:flex; justify-content:space-between; align-items:center;";
            container.appendChild(catHeader);

            const itemsContainer = document.createElement('div');
            itemsContainer.style = "border:1px solid #cbd5e1; border-top:none; border-radius:0 0 6px 6px; padding:0.55rem; margin-bottom:0.6rem; background:#fff;";

            groupedCart[cat].forEach(itemData => {
                const { prod, qty, unit, variantId, cartKey } = itemData;
                const isBox = (unit === 'box' && prod.boxQty && prod.boxQty > 1);
                const totalPcs = isBox ? (qty * prod.boxQty) : qty;
                const activeVar = (variantId && typeof getProductVariant === 'function') ? getProductVariant(prod, variantId) : null;
                const pricing = dealerMerchant 
                    ? getMerchantPricing(dealerMerchant, prod, unit, variantId) 
                    : getMerchantPricing(null, prod, unit, variantId);
                
                const itemBill = totalPcs * pricing.billRate;
                const itemCash = totalPcs * (pricing.price - pricing.billRate);
                const itemTotal = totalPcs * pricing.price;
                const itemWeight = totalPcs * (prod.weight || 0);

                totalCheque += itemBill;
                totalCash += itemCash;
                catTotal += itemTotal;
                grandTotal += itemTotal;
                totalWeight += itemWeight;

                const row = document.createElement('div');
                row.className = 'dealer-cart-row';
                row.innerHTML = `
                    <div style="flex:1;">
                        <div class="dealer-cart-row-name">
                            ${prod.model}
                            ${activeVar ? `<span style="display:inline-block; font-size:0.72rem; font-weight:800; color:#0e254f; background:#fef3c7; border:1px solid #fcd34d; border-radius:4px; padding:1px 6px; margin-left:4px;">${activeVar.name}</span>` : ''}
                            <span style="display:inline-block; font-size:0.68rem; font-weight:700; color:#1d4ed8; background:#eff6ff; border:1px solid #bfdbfe; border-radius:3px; padding:1px 5px; margin-left:4px;">${prod.grade || 'Premium'}</span>
                            ${prod.material ? `<span style="display:inline-block; font-size:0.65rem; color:#475569; background:#f1f5f9; border:1px solid #cbd5e1; border-radius:3px; padding:1px 4px; margin-left:2px;">${prod.material}</span>` : ''}
                            ${isBox ? `<span style="display:inline-block; font-size:0.7rem; color:#1d4ed8; background:#eff6ff; border:1px solid #bfdbfe; border-radius:3px; padding:1px 6px; margin-left:4px; font-weight:700;">📦 ${qty} Box (${totalPcs} pcs)</span>` : ''}
                            ${(typeof isProductAsPerOrder === 'function' && isProductAsPerOrder(prod)) ? `<span style="display:inline-block; font-size:0.65rem; color:#2563eb; background:#eff6ff; border:1px solid #bfdbfe; border-radius:3px; padding:1px 4px; margin-left:4px; font-weight:700;">As Per Order</span>` : ''}
                        </div>
                        <div class="qty-adjuster-group" style="width: 100px; height: 26px; margin: 0.3rem 0;">
                            <button class="qty-adj-btn" style="font-size: 0.8rem;" onclick="dealerQtyChange('${cartKey}', -1)">-</button>
                            <input type="number" class="qty-adj-val" style="font-size: 0.75rem;" value="${qty}" onchange="dealerQtySet('${cartKey}', this.value)">
                            <button class="qty-adj-btn" style="font-size: 0.8rem;" onclick="dealerQtyChange('${cartKey}', +1)">+</button>
                        </div>
                        <div class="dealer-cart-row-sub">Rate: ₹${pricing.price.toLocaleString('en-IN')}/pc ${isBox ? `(₹${(pricing.price * prod.boxQty).toLocaleString('en-IN')}/box)` : ''}</div>
                    </div>
                    <div style="font-weight:700; text-align:right; color:#0e254f;">₹${itemTotal.toLocaleString('en-IN')}</div>
                `;
                itemsContainer.appendChild(row);
            });
            
            catHeader.innerHTML = `<span>${cat}</span><span>Total: ₹${catTotal.toLocaleString('en-IN')}</span>`;
            container.appendChild(itemsContainer);
        });

        // 2. Special Offers & Schemes Section (Vibrant Orange/Coral Color & Offer Rate)
        if (offerCartItems.length > 0) {
            let offerSectionTotal = 0;
            const offerHeader = document.createElement('div');
            offerHeader.style = "background: linear-gradient(135deg, #c2410c, #ea580c); color:#fff; padding:0.55rem 0.85rem; font-weight:800; font-size:0.9rem; margin-top:1rem; border-radius:6px 6px 0 0; display:flex; justify-content:space-between; align-items:center; box-shadow:0 3px 6px rgba(234,88,12,0.25);";
            container.appendChild(offerHeader);

            const offerContainer = document.createElement('div');
            offerContainer.style = "border:2px solid #fdba74; border-top:none; border-radius:0 0 6px 6px; padding:0.65rem; margin-bottom:0.75rem; background:#fffaf5;";

            offerCartItems.forEach(itemData => {
                const { offer, qty, cartKey } = itemData;
                const totalPcs = qty;
                const offPrice = parseFloat(offer.offerPrice) || 0;
                const offBillRate = (offer.billRate !== undefined && offer.billRate !== null && offer.billRate !== '') ? parseFloat(offer.billRate) : offPrice;
                const regPrice = parseFloat(offer.regularPrice) || 0;
                const itemTotal = totalPcs * offPrice;
                const itemBill = totalPcs * offBillRate;
                const itemCash = totalPcs * (offPrice - offBillRate);
                const itemWeight = totalPcs * 15;
                const savingsPerPc = regPrice > offPrice ? (regPrice - offPrice) : 0;
                const totalSavings = savingsPerPc * totalPcs;

                totalCheque += itemBill;
                totalCash += itemCash;
                offerSectionTotal += itemTotal;
                grandTotal += itemTotal;
                totalWeight += itemWeight;

                const row = document.createElement('div');
                row.className = 'dealer-cart-row';
                row.style = "background:#fff; border:1.5px solid #fed7aa; border-left:5px solid #ea580c; border-radius:6px; padding:0.6rem; margin-bottom:0.5rem; display:flex; justify-content:space-between; align-items:center; box-shadow:0 1px 3px rgba(234,88,12,0.08);";
                row.innerHTML = `
                    <div style="flex:1;">
                        <div class="dealer-cart-row-name" style="color:#9a3412; font-weight:800; font-size:0.92rem; display:flex; align-items:center; gap:0.4rem; flex-wrap:wrap;">
                            ${offer.model}
                            <span style="display:inline-flex; align-items:center; gap:3px; font-size:0.7rem; font-weight:800; color:#fff; background:#ea580c; border-radius:4px; padding:2px 7px;">
                                <i class="fa-solid fa-fire"></i> ${offer.badge || 'SPECIAL OFFER'}
                            </span>
                            ${offer.category ? `<span style="font-size:0.68rem; color:#64748b; background:#f1f5f9; border-radius:3px; padding:1px 5px;">${offer.category}</span>` : ''}
                        </div>
                        <div style="display:flex; align-items:center; gap:0.6rem; margin:0.35rem 0; flex-wrap:wrap;">
                            <div class="qty-adjuster-group" style="width: 105px; height: 26px;">
                                <button class="qty-adj-btn" style="font-size: 0.8rem;" onclick="dealerQtyChange('${cartKey}', -1)">-</button>
                                <input type="number" class="qty-adj-val" style="font-size: 0.75rem;" value="${qty}" onchange="dealerQtySet('${cartKey}', this.value)">
                                <button class="qty-adj-btn" style="font-size: 0.8rem;" onclick="dealerQtyChange('${cartKey}', +1)">+</button>
                            </div>
                            <button type="button" onclick="dealerQtySet('${cartKey}', 0)" title="Remove offer item" style="background:none; border:none; color:#ef4444; font-size:0.85rem; cursor:pointer; padding:2px 5px;">
                                <i class="fa-solid fa-trash-can"></i>
                            </button>
                            <span style="font-size:0.75rem; color:#c2410c; font-weight:700;"><i class="fa-solid fa-boxes-stacked"></i> Min Qty: ${offer.minQty || 1} pcs</span>
                        </div>
                        <div class="dealer-cart-row-sub" style="display:flex; gap:0.55rem; flex-wrap:wrap; align-items:center;">
                            ${regPrice > offPrice ? `<span style="text-decoration:line-through; color:#94a3b8; font-size:0.75rem;">₹${regPrice.toLocaleString('en-IN')}/pc</span>` : ''}
                            <span style="color:#ea580c; font-weight:800; font-size:0.88rem;">Offer Rate: ₹${offPrice.toLocaleString('en-IN')}/pc</span>
                            ${totalSavings > 0 ? `<span style="color:#15803d; font-weight:700; font-size:0.72rem; background:#dcfce7; border:1px solid #bbf7d0; padding:1px 6px; border-radius:4px;">Save ₹${totalSavings.toLocaleString('en-IN')}</span>` : ''}
                        </div>
                    </div>
                    <div style="font-weight:800; text-align:right; color:#ea580c; font-size:1.05rem;">₹${itemTotal.toLocaleString('en-IN')}</div>
                `;
                offerContainer.appendChild(row);
            });

            offerHeader.innerHTML = `<span><i class="fa-solid fa-fire" style="color:#fef08a;"></i> SPECIAL OFFERS &amp; SCHEMES</span><span>Total: ₹${offerSectionTotal.toLocaleString('en-IN')}</span>`;
            container.appendChild(offerContainer);
        }

        const gstRate = (state.settings && state.settings.gstRate !== undefined) ? state.settings.gstRate : 18;
        const gst = totalCheque * (gstRate / 100);
        const totalBill = totalCheque + gst;
        const totalPayment = totalBill + totalCash;

        const bBasic = document.getElementById('dealer-sum-basic');
        if (bBasic) bBasic.textContent = `₹${totalCheque.toLocaleString('en-IN')}`;
        const bGst = document.getElementById('dealer-sum-gst');
        if (bGst) bGst.textContent = `₹${gst.toLocaleString('en-IN')}`;
        const bBill = document.getElementById('dealer-sum-bill');
        if (bBill) bBill.textContent = `₹${totalBill.toLocaleString('en-IN')}`;
        const bCash = document.getElementById('dealer-sum-cash');
        if (bCash) bCash.textContent = `₹0`;
        const bPay = document.getElementById('dealer-sum-payment');
        if (bPay) bPay.textContent = `₹${grandTotal.toLocaleString('en-IN')}`;
        
        const totalLabel = document.getElementById('dealer-cart-total-label');
        if (totalLabel) totalLabel.textContent = 'Total Amount:';
        const cashRow = document.getElementById('dealer-cart-cash-row');
        if (cashRow) cashRow.style.display = 'none';
        if (breakdownEl) breakdownEl.style.display = 'none';
        
        const weightEl = document.getElementById('dealer-cart-total-weight');
        if (weightEl) weightEl.textContent = totalWeight.toFixed(2);
        
        document.getElementById('dealer-submit-btn').disabled = false;
        const totalBadgeQty = cartItems.reduce((s, [_, q]) => s + q, 0);
        updateFloatingDealerCartBtn(totalBadgeQty, grandTotal);
        
    }

    function handleCartSubmit() {
        if (!dealerMerchant) {
            closeModal('cart-modal');
            openModal('new-dealer-modal');
            return;
        }
        submitDealerOrder();
    }

    async function submitDealerOrder() {
        const cartItems = Object.entries(dealerCart);
        if (cartItems.length === 0) { alert('Please add items to your cart first.'); return; }
        if (!dealerMerchant) {
            syncDealerMerchantFromSession();
        }
        if (!dealerMerchant) {
            closeModal('cart-modal');
            openModal('new-dealer-modal');
            return;
        }

        const remark = document.getElementById('dealer-remark').value;
        const dateStr = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
        const isHideTotals = true; // PERMANENT: Never expose cash breakdown or bill rates in dealer portal

        let orderItems = [];
        let totalCheque = 0;
        let totalCash = 0;
        let totalWeight = 0;
        let totalItems = 0;

        cartItems.forEach(([cartKey, qty]) => {
            const { prodId, unit, variantId, isOffer, offerId } = parseCartKey(cartKey);
            if (isOffer) {
                const offer = (state.offers || []).find(o => o.id === offerId);
                if (!offer) return;
                const totalPcs = qty;
                const offerPrice = parseFloat(offer.offerPrice) || 0;
                const offerBillRate = (offer.billRate !== undefined && offer.billRate !== null && offer.billRate !== '') ? parseFloat(offer.billRate) : offerPrice;
                const billAmt = totalPcs * offerBillRate;
                const cashAmt = totalPcs * (offerPrice - offerBillRate);
                const itemWeight = 15;

                totalCheque += billAmt;
                totalCash += cashAmt;
                totalWeight += itemWeight * totalPcs;
                totalItems += totalPcs;

                orderItems.push({
                    productId: offer.productId || offer.id,
                    unit: 'pcs',
                    orderQty: qty,
                    boxQty: 1,
                    category: offer.category || 'Special Offers',
                    model: offer.model + ' [OFFER]',
                    grade: 'Premium',
                    material: '',
                    colour: 'Standard',
                    weight: itemWeight,
                    qty: totalPcs,
                    price: offerPrice,
                    billRate: offerBillRate,
                    isOffer: true,
                    offerId: offer.id,
                    badge: offer.badge || 'Special Offer'
                });
                return;
            }

            const prod = state.products.find(p => p.id === prodId);
            if (!prod) return;
            const isBox = (unit === 'box' && prod.boxQty && prod.boxQty > 1);
            const totalPcs = isBox ? (qty * prod.boxQty) : qty;
            const activeVar = (variantId && typeof getProductVariant === 'function') ? getProductVariant(prod, variantId) : null;
            const pricing = getMerchantPricing(dealerMerchant, prod, unit, variantId);

            const billAmt = totalPcs * pricing.billRate;
            const cashAmt = totalPcs * (pricing.price - pricing.billRate);
            const itemWeight = (prod.weight && prod.weight > 0) ? prod.weight : ((prod.model && prod.model.toLowerCase().includes('one piece')) ? 38 : 15);

            totalCheque += billAmt;
            totalCash += cashAmt;
            totalWeight += itemWeight * totalPcs;
            totalItems += totalPcs;

            orderItems.push({
                productId: prodId,
                unit: isBox ? 'box' : 'pcs',
                variantId: activeVar ? activeVar.id : null,
                variantName: activeVar ? activeVar.name : '',
                orderQty: qty,
                boxQty: isBox ? prod.boxQty : 1,
                category: prod.category || 'Uncategorized',
                model: activeVar ? `${prod.model} [${activeVar.name}]` : prod.model,
                baseModel: prod.model,
                grade: prod.grade || 'Premium',
                material: prod.material || '',
                colour: prod.colour,
                weight: itemWeight,
                qty: totalPcs,
                price: pricing.price,
                billRate: pricing.billRate
            });
        });

        const gstRate = (state.settings && state.settings.gstRate !== undefined) ? state.settings.gstRate : 18;
        const gst = totalCheque * (gstRate / 100);
        const newOrder = {
            id: "ord-" + Date.now(),
            timestamp: Date.now(),
            merchantId: dealerMerchant.id,
            date: dateStr,
            performerNo: "DEALER-WEB",
            remark: remark || "Submitted via Dealer Portal",
            items: orderItems,
            totalWeight: totalWeight,
            billBasic: totalCheque,
            gst: gst,
            freight: 0,
            totalBill: totalCheque + gst,
            totalCash: totalCash,
            status: "Pending",
            timeline: [{ status: "Pending", timestamp: Date.now() }]
        };
        const submitBtn = document.getElementById('dealer-submit-btn');
        const origBtnHtml = submitBtn ? submitBtn.innerHTML : '';
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending Order...';
        }
        try {
            let cloudSaved = false;
            if (typeof cloudSubmitOrder === 'function') {
                cloudSaved = await cloudSubmitOrder(newOrder);
            } else {
                state.orders.push(newOrder);
                saveState();
                cloudSaved = true;
            }
            if (!cloudSaved) {
                alert('⚠️ Order cloud server par send nathi thayo (Internet / Firebase connection check karo ane fari Send Order dabavo).');
                return;
            }
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                if (origBtnHtml) submitBtn.innerHTML = origBtnHtml;
            }
        }
        lastSubmittedOrder = newOrder;

        document.querySelector('#dealer-receipt-modal h2').innerHTML = `<i class="fa-solid fa-circle-check" style="color:#16a34a;"></i> Order Placed Successfully`;
        const receiptBody = document.getElementById('receipt-modal-body');
        const grandTotal = totalCheque + totalCash;

        const groupedOrderItems = {};
        orderItems.forEach(item => {
            const cat = item.category || 'Uncategorized';
            if (!groupedOrderItems[cat]) groupedOrderItems[cat] = [];
            groupedOrderItems[cat].push(item);
        });

        let tableHtml = '';
        getOrderedCategories(groupedOrderItems).forEach(cat => {
            let catTotal = 0;
            const itemsHtml = groupedOrderItems[cat].map(item => {
                catTotal += (item.qty * item.price);
                const qtyText = item.unit === 'box' ? `<b>${item.orderQty} Box</b><br><small style="color:#1d4ed8;">(${item.qty} pcs)</small>` : `${item.qty}`;
                const rateText = item.unit === 'box' ? `₹${item.price.toLocaleString('en-IN')}<br><small style="color:#64748b;">/pc in box</small>` : `₹${item.price.toLocaleString('en-IN')}`;
                const specText = `<small style="color:#64748b;">${item.grade || 'Premium'}${item.material ? ' • ' + item.material : ''} | ${item.colour}</small>`;
                return `
                    <tr style="border-bottom:1px dashed #e2e8f0;">
                        <td style="padding:0.3rem 0;"><b>${item.model}</b><br>${specText}</td>
                        <td>${qtyText}</td>
                        <td style="text-align:right;">${rateText}</td>
                    </tr>
                `;
            }).join('');

            tableHtml += `
                <tr style="background:#f1f5f9; border-top:1px solid #cbd5e1; border-bottom:1px solid #cbd5e1;">
                    <td colspan="3" style="padding:0.4rem; font-weight:700; font-size:0.8rem; color:#0e254f;">${cat}</td>
                </tr>
                ${itemsHtml}
            `;
        });

        const receiptSummaryHtml = `
            <div style="border-top:1px solid #0e254f; padding-top:0.5rem; font-size:0.85rem;">
                <div style="display:flex; justify-content:space-between; margin-bottom:0.25rem;"><span>Total Items:</span><b>${totalItems} pcs</b></div>
                ${totalWeight > 0 ? `<div style="display:flex; justify-content:space-between; margin-bottom:0.25rem;"><span>Total Order Weight:</span><b>${totalWeight.toFixed(2)} kg</b></div>` : ''}
                <div style="display:flex; justify-content:space-between; font-size:1rem; font-weight:800; color:#0e254f; border-top:1px dashed #cbd5e1; margin-top:0.3rem; padding-top:0.3rem;">
                    <span>Total Amount:</span><b>₹${grandTotal.toLocaleString('en-IN')}</b>
                </div>
            </div>
        `;

        const tableHeaderCols = '<th>Item</th><th>Qty</th><th style="text-align:right;">Rate</th>';

        receiptBody.innerHTML = `
            <div style="border-bottom:1px solid #cbd5e1; padding-bottom:0.5rem; margin-bottom:0.75rem;">
                <div><b>Party:</b> ${dealerMerchant.name}</div>
                <div><b>Date:</b> ${dateStr} | <b>Ref:</b> ${newOrder.id}</div>
            </div>
            <table style="width:100%; border-collapse:collapse; margin-bottom:0.75rem;">
                <thead>
                    <tr style="border-bottom:1px solid #0e254f; text-align:left;">
                        ${tableHeaderCols}
                    </tr>
                </thead>
                <tbody>
                    ${tableHtml}
                </tbody>
            </table>
            ${receiptSummaryHtml}
        `;

        let msg = `*NEW DEALER ORDER REQUEST*\n-----------------------------\n`;
        msg += `*From:* ${dealerMerchant.name}\n*Date:* ${dateStr}\n\n`;
        getOrderedCategories(groupedOrderItems).forEach(cat => {
            msg += `*${cat.toUpperCase()}*\n`;
            let catTotal = 0;
            groupedOrderItems[cat].forEach((item, i) => {
                catTotal += (item.qty * item.price);
                const qtyWa = item.unit === 'box' ? `📦 ${item.orderQty} Box (${item.qty} pcs)` : `${item.qty} pcs`;
                const rateWa = item.unit === 'box' ? `₹${item.price.toLocaleString('en-IN')}/pc` : `₹${item.price.toLocaleString('en-IN')}`;
                const matWa = item.material ? ` [${item.material}]` : '';
                if (isHideTotals) {
                    msg += `- ${item.model} (${item.grade || 'Premium'}${matWa}/${item.colour}) × ${qtyWa} @ ${rateWa}\n`;
                } else {
                    msg += `- ${item.model} (${item.grade || 'Premium'}${matWa}/${item.colour}) × ${qtyWa} = ₹${(item.qty * item.price).toLocaleString('en-IN')}\n`;
                }
            });
            if (!isHideTotals) {
                msg += `_Subtotal: ₹${catTotal.toLocaleString('en-IN')}_\n\n`;
            } else {
                msg += `\n`;
            }
        });
        msg += `-----------------------------\n`;
        msg += `*Total Items:* ${totalItems} pcs\n`;
        if (totalWeight > 0) msg += `*Total Weight:* ${totalWeight.toFixed(2)} kg\n`;
        msg += `*Total Order Value:* ₹${grandTotal.toLocaleString('en-IN')}\n`;

        const adminWA = (state.settings && state.settings.adminWA) ? state.settings.adminWA : "919876543210";
        document.getElementById('receipt-wa-btn').onclick = () => {
            window.open(`https://api.whatsapp.com/send?phone=${adminWA}&text=${encodeURIComponent(msg)}`, '_blank');
        };

        closeModal('cart-modal');
        openModal('dealer-receipt-modal');
        dealerCart = {};
        localStorage.removeItem("bms_dealer_cart");
        document.getElementById('dealer-remark').value = '';
        renderDealerCart();
        renderDealerCatalog();
    }

    function printDealerReceiptPDF() {
        if (!lastSubmittedOrder) return;
        printInvoice(lastSubmittedOrder.id);
    }

    function viewDealerReceipt(orderId) {
        const order = state.orders.find(o => o.id === orderId);
        if (!order) return;
        
        lastSubmittedOrder = order;
        const isHideTotals = true; // PERMANENT: Never expose cash breakdown or bill rates in dealer portal

        const receiptBody = document.getElementById('receipt-modal-body');
        const groupedOrderItems = {};
        let totalItems = 0;
        let totalWeight = 0;
        
        order.items.forEach(item => {
            const cat = item.category || 'Uncategorized';
            if (!groupedOrderItems[cat]) groupedOrderItems[cat] = [];
            groupedOrderItems[cat].push(item);
            totalItems += (item.qty || 0);
            const w = (item.weight && item.weight > 0) ? item.weight : ((state.products.find(p => p.id === item.productId || (p.model && item.model && p.model.toLowerCase() === item.model.toLowerCase())) || {}).weight || 15);
            totalWeight += w * (item.qty || 0);
        });

        const totalCheque = order.billBasic || 0;
        const totalCash = order.totalCash || 0;
        const grandTotal = totalCheque + totalCash;
        const gstRate = (state.settings && state.settings.gstRate !== undefined) ? state.settings.gstRate : 18;

        let tableHtml = '';
        getOrderedCategories(groupedOrderItems).forEach(cat => {
            let catTotal = 0;
            const itemsHtml = groupedOrderItems[cat].map(item => {
                catTotal += (item.qty * item.price);
                const qtyText = item.unit === 'box' ? `<b>${item.orderQty} Box</b><br><small style="color:#1d4ed8;">(${item.qty} pcs)</small>` : `${item.qty}`;
                const rateText = item.unit === 'box' ? `₹${item.price.toLocaleString('en-IN')}<br><small style="color:#64748b;">/pc in box</small>` : `₹${item.price.toLocaleString('en-IN')}`;
                if (isHideTotals) {
                    return `
                        <tr style="border-bottom:1px dashed #e2e8f0;">
                            <td style="padding:0.3rem 0;"><b>${item.model}</b><br><small>${item.grade}/${item.colour}</small></td>
                            <td>${qtyText}</td>
                            <td style="text-align:right;">${rateText}</td>
                        </tr>
                    `;
                }
                return `
                    <tr style="border-bottom:1px dashed #e2e8f0;">
                        <td style="padding:0.3rem 0;"><b>${item.model}</b><br><small>${item.grade}/${item.colour}</small></td>
                        <td>${qtyText}</td>
                        <td>${rateText}</td>
                        ${(totalCash > 0) ? `<td style="color:#16a34a; font-size:0.85rem;">₹${(item.billRate || 0).toLocaleString('en-IN')}</td>` : ''}
                        <td style="text-align:right;">₹${(item.qty * item.price).toLocaleString('en-IN')}</td>
                    </tr>
                `;
            }).join('');

            tableHtml += `
                <tr style="background:#f1f5f9; border-top:1px solid #cbd5e1; border-bottom:1px solid #cbd5e1;">
                    <td colspan="3" style="padding:0.4rem; font-weight:700; font-size:0.8rem; color:#0e254f;">${cat}</td>
                </tr>
                ${itemsHtml}
            `;
        });

        const receiptSummaryHtml = `
            <div style="border-top:1px solid #0e254f; padding-top:0.5rem; font-size:0.85rem;">
                <div style="display:flex; justify-content:space-between; margin-bottom:0.25rem;"><span>Total Items:</span><b>${totalItems} pcs</b></div>
                ${totalWeight > 0 ? `<div style="display:flex; justify-content:space-between; margin-bottom:0.25rem;"><span>Total Order Weight:</span><b>${totalWeight.toFixed(2)} kg</b></div>` : ''}
                <div style="display:flex; justify-content:space-between; font-size:1rem; font-weight:800; color:#0e254f; border-top:1px dashed #cbd5e1; margin-top:0.3rem; padding-top:0.3rem;">
                    <span>Total Amount:</span><b>₹${(order.total || grandTotal).toLocaleString('en-IN')}</b>
                </div>
            </div>
        `;

        const tableHeaderCols = '<th>Item</th><th>Qty</th><th style="text-align:right;">Rate</th>';

        receiptBody.innerHTML = `
            <div style="border-bottom:1px solid #cbd5e1; padding-bottom:0.5rem; margin-bottom:0.75rem;">
                <div><b>Party:</b> ${dealerMerchant.name}</div>
                <div><b>Date:</b> ${order.date} | <b>Ref:</b> ${order.id}</div>
            </div>
            <div style="margin-bottom:0.75rem;">
                ${(order.transportName || order.lrNo) ? `<div style="font-size:0.82rem; color:#0e254f; margin-top:0.25rem;"><i class="fa-solid fa-truck-fast" style="color:#2563eb;"></i> <b>Transport:</b> ${order.transportName || '-'} | <b>LR No:</b> ${order.lrNo || '-'} ${order.vehicleNo ? `| <b>Veh:</b> ${order.vehicleNo}` : ''}</div>` : ''}
            </div>
            <table style="width:100%; border-collapse:collapse; margin-bottom:0.75rem;">
                <thead>
                    <tr style="border-bottom:1px solid #0e254f; text-align:left;">
                        ${tableHeaderCols}
                    </tr>
                </thead>
                <tbody>
                    ${tableHtml}
                </tbody>
            </table>
            ${receiptSummaryHtml}
        `;

        let msg = `*DEALER ORDER*\n-----------------------------\n`;
        msg += `*From:* ${dealerMerchant.name}\n*Date:* ${order.date}\n\n`;
        getOrderedCategories(groupedOrderItems).forEach(cat => {
            msg += `*${cat.toUpperCase()}*\n`;
            let catTotal = 0;
            groupedOrderItems[cat].forEach((item, i) => {
                catTotal += (item.qty * item.price);
                if (isHideTotals) {
                    msg += `- ${item.model} (${item.grade}/${item.colour}) × ${item.qty} @ ₹${item.price.toLocaleString('en-IN')}\n`;
                } else {
                    msg += `- ${item.model} (${item.grade}/${item.colour}) × ${item.qty} = ₹${(item.qty * item.price).toLocaleString('en-IN')}\n`;
                }
            });
            if (!isHideTotals) {
                msg += `_Subtotal: ₹${catTotal.toLocaleString('en-IN')}_\n\n`;
            } else {
                msg += `\n`;
            }
        });
        msg += `-----------------------------\n`;
        msg += `*Total Items:* ${totalItems} pcs\n`;
        if (totalWeight > 0) msg += `*Total Weight:* ${totalWeight.toFixed(2)} kg\n`;
        msg += `*Total Order Value:* ₹${(order.total || grandTotal).toLocaleString('en-IN')}\n`;
        const adminWA = (state.settings && state.settings.adminWA) ? state.settings.adminWA : "919876543210";
        document.getElementById('receipt-wa-btn').onclick = () => {
            window.open(`https://api.whatsapp.com/send?phone=${adminWA}&text=${encodeURIComponent(msg)}`, '_blank');
        };

        openModal('dealer-receipt-modal');
    }

    function getProductSVG(category) {
        const icons = {
            'Ceramic Sanitary Ware': `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><ellipse cx="32" cy="50" rx="20" ry="8" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/><path d="M12 50 Q10 30 20 22 Q26 18 32 18 Q38 18 44 22 Q54 30 52 50" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.5"/><ellipse cx="32" cy="22" rx="12" ry="4" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/><rect x="26" y="10" width="12" height="12" rx="3" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/></svg>`,
            'Kitchen Sinks': `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect x="8" y="18" width="48" height="32" rx="4" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/><rect x="14" y="24" width="36" height="20" rx="3" fill="#f8fafc" stroke="#94a3b8" stroke-width="1"/><circle cx="32" cy="34" r="3" fill="#94a3b8"/><rect x="30" y="14" width="4" height="8" rx="2" fill="#cbd5e1" stroke="#94a3b8" stroke-width="1"/></svg>`,
            'Vanity Cabinets & Mirrors': `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect x="8" y="30" width="48" height="26" rx="4" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/><rect x="8" y="10" width="48" height="18" rx="3" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.5"/><rect x="14" y="36" width="16" height="14" rx="2" fill="#f8fafc" stroke="#94a3b8" stroke-width="1"/><rect x="34" y="36" width="16" height="14" rx="2" fill="#f8fafc" stroke="#94a3b8" stroke-width="1"/></svg>`,
            'Drain Covers & Accessories': `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="32" r="24" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/><circle cx="32" cy="32" r="18" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1"/><circle cx="32" cy="32" r="5" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1"/></svg>`,
            'Steel Sink': `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect x="8" y="18" width="48" height="32" rx="4" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/><rect x="14" y="24" width="36" height="20" rx="3" fill="#f8fafc" stroke="#94a3b8" stroke-width="1"/><circle cx="32" cy="34" r="3" fill="#94a3b8"/><rect x="30" y="14" width="4" height="8" rx="2" fill="#cbd5e1" stroke="#94a3b8" stroke-width="1"/></svg>`,
            'Handmade Sink': `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><path d="M10 48 L10 22 Q10 16 16 16 L48 16 Q54 16 54 22 L54 48 Z" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/><path d="M16 48 L16 26 Q16 22 20 22 L44 22 Q48 22 48 26 L48 48 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1"/><circle cx="32" cy="35" r="2.5" fill="#94a3b8"/></svg>`,
            'Designer Table Top': `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><ellipse cx="32" cy="32" rx="22" ry="14" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/><ellipse cx="32" cy="32" rx="16" ry="10" fill="#f8fafc" stroke="#94a3b8" stroke-width="1"/><ellipse cx="32" cy="33" rx="4" ry="3" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1"/></svg>`,
            'Vanity Set': `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect x="8" y="30" width="48" height="26" rx="4" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/><rect x="8" y="10" width="48" height="18" rx="3" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1.5"/><rect x="14" y="36" width="16" height="14" rx="2" fill="#f8fafc" stroke="#94a3b8" stroke-width="1"/><rect x="34" y="36" width="16" height="14" rx="2" fill="#f8fafc" stroke="#94a3b8" stroke-width="1"/></svg>`,
            'Manhole Cover': `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="32" r="24" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/><circle cx="32" cy="32" r="18" fill="#f1f5f9" stroke="#94a3b8" stroke-width="1"/><circle cx="32" cy="32" r="5" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1"/></svg>`,
            'Quartz Sink': `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><rect x="8" y="18" width="48" height="32" rx="6" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/><rect x="14" y="24" width="15" height="20" rx="3" fill="#f8fafc" stroke="#94a3b8" stroke-width="1"/><rect x="35" y="24" width="15" height="20" rx="3" fill="#f8fafc" stroke="#94a3b8" stroke-width="1"/></svg>`
        };
        return icons[category] || icons['Ceramic Sanitary Ware'];
    }

    document.addEventListener('DOMContentLoaded', dealerInit);
    document.addEventListener('DOMContentLoaded', () => {
        const pinInput = document.getElementById('dealer-pin-input');
        if (pinInput) {
            pinInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') dealerLoginViaPIN();
            });
        }
        const idInput = document.getElementById('dealer-login-id');
        if (idInput) {
            idInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    if (pinInput) pinInput.focus();
                }
            });
        }
    });

    function printInvoice(orderId) {
        const order = state.orders.find(o => o.id === orderId);
        const m = state.merchants.find(x => x.id === order.merchantId);
        if (!order || !m) return;
        const company = (state.settings && state.settings.companyName) ? state.settings.companyName : "Shree Ram Bathware";
        const gstRate = (state.settings && state.settings.gstRate !== undefined) ? state.settings.gstRate : 18;

        const printWin = window.open("", "_blank");
        printWin.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Invoice - ${order.performerNo}</title>
                <style>
                    body { font-family: sans-serif; padding: 20px; color: #000; }
                    h1 { margin-bottom: 5px; font-size: 22px; text-transform: uppercase; }
                    .meta-table, .items-table { width: 100%; border-collapse: collapse; margin-top: 15px; }
                    .meta-table td { padding: 5px; font-size: 14px; }
                    .items-table th, .items-table td { border: 1px solid #000; padding: 8px; font-size: 13px; text-align: left; }
                    .items-table th { background: #f0f0f0; }
                    .num { text-align: right; }
                    .totals-row { font-weight: bold; background: #fafafa; }
                </style>
            </head>
            <body>
                <h1>${company}</h1>
                <p style="margin:0; font-size:14px;">TAX INVOICE / ORDER DISPATCH MEMO</p>
                <table class="meta-table">
                    <tr><td><b>Invoice Date:</b> ${order.date}</td><td><b>Ref / Performer No:</b> ${order.performerNo}</td></tr>
                    <tr><td><b>Buyer Name:</b> ${m.name}</td><td><b>WhatsApp:</b> +${m.phone}</td></tr>
                    <tr><td colspan="2"><b>Address:</b> ${m.address}</td></tr>
                </table>
                <table class="items-table">
                    <thead>
                        <tr><th>#</th><th>Model Name</th><th>Grade</th><th>Colour</th><th class="num">Qty</th><th class="num">Rate</th><th class="num">Total</th></tr>
                    </thead>
                    <tbody>
                        ${(() => {
                            const groupedItems = {};
                            order.items.forEach(item => {
                                const cat = item.category || 'Uncategorized';
                                if (!groupedItems[cat]) groupedItems[cat] = [];
                                groupedItems[cat].push(item);
                            });
                            
                            let html = '';
                            let index = 1;
                            let totalOrderQty = 0;
                            getOrderedCategories(groupedItems).forEach(cat => {
                                let catSub = 0;
                                const rows = groupedItems[cat].map(item => {
                                    const itemSub = (item.qty * item.price);
                                    catSub += itemSub;
                                    totalOrderQty += (item.qty || 0);
                                    return `
                                        <tr>
                                            <td>${index++}</td>
                                            <td><b>${item.model}</b></td>
                                            <td>${item.grade}</td>
                                            <td>${item.colour}</td>
                                            <td class="num">${item.qty}</td>
                                            <td class="num">₹${item.price.toLocaleString('en-IN')}</td>
                                            <td class="num">₹${itemSub.toLocaleString('en-IN')}</td>
                                        </tr>
                                    `;
                                }).join("");
                                html += `
                                    <tr style="background:#f1f5f9;"><td colspan="6"><b>${cat}</b></td><td class="num"><b>₹${catSub.toLocaleString('en-IN')}</b></td></tr>
                                    ${rows}
                                `;
                            });
                            return html;
                        })()}
                    </tbody>
                    <tfoot>
                        <tr class="totals-row" style="border-top: 2px solid #000; font-weight:900; font-size:14px;">
                            <td colspan="4">TOTAL</td>
                            <td class="num" style="text-align: center;">${order.totalItems || order.items.reduce((s,x)=>s+(x.qty||0),0)} pcs</td>
                            <td colspan="2" class="num" style="text-align: right; padding-right:12px;">₹${(order.total || 0).toLocaleString('en-IN')}</td>
                        </tr>
                        ${(order.weight || order.totalWeight) ? `<tr class="totals-row"><td colspan="4">TOTAL WEIGHT</td><td colspan="3" class="num" style="text-align: right; padding-right:12px;">${(order.weight || order.totalWeight).toFixed(2)} kg</td></tr>` : ''}
                    </tfoot>
                </table>
                ${order.remark ? `<p style="margin-top:15px; font-size:13px;"><b>Remark:</b> ${order.remark}</p>` : ''}
                <script>window.print();<\/script>
            </body>
            </html>
        `);
        printWin.document.close();
    }

    let currentLightboxIndex = 0;
let totalLightboxSlides = 0;

function updateLightboxNav() {
    const navBar = document.getElementById("lightbox-nav-bar");
    const dots = document.getElementById("lightbox-dots");
    const prevBtn = document.getElementById("lightbox-prev-btn");
    const nextBtn = document.getElementById("lightbox-next-btn");

    if (!navBar) return;

    if (totalLightboxSlides > 1) {
        navBar.style.display = "flex";
        if (dots) dots.textContent = `${currentLightboxIndex + 1} / ${totalLightboxSlides}`;
        if (prevBtn) prevBtn.style.opacity = currentLightboxIndex === 0 ? "0.45" : "1";
        if (nextBtn) nextBtn.style.opacity = currentLightboxIndex === totalLightboxSlides - 1 ? "0.45" : "1";
    } else {
        navBar.style.display = "none";
    }
}

function prevLightboxSlide() {
    if (currentLightboxIndex > 0) {
        currentLightboxIndex--;
        scrollLightboxToIndex(currentLightboxIndex);
    }
}

function nextLightboxSlide() {
    if (currentLightboxIndex < totalLightboxSlides - 1) {
        currentLightboxIndex++;
        scrollLightboxToIndex(currentLightboxIndex);
    }
}

function scrollLightboxToIndex(idx) {
    const gallery = document.getElementById("lightbox-gallery");
    if (!gallery) return;
    const items = gallery.querySelectorAll(".lightbox-gallery-item");
    if (items[idx]) {
        items[idx].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
    updateLightboxNav();
}

function closeLightbox(e) {
    if (e && e.stopPropagation) e.stopPropagation();
    const modal = document.getElementById("lightbox-modal");
    if (modal) modal.classList.remove("active");
    currentLightboxIndex = 0;
    totalLightboxSlides = 0;
}

function openLightbox(imgSrc, caption) {
    if (!imgSrc) return;
    const modal = document.getElementById("lightbox-modal");
    const gallery = document.getElementById("lightbox-gallery");
    const cap = document.getElementById("lightbox-caption");
    if (!modal || !gallery) return;

    currentLightboxIndex = 0;
    totalLightboxSlides = 1;

    if (cap) cap.textContent = caption || 'Product Photo';
    gallery.innerHTML = `<div class="lightbox-gallery-item"><img src="${imgSrc}" alt="${caption || 'Product Photo'}"></div>`;
    gallery.scrollLeft = 0;
    gallery.scrollTop = 0;
    modal.classList.add("active");
    updateLightboxNav();
}

function openGallery(prodId) {
    if (window._ignoreGalleryClickUntil && Date.now() < window._ignoreGalleryClickUntil) return;
    let p = (state.products || []).find(x => x.id === prodId);
    let offer = (state.offers || []).find(x => x.id === prodId);
    if (!p && offer) {
        p = (state.products || []).find(x => x.id === offer.productId) || {};
    }
    if (!p && !offer) return;

    const images = [];
    if (offer && offer.image && offer.image !== 'logo.png') {
        images.push(offer.image);
    }
    if (p && p.imagesBase64 && p.imagesBase64.length > 0) {
        p.imagesBase64.forEach(img => { if (img && !images.includes(img)) images.push(img); });
    } else if (p.imageBase64 && !images.includes(p.imageBase64)) {
        images.push(p.imageBase64);
    }
    if (p && p.images && p.images.length > 0) {
        p.images.forEach(img => { if (img && !images.includes(img)) images.push(img); });
    } else if (p && p.image && !images.includes(p.image)) {
        images.push(p.image);
    }

    const hasVideo = !!(p && (p.videoUrl || p.videoBase64));
    if (images.length === 0 && !hasVideo) return;

    const modal = document.getElementById("lightbox-modal");
    const gallery = document.getElementById("lightbox-gallery");
    const cap = document.getElementById("lightbox-caption");
    if (!modal || !gallery) return;

    const titleText = offer ? (offer.model || p.model || 'Special Offer') : p.model;
    const gradeText = p && p.grade ? ` - ${p.grade}` : '';
    const colourText = p && p.colour ? ` / ${p.colour}` : '';
    const offerSuffix = offer ? ' (Special Offer)' : '';
    if (cap) cap.textContent = `${titleText}${gradeText}${colourText}${offerSuffix}`;

    gallery.innerHTML = '';
    currentLightboxIndex = 0;
    let slideCount = 0;

    if (hasVideo) {
        slideCount++;
        const vSrc = p.videoUrl || p.videoBase64;
        const vItem = document.createElement('div');
        vItem.className = 'lightbox-gallery-item';
        const ytEmbed = typeof getYouTubeEmbedUrl === 'function' ? getYouTubeEmbedUrl(p.videoUrl) : null;
        if (ytEmbed) {
            vItem.innerHTML = `
                <div style="position:relative; width:100%; padding-bottom:56.25%; height:0; overflow:hidden; border-radius:8px; background:#000;">
                    <iframe src="${ytEmbed}" style="position:absolute; top:0; left:0; width:100%; height:100%; border:0;" allowfullscreen></iframe>
                </div>
            `;
        } else {
            vItem.innerHTML = `
                <video controls playsinline style="width:100%; max-height:360px; border-radius:8px; background:#000; display:block;" src="${vSrc}"></video>
            `;
        }
        gallery.appendChild(vItem);
    }

    images.forEach((src, idx) => {
        slideCount++;
        const item = document.createElement('div');
        item.className = 'lightbox-gallery-item';
        item.innerHTML = `
            ${images.length > 1 ? `<span class="gallery-badge">${idx + 1} / ${images.length}</span>` : ''}
            <img src="${src}" alt="${titleText} - Photo ${idx + 1}">
        `;
        gallery.appendChild(item);
    });

    totalLightboxSlides = slideCount;

    gallery.onscroll = () => {
        const itemWidth = gallery.clientWidth;
        if (itemWidth > 0) {
            const idx = Math.round(gallery.scrollLeft / itemWidth);
            if (idx !== currentLightboxIndex && idx >= 0 && idx < totalLightboxSlides) {
                currentLightboxIndex = idx;
                updateLightboxNav();
            }
        }
    };

    gallery.scrollLeft = 0;
    gallery.scrollTop = 0;
    modal.classList.add("active");
    updateLightboxNav();
}

function openLightboxFromCard(prodId, caption) {
    openGallery(prodId);
}

window.openLightbox = openLightbox;
window.openGallery = openGallery;
window.closeLightbox = closeLightbox;
window.prevLightboxSlide = prevLightboxSlide;
window.nextLightboxSlide = nextLightboxSlide;

window.viewTimeline = typeof viewTimeline !== 'undefined' ? viewTimeline : function(id) { if (typeof window.viewTimeline === 'function') window.viewTimeline(id); };

window.dealerQtyChange = dealerQtyChange;
window.dealerQtySet = dealerQtySet;
window.parseCartKey = parseCartKey;
window.setDealerCardUnit = setDealerCardUnit;
window.setDealerCardVariant = setDealerCardVariant;

// ==========================================
// DEALER SPECIAL OFFERS LOGIC
// ==========================================
function renderDealerOffers() {
    const grid = document.getElementById('dealer-offers-grid');
    if (!grid) return;
    grid.innerHTML = '';

    const activeOffers = (state.offers || []).filter(o => o.active);
    const countBadge = document.getElementById('offers-count-badge');
    if (countBadge) countBadge.textContent = `${activeOffers.length} Offers Active`;

    if (activeOffers.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1 / -1; padding: 3rem 1rem; text-align: center; color: #64748b; background: #fff; border-radius: 8px; border: 1px dashed #cbd5e1;">
                <i class="fa-solid fa-tags" style="font-size: 3rem; color: #cbd5e1; margin-bottom: 1rem;"></i>
                <h3 style="color: #0e254f; margin: 0 0 0.5rem 0;">No Special Offers Available Currently</h3>
                <p style="margin: 0; font-size: 0.9rem;">Please check back soon or browse our regular products catalog.</p>
            </div>
        `;
        return;
    }

    activeOffers.forEach(offer => {
        const prod = (state.products || []).find(p => p.id === offer.productId) || {};
        if (offer.productId && prod && prod.isHidden === true) return;
        const imgList = (offer.imagesBase64 && offer.imagesBase64.length > 0)
            ? offer.imagesBase64
            : (offer.image ? [offer.image] : [])
                .concat(prod.imagesBase64 && prod.imagesBase64.length > 0 ? prod.imagesBase64 : (prod.imageBase64 ? [prod.imageBase64] : []))
                .filter(Boolean);
        const imgSrc = imgList.length > 0 ? imgList[0] : (offer.image || prod.image || '');

        const regPrice = parseFloat(offer.regularPrice) || prod.price || 0;
        const offPrice = parseFloat(offer.offerPrice) || 0;
        const savings = regPrice > offPrice ? (regPrice - offPrice) : 0;
        const discountPct = regPrice > 0 ? Math.round(((regPrice - offPrice) / regPrice) * 100) : 0;
        const minQty = offer.minQty || 1;
        const cartKey = `offer:${offer.id}`;
        const offerCartQty = dealerCart[cartKey] || 0;
        const isInCart = offerCartQty > 0;

        const card = document.createElement('div');
        card.className = `dealer-prod-card ${isInCart ? 'in-cart' : ''}`;
        card.id = `dcard-${cartKey}`;
        card.style.position = 'relative';

        const dotsHtml = imgList.length > 1 ? `
            <div class="amazon-slider-dots" id="amz-dots-${cartKey}">
                ${imgList.map((_, i) => `<span class="amazon-slider-dot ${i === 0 ? 'active' : ''}" onclick="event.stopPropagation(); switchAmazonSlide('${cartKey}', ${i})"></span>`).join('')}
            </div>
        ` : '';

        const arrowsHtml = imgList.length > 1 ? `
            <button class="amazon-slider-arrow prev" onclick="event.stopPropagation(); navAmazonSlide('${cartKey}', -1)"><i class="fa-solid fa-chevron-left"></i></button>
            <button class="amazon-slider-arrow next" onclick="event.stopPropagation(); navAmazonSlide('${cartKey}', 1)"><i class="fa-solid fa-chevron-right"></i></button>
        ` : '';

        const imgHtml = (imgSrc && imgSrc !== 'logo.png')
            ? `<div class="dealer-prod-image" style="position:relative; cursor:pointer;" onclick="openOfferGallery('${offer.id}')"><img id="main-img-${cartKey}" src="${imgSrc}" alt="${offer.model}" style="width:100%; height:100%; max-width:100%; max-height:100%; object-fit:cover; border-radius:4px; display:block; margin:auto;">${arrowsHtml}</div>`
            : `<div class="dealer-prod-image" style="position:relative; cursor:pointer;" onclick="openOfferGallery('${offer.id}')">${getProductSVG(offer.category || prod.category || 'Ceramic Sanitary Ware')}</div>`;

        const offerBadgeHtml = `
            <span style="display:inline-flex; align-items:center; gap:3px; font-size:0.68rem; font-weight:800; background:linear-gradient(135deg, #ef4444, #dc2626); color:#fff; border-radius:4px; padding:2px 7px; text-transform:uppercase; letter-spacing:0.5px; box-shadow:0 1px 3px rgba(220,38,38,0.25);">
                <i class="fa-solid fa-fire"></i> ${offer.badge || (discountPct > 0 ? `${discountPct}% OFF` : 'SPECIAL BULK OFFER')}
            </span>
        `;

card.innerHTML = `
            ${imgHtml}
            ${dotsHtml}
            <div class="dealer-prod-name">${offer.model}</div>
            <div style="display:flex; align-items:center; flex-wrap:wrap; gap:4px; margin:0.25rem 0 0.4rem 0;">
                ${offerBadgeHtml}
                <span style="display:inline-block; font-size:0.68rem; font-weight:800; background:#fef2f2; color:#b91c1c; border:1px solid #fecaca; border-radius:4px; padding:1px 6px;">
                    <i class="fa-solid fa-boxes-stacked"></i> Min ${minQty} pcs
                </span>
                ${offer.category ? `<span style="display:inline-block; font-size:0.68rem; font-weight:600; color:#475569; background:#f1f5f9; border:1px solid #cbd5e1; border-radius:4px; padding:1px 6px;">${offer.category}</span>` : ''}
            </div>
            ${prod.id ? `
                <button type="button" class="dealer-specs-btn" onclick="event.stopPropagation(); openProductSpecsModal('${prod.id}')">
                    <i class="fa-solid fa-circle-info"></i> View Details
                </button>
            ` : ''}
            ${isInCart ? `
                <div style="font-size:0.68rem; color:#16a34a; background:#f0fdf4; border:1px solid #bbf7d0; border-radius:4px; padding:2px 6px; margin:2px 0; font-weight:700;">
                    <i class="fa-solid fa-circle-check"></i> In Cart: ${offerCartQty} pcs
                </div>
            ` : ''}
            <div style="display:flex; justify-content:space-between; align-items:baseline; margin-top:auto; gap:0.25rem;">
                <div>
                    <div class="dealer-prod-price" style="color:#dc2626;">&#8377;${offPrice.toLocaleString('en-IN')}<span style="font-size:0.72rem; font-weight:normal; color:#64748b;">/pc</span></div>
                    ${regPrice > offPrice ? `<div style="font-size:0.7rem; color:#94a3b8; text-decoration:line-through;">&#8377;${regPrice.toLocaleString('en-IN')}</div>` : ''}
                </div>
                ${savings > 0 ? `<div style="font-size:0.65rem; color:#16a34a; font-weight:700; background:#dcfce7; padding:1px 5px; border-radius:4px;">Save &#8377;${savings.toLocaleString('en-IN')}</div>` : ''}
            </div>
            <div class="qty-adjuster-group" style="margin-top:0.35rem;">
                <button type="button" class="qty-adj-btn" onclick="event.stopPropagation(); dealerQtyChange('${cartKey}', -${minQty})">&minus;</button>
                <input type="number" class="qty-adj-val" id="dqty-${cartKey}" value="${offerCartQty || minQty}" min="${minQty}" step="${minQty}" onchange="dealerQtySet('${cartKey}', this.value)" onclick="event.stopPropagation()">
                <button type="button" class="qty-adj-btn" onclick="event.stopPropagation(); dealerQtyChange('${cartKey}', +${minQty})">+</button>
            </div>
            ${!isInCart ? `
                <button type="button" class="btn btn-primary" style="margin-top:0.35rem; width:100%; background:#dc2626; border-color:#dc2626; font-size:0.75rem; font-weight:700; padding:0.4rem; display:flex; align-items:center; justify-content:center; gap:0.35rem; border-radius:4px; cursor:pointer;" onclick="event.stopPropagation(); addOfferToCart('${offer.id}')">
                    <i class="fa-solid fa-cart-plus"></i> Add to Order
                </button>
            ` : `
                <button type="button" style="margin-top:0.35rem; width:100%; background:#16a34a; color:#fff; border:none; font-size:0.75rem; font-weight:700; padding:0.4rem; display:flex; align-items:center; justify-content:center; gap:0.35rem; border-radius:4px; cursor:pointer;" onclick="event.stopPropagation(); openModal('cart-modal')">
                    <i class="fa-solid fa-bag-shopping"></i> View in Cart
                </button>
            `}
        `;
        grid.appendChild(card);
    });
}
window.renderDealerOffers = renderDealerOffers;
function changeOfferQtyInput(offerId, delta) {
    const cartKey = `offer:${offerId}`;
    dealerQtyChange(cartKey, delta);
}
window.changeOfferQtyInput = changeOfferQtyInput;

function validateOfferQtyInput(offerId, minQty) {
    const cartKey = `offer:${offerId}`;
    const input = document.getElementById(`dqty-${cartKey}`) || document.getElementById(`offer-qty-${offerId}`);
    if (!input) return;
    dealerQtySet(cartKey, input.value);
}
window.validateOfferQtyInput = validateOfferQtyInput;

function addOfferToCart(offerId) {
    if (!dealerMerchant) {
        alert("Please log in with your dealer account to claim special offers.");
        openDealerLoginModal();
        return;
    }
    if (dealerMerchant.allowOffers !== true) {
        alert("Special bulk offers are currently not enabled for your account. Please contact admin.");
        return;
    }

    const o = (state.offers || []).find(x => x.id === offerId);
    if (!o) return;

    const cartKey = `offer:${o.id}`;
    const input = document.getElementById(`dqty-${cartKey}`) || document.getElementById(`offer-qty-${offerId}`);
    const qty = input ? (parseInt(input.value, 10) || o.minQty || 1) : (o.minQty || 1);

    if (qty < (o.minQty || 1)) {
        alert(`⚠️ Minimum Order Quantity for this offer is ${o.minQty} pcs.`);
        return;
    }

    const currentInCart = dealerCart[cartKey] || 0;
    dealerCart[cartKey] = currentInCart + qty;

    localStorage.setItem("bms_dealer_cart", JSON.stringify(dealerCart));
    renderDealerCart();
    renderDealerOffers();

    alert(`🎉 ${qty} pcs of "${o.model}" added to cart at Special Offer rate of ₹${o.offerPrice.toLocaleString('en-IN')}/pc!`);
}
window.addOfferToCart = addOfferToCart;


function openDealerCartModal() {
    if (typeof renderDealerCart === 'function') {
        renderDealerCart();
    }
    openModal('cart-modal');
}
window.openDealerCartModal = openDealerCartModal;

function updateFloatingDealerCartBtn(totalQty, grandTotal) {
    const floatBtn = document.getElementById('dealer-float-cart-btn');
    if (!floatBtn) return;
    if (!totalQty || totalQty <= 0) {
        floatBtn.style.display = 'none';
        return;
    }
    const labelEl = document.getElementById('dealer-float-cart-label');
    const totalEl = document.getElementById('dealer-float-cart-total');
    if (labelEl) labelEl.textContent = `View Cart (${totalQty})`;
    if (totalEl) totalEl.textContent = `₹${Math.round(grandTotal || 0).toLocaleString('en-IN')}`;
    floatBtn.style.display = 'inline-flex';
}
window.updateFloatingDealerCartBtn = updateFloatingDealerCartBtn;

function updateBackToTopVisibility() {
    const topBtn = document.getElementById('dealer-back-to-top-btn');
    if (!topBtn) return;
    const y = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
    topBtn.style.display = (y > 250) ? 'inline-flex' : 'none';
}
window.updateBackToTopVisibility = updateBackToTopVisibility;

function scrollDealerToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}
window.scrollDealerToTop = scrollDealerToTop;

if (typeof window !== 'undefined') {
    window.addEventListener('scroll', updateBackToTopVisibility, { passive: true });
}

function exploreProductsFromCart() {
    closeModal('cart-modal');
    if (typeof switchDealerView === 'function') {
        switchDealerView('products');
    }
    setTimeout(() => {
        const prodSec = document.getElementById('view-products') || document.querySelector('.dealer-product-grid');
        if (prodSec) {
            prodSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, 80);
}
window.exploreProductsFromCart = exploreProductsFromCart;

// Listen to realtime cloud sync events from Firebase
window.addEventListener('bms_remote_sync', function() {
    console.log("Dealer Portal: Firebase bms_remote_sync received, refreshing views...");
    try {
        if (typeof syncDealerMerchantFromSession === 'function') syncDealerMerchantFromSession();
        if (typeof updateTopBarAuth === 'function') updateTopBarAuth();
        if (typeof normalizeCategoryName === 'function') {
            activeCategoryFilter = normalizeCategoryName(activeCategoryFilter);
        }
        if (typeof renderCategoryPills === 'function') renderCategoryPills();
        if (typeof renderSubCategoryPills === 'function') renderSubCategoryPills();
        if (typeof renderHeroSlider === 'function') renderHeroSlider();
        if (typeof renderHomeCategoryCards === 'function') renderHomeCategoryCards();
        if (typeof renderDealerGradePills === 'function') renderDealerGradePills();
        if (typeof renderDealerCatalog === 'function') renderDealerCatalog();
        if (typeof renderDealerOffers === 'function') renderDealerOffers();
        if (typeof renderDealerCart === 'function') renderDealerCart();
        if (typeof renderDealerOrdersList === 'function') renderDealerOrdersList();
    } catch(err) {
        console.warn("Dealer remote sync UI update error:", err);
    }
});

// ==========================================================================
// LUXURY PRODUCT TECHNICAL SPECIFICATIONS & CAD BLUEPRINT MODAL CONTROLLER
// ==========================================================================
let currentSpecsProdId = null;
let currentSpecsViewMode = 'ceramic';

function openProductSpecsModal(prodId) {
    const p = (state.products || []).find(x => x.id === prodId);
    if (!p) return;
    currentSpecsProdId = prodId;
    currentSpecsViewMode = 'ceramic';

    const specs = typeof getProductSpecs === 'function' ? getProductSpecs(p) : (p.specs || {});
    
    // Header
    const titleEl = document.getElementById('specs-modal-title');
    const subTitleEl = document.getElementById('specs-modal-subtitle');
    if (titleEl) titleEl.textContent = p.model || 'Product Specifications';
    if (subTitleEl) subTitleEl.textContent = `${p.category || 'Rabbit World'}${p.subcategory ? ' • ' + p.subcategory : ''} • ${specs.ceramicVitrification || 'Architecture'}`;

    // Visual Showcase
    const imgList = (p.imagesBase64 && p.imagesBase64.length > 0) ? p.imagesBase64 : (p.imageBase64 ? [p.imageBase64] : []);
    const imgEl = document.getElementById('specs-ceramic-img');
    const noImgEl = document.getElementById('specs-no-img-view');
    const cadViewEl = document.getElementById('specs-cad-view');
    
    // Always reset image src and state immediately to prevent stale image bleeding
    if (imgEl) {
        if (imgList.length > 0 && imgList[0]) {
            imgEl.src = imgList[0];
            imgEl.style.display = 'block';
            if (noImgEl) noImgEl.style.display = 'none';
        } else {
            imgEl.src = '';
            imgEl.removeAttribute('src');
            imgEl.style.display = 'none';
            if (noImgEl) noImgEl.style.display = 'flex';
        }
    }

    const hasCadBlueprint = !!(specs.cadBlueprintUrl && String(specs.cadBlueprintUrl).trim() !== '');
    const btnCadToggle = document.getElementById('btn-view-cad');
    if (btnCadToggle) {
        btnCadToggle.style.display = hasCadBlueprint ? '' : 'none';
    }
    if (cadViewEl) {
        if (hasCadBlueprint) {
            cadViewEl.innerHTML = `<img src="${specs.cadBlueprintUrl}" alt="CAD Blueprint" style="width:100%; height:100%; max-width:100%; max-height:100%; object-fit:contain; border-radius:6px;">`;
        } else {
            cadViewEl.innerHTML = '';
        }
    }

    // Reset View to Ceramic
    switchSpecsView('ceramic');

    // Specifications Table Rows (Option 1 Template + Option 2 Auto-Hide Blanks + Option 3 Custom Specs)
    const tableEl = document.getElementById('specs-table-rows');
    if (tableEl) {
        const templateId = specs.template || (typeof detectSpecsTemplate === 'function' ? detectSpecsTemplate(p.category, p.subcategory || p.subCategory, p.model) : 'toilet');
        const tmpl = (window.SPECS_TEMPLATES && window.SPECS_TEMPLATES[templateId]) ? window.SPECS_TEMPLATES[templateId] : null;

        const rows = [];

        // 1. Template-defined fields (Auto-Hide blank or N/A fields)
        if (tmpl && Array.isArray(tmpl.fields)) {
            tmpl.fields.forEach(f => {
                const val = specs[f.key];
                if (val && typeof val === 'string' && val.trim() !== '' && val.trim().toLowerCase() !== 'n/a' && val.trim().toLowerCase() !== 'standard') {
                    rows.push({ label: f.label, value: val.trim() });
                }
            });
        }

        // Fallback if no template fields matched
        if (rows.length === 0) {
            const standardKeys = [
                { key: 'dimensionsMm', label: 'Dimensions (Millimeters)' },
                { key: 'dimensionsInches', label: 'Dimensions (Inches)' },
                { key: 'materialGrade', label: 'Material & Grade' },
                { key: 'bowlType', label: 'Bowl Configuration' },
                { key: 'thickness', label: 'Thickness / Gauge' },
                { key: 'soundDeadening', label: 'Sound Dampening' },
                { key: 'mountingType', label: 'Mounting / Vessel Type' },
                { key: 'overflowType', label: 'Overflow & Waste Specification' },
                { key: 'flushingSystem', label: 'Flushing System' },
                { key: 'installation', label: 'Installation / Mounting' },
                { key: 'seatCover', label: 'Seat Cover Specification' },
                { key: 'ceramicVitrification', label: 'Ceramic Vitrification' },
                { key: 'bodyMaterial', label: 'Body Material' },
                { key: 'cartridge', label: 'Cartridge Specification' },
                { key: 'flowType', label: 'Flow & Aerator Type' },
                { key: 'colorFinish', label: 'Color & Finish' },
                { key: 'warranty', label: 'Warranty Coverage' }
            ];
            standardKeys.forEach(item => {
                const val = specs[item.key];
                if (val && typeof val === 'string' && val.trim() !== '' && val.trim().toLowerCase() !== 'n/a' && val.trim().toLowerCase() !== 'standard') {
                    rows.push({ label: item.label, value: val.trim() });
                }
            });
        }

        // 2. Custom Specifications (Option 3)
        const modalVars = (typeof getProductVariantsList === 'function') ? getProductVariantsList(p) : [];
        if (modalVars.length > 0) {
            rows.unshift({
                label: p.variantLabel || 'Available Options',
                value: modalVars.map(v => v.name).join(' • ')
            });
        }
        if (Array.isArray(specs.customSpecs)) {
            specs.customSpecs.forEach(cs => {
                if (cs && cs.label && cs.value && String(cs.value).trim() !== '') {
                    rows.push({ label: String(cs.label).trim(), value: String(cs.value).trim() });
                }
            });
        }

        // Render rows - Blank fields are completely hidden!
        let tableHtml = rows.map(r => `
            <tr style="border-bottom: 1px solid #f1f5f9;">
                <td style="padding: 0.55rem 0.9rem; color: #64748b; font-weight: 600; font-size: 0.81rem; width: 44%;">${r.label}</td>
                <td style="padding: 0.55rem 0.9rem; color: #0e254f; font-weight: 700; font-size: 0.82rem; text-align: right;">${r.value}</td>
            </tr>
        `).join('');

        if (specs.mrp) {
            tableHtml += `
                <tr style="border-bottom: none; background: #f0fdf4; border-top: 1.5px solid #bbf7d0;">
                    <td style="padding: 0.65rem 0.9rem; color: #0e254f; font-weight: 800; font-size: 0.86rem;">Maximum Retail Price (MRP)</td>
                    <td style="padding: 0.65rem 0.9rem; color: #10b981; font-weight: 900; font-size: 1.22rem; text-align: right;">₹${Number(specs.mrp).toLocaleString('en-IN')}</td>
                </tr>
            `;
        }

        tableEl.innerHTML = tableHtml || `<tr><td colspan="2" style="padding:0.75rem; text-align:center; color:#64748b; font-size:0.8rem;">Standard Rabbit Engineered Quality</td></tr>`;
    }

    // Features Badges
    const featEl = document.getElementById('specs-features-grid');
    if (featEl) {
        const feats = Array.isArray(specs.keyFeatures) ? specs.keyFeatures : [];
        featEl.innerHTML = feats.map(f => `
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 0.48rem 0.75rem; font-size: 0.75rem; color: #0e254f; display: flex; align-items: center; gap: 8px; font-weight: 600;">
                <span style="color: #10b981; font-weight: 900; font-size: 0.88rem;">✓</span>
                <span style="font-weight: 600; color: #0e254f;">${f}</span>
            </div>
        `).join('');
    }

    // Pricing & Cart
    const isDual = (p.packagingType === 'dual' || (p.boxQty && p.boxQty > 1));
    const activeUnit = isDual ? ((window.dealerCardUnits && window.dealerCardUnits[p.id]) || 'box') : 'pcs';
    const pricing = dealerMerchant 
        ? getMerchantPricing(dealerMerchant, p, activeUnit) 
        : { 
            price: (isDual && activeUnit === 'box') ? (p.boxPrice !== undefined ? p.boxPrice : p.price) : (p.price !== undefined ? p.price : (p.basePrice || 0)), 
            billRate: (isDual && activeUnit === 'box') ? (p.boxBillRate !== undefined ? p.boxBillRate : p.billRate) : (p.billRate || 0) 
        };

    const priceEl = document.getElementById('specs-dealer-price');
    if (priceEl) {
        priceEl.innerHTML = `₹${pricing.price.toLocaleString('en-IN')}${activeUnit === 'box' ? '<span style="font-size:0.75rem; font-weight:bold; color:#059669;">/pc</span>' : ''}`;
    }

    const qtyInput = document.getElementById('specs-order-qty');
    if (qtyInput) {
        const cartKey = isDual ? `${p.id}:${activeUnit}` : p.id;
        const inCartQty = dealerCart[cartKey] || 0;
        qtyInput.value = inCartQty > 0 ? inCartQty : 1;
    }

    openModal('product-specs-modal');
}
window.openProductSpecsModal = openProductSpecsModal;

function closeProductSpecsModal() {
    closeModal('product-specs-modal');
    currentSpecsProdId = null;
    const imgEl = document.getElementById('specs-ceramic-img');
    const noImgEl = document.getElementById('specs-no-img-view');
    if (imgEl) {
        imgEl.src = '';
        imgEl.removeAttribute('src');
        imgEl.style.display = 'none';
    }
    if (noImgEl) {
        noImgEl.style.display = 'none';
    }
}
window.closeProductSpecsModal = closeProductSpecsModal;

function switchSpecsView(mode) {
    currentSpecsViewMode = mode;
    const imgEl = document.getElementById('specs-ceramic-img');
    const noImgEl = document.getElementById('specs-no-img-view');
    const cadViewEl = document.getElementById('specs-cad-view');
    const btnCeramic = document.getElementById('btn-view-ceramic');
    const btnCad = document.getElementById('btn-view-cad');

    const p = (state.products || []).find(x => x.id === currentSpecsProdId);
    const hasImage = p && ((p.imagesBase64 && p.imagesBase64.length > 0 && p.imagesBase64[0]) || p.imageBase64);
    const hasCadBlueprint = p && p.specs && p.specs.cadBlueprintUrl && String(p.specs.cadBlueprintUrl).trim() !== '';

    if (mode === 'cad' && hasCadBlueprint) {
        if (imgEl) imgEl.style.display = 'none';
        if (noImgEl) noImgEl.style.display = 'none';
        if (cadViewEl) cadViewEl.style.display = 'flex';
        if (btnCeramic) {
            btnCeramic.style.background = '#ffffff';
            btnCeramic.style.color = '#0e254f';
            btnCeramic.style.borderColor = '#cbd5e1';
            btnCeramic.style.boxShadow = 'none';
        }
        if (btnCad) {
            btnCad.style.background = '#0e254f';
            btnCad.style.color = '#ffffff';
            btnCad.style.borderColor = '#0e254f';
            btnCad.style.boxShadow = '0 4px 12px rgba(14, 37, 79, 0.25)';
        }
    } else {
        if (cadViewEl) cadViewEl.style.display = 'none';
        if (hasImage) {
            if (imgEl) imgEl.style.display = 'block';
            if (noImgEl) noImgEl.style.display = 'none';
        } else {
            if (imgEl) {
                imgEl.src = '';
                imgEl.removeAttribute('src');
                imgEl.style.display = 'none';
            }
            if (noImgEl) noImgEl.style.display = 'flex';
        }
        if (btnCeramic) {
            btnCeramic.style.background = '#0e254f';
            btnCeramic.style.color = '#ffffff';
            btnCeramic.style.borderColor = '#0e254f';
            btnCeramic.style.boxShadow = '0 4px 12px rgba(14, 37, 79, 0.25)';
        }
        if (btnCad) {
            btnCad.style.background = '#ffffff';
            btnCad.style.color = '#0e254f';
            btnCad.style.borderColor = '#cbd5e1';
            btnCad.style.boxShadow = 'none';
        }
    }
}
window.switchSpecsView = switchSpecsView;

function specsQtyAdjust(delta) {
    const qtyInput = document.getElementById('specs-order-qty');
    if (!qtyInput) return;
    let val = parseInt(qtyInput.value, 10) || 1;
    val += delta;
    if (val < 1) val = 1;
    qtyInput.value = val;
}
window.specsQtyAdjust = specsQtyAdjust;

function validateSpecsQty(input) {
    let val = parseInt(input.value, 10);
    if (isNaN(val) || val < 1) input.value = 1;
}
window.validateSpecsQty = validateSpecsQty;

function addSpecsToCart() {
    if (!currentSpecsProdId) return;
    const p = (state.products || []).find(x => x.id === currentSpecsProdId);
    if (!p) return;
    const isDual = (p.packagingType === 'dual' || (p.boxQty && p.boxQty > 1));
    const activeUnit = isDual ? ((window.dealerCardUnits && window.dealerCardUnits[p.id]) || 'box') : 'pcs';
    const activeCartKey = isDual ? `${p.id}:${activeUnit}` : p.id;
    
    const qtyInput = document.getElementById('specs-order-qty');
    const qty = parseInt(qtyInput ? qtyInput.value : 1, 10) || 1;
    
    dealerQtySet(activeCartKey, qty);
    
    const addBtn = document.getElementById('specs-add-cart-btn');
    if (addBtn) {
        const origText = addBtn.innerHTML;
        addBtn.innerHTML = `<i class="fa-solid fa-check"></i> Added! (${qty} ${activeUnit})`;
        addBtn.style.background = '#059669';
        addBtn.style.color = '#ffffff';
        setTimeout(() => {
            if (addBtn) {
                addBtn.innerHTML = `<i class="fa-solid fa-cart-plus" style="color: #ffffff;"></i> Add to Order`;
                addBtn.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
                addBtn.style.color = '#ffffff';
            }
        }, 1200);
    }
}
window.addSpecsToCart = addSpecsToCart;



// ==========================================================================
// LUXURY CUSTOMER CATALOG & QUOTE GENERATOR CONTROLLER (v4.2.0)
// ==========================================================================

let _dealerSavedCustomRates = {};

function openShareCatalogModal() {
    // 1. Populate Grades
    const gradesContainer = document.getElementById('share-modal-grades-list');
    if (gradesContainer) {
        const allowedGrades = (typeof getMerchantAllowedGrades === 'function') 
            ? getMerchantAllowedGrades(dealerMerchant) 
            : ['Premium'];
        gradesContainer.innerHTML = allowedGrades.map(g => `
            <label style="display:inline-flex; align-items:center; gap:0.4rem; padding:0.35rem 0.75rem; border-radius:6px; border:1px solid #cbd5e1; background:#ffffff; font-size:0.8rem; font-weight:700; cursor:pointer; color:#0e254f;">
                <input type="checkbox" class="share-grade-checkbox" value="${g}" checked onchange="onShareFilterChange()" style="width:15px; height:15px; accent-color:#0e254f;"> ${g}
            </label>
        `).join('');
    }

    // 2. Populate Categories
    const catsContainer = document.getElementById('share-modal-cats-list');
    if (catsContainer) {
        const prods = (typeof state !== 'undefined' && state.products) ? state.products : [];
        const allCats = Array.from(new Set(prods.map(p => p.category).filter(Boolean)));
        const visibleCats = allCats.filter(c => typeof isCategoryVisibleToMerchant === 'function' ? isCategoryVisibleToMerchant(c, dealerMerchant) : true);
        
        catsContainer.innerHTML = visibleCats.map(c => `
            <label style="display:flex; align-items:center; gap:0.55rem; font-size:0.84rem; font-weight:700; color:#1e293b; cursor:pointer; padding:0.25rem 0;">
                <input type="checkbox" class="share-cat-checkbox" value="${c}" checked onchange="onShareFilterChange()" style="width:16px; height:16px; accent-color:#0e254f;"> 
                <span>${c}</span>
            </label>
        `).join('');
    }

    // 3. Pre-fill firm & phone
    const firmInput = document.getElementById('share-firm-name');
    const phoneInput = document.getElementById('share-dealer-phone');
    if (firmInput) {
        firmInput.value = dealerMerchant ? (dealerMerchant.name || dealerMerchant.firmName || '') : '';
    }
    if (phoneInput) {
        phoneInput.value = dealerMerchant ? (dealerMerchant.phone || '') : '';
    }

    onSharePriceModeChange();
    openModal('share-catalog-modal');
}
window.openShareCatalogModal = openShareCatalogModal;

function onShareFilterChange() {
    const checkedRadio = document.querySelector('input[name="sharePriceMode"]:checked');
    if (checkedRadio && checkedRadio.value === 'custom') {
        renderCustomRateInputs();
    }
}
window.onShareFilterChange = onShareFilterChange;

function toggleAllShareCats(checkState) {
    document.querySelectorAll('.share-cat-checkbox').forEach(cb => cb.checked = checkState);
    onShareFilterChange();
}
window.toggleAllShareCats = toggleAllShareCats;

function onSharePriceModeChange() {
    const checkedRadio = document.querySelector('input[name="sharePriceMode"]:checked');
    const mode = checkedRadio ? checkedRadio.value : 'mrp';
    const discRow = document.getElementById('share-discount-input-row');
    const discHint = document.getElementById('share-discount-hint');
    const customBox = document.getElementById('share-custom-rates-box');

    if (mode === 'discount') {
        if (discRow) discRow.style.display = 'flex';
        if (discHint) discHint.style.display = 'block';
        if (customBox) customBox.style.display = 'none';
        updateSharePriceHint();
    } else if (mode === 'custom') {
        if (discRow) discRow.style.display = 'none';
        if (discHint) discHint.style.display = 'none';
        if (customBox) {
            customBox.style.display = 'flex';
            renderCustomRateInputs();
        }
    } else {
        if (discRow) discRow.style.display = 'none';
        if (discHint) discHint.style.display = 'none';
        if (customBox) customBox.style.display = 'none';
    }
}
window.onSharePriceModeChange = onSharePriceModeChange;

function updateSharePriceHint() {
    const input = document.getElementById('share-discount-pct');
    const hint = document.getElementById('share-discount-hint');
    if (!input || !hint) return;
    const pct = parseFloat(input.value) || 0;
    const sample = Math.round(10000 * (1 - pct / 100));
    hint.innerText = `Example: ₹10,000 MRP product will be shown to customer at ₹${sample.toLocaleString('en-IN')} (${pct}% OFF).`;
}
window.updateSharePriceHint = updateSharePriceHint;

function renderCustomRateInputs() {
    const listEl = document.getElementById('share-custom-rates-list');
    if (!listEl) return;

    const grades = Array.from(document.querySelectorAll('.share-grade-checkbox:checked')).map(cb => cb.value.toUpperCase());
    const cats = Array.from(document.querySelectorAll('.share-cat-checkbox:checked')).map(cb => cb.value.toLowerCase());

    const prods = (typeof state !== 'undefined' && state.products) ? state.products : [];
    const filtered = prods.filter(p => {
        if (!p || p.isHidden === true) return false;
        const pGrade = (p.grade || 'PREMIUM').toUpperCase();
        const pCat = (p.category || '').toLowerCase();
        if (grades.length > 0 && !grades.includes(pGrade)) return false;
        if (cats.length > 0 && !cats.includes(pCat)) return false;
        return true;
    });

    if (filtered.length === 0) {
        listEl.innerHTML = `<div style="text-align:center; padding:1rem; font-size:0.8rem; color:#64748b;">No products match current filters.</div>`;
        return;
    }

    listEl.innerHTML = filtered.map(p => {
        const mrp = parseFloat(p.mrp || p.price || p.basePrice || 0);
        const existingVal = _dealerSavedCustomRates[p.id] !== undefined ? _dealerSavedCustomRates[p.id] : Math.round(mrp * 0.6); // default 40% off
        const img = p.imageUrl || (p.imagesBase64 && p.imagesBase64[0]) || p.imageBase64 || 'bms-logo.png';

        return `
            <div style="display:flex; align-items:center; justify-content:space-between; gap:0.5rem; background:#ffffff; padding:0.4rem 0.6rem; border-radius:6px; border:1px solid #e2e8f0;">
                <div style="display:flex; align-items:center; gap:0.5rem; min-width:0; flex-grow:1;">
                    <img src="${img}" style="width:32px; height:32px; object-fit:contain; border-radius:4px; border:1px solid #f1f5f9; background:#fff;" onerror="this.src='bms-logo.png'">
                    <div style="min-width:0; overflow:hidden;">
                        <div style="font-size:0.8rem; font-weight:800; color:#0e254f; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${p.model}</div>
                        <div style="font-size:0.68rem; color:#64748b; font-weight:600;">MRP: ₹${mrp.toLocaleString('en-IN')}</div>
                    </div>
                </div>
                <div style="display:flex; align-items:center; gap:0.3rem; flex-shrink:0;">
                    <span style="font-size:0.8rem; font-weight:800; color:#0e254f;">₹</span>
                    <input type="number" class="share-custom-rate-input" data-prod-id="${p.id}" data-mrp="${mrp}" value="${existingVal}" oninput="_dealerSavedCustomRates['${p.id}']=this.value" style="width:85px; padding:0.3rem 0.5rem; border-radius:5px; border:1.5px solid #2563eb; font-size:0.84rem; font-weight:800; color:#0e254f; text-align:right;">
                </div>
            </div>
        `;
    }).join('');
}
window.renderCustomRateInputs = renderCustomRateInputs;

function applyQuickFillDiscount() {
    const discInput = document.getElementById('quick-fill-disc');
    const disc = parseFloat(discInput ? discInput.value : 40) || 0;
    
    document.querySelectorAll('.share-custom-rate-input').forEach(input => {
        const mrp = parseFloat(input.dataset.mrp) || 0;
        const prodId = input.dataset.prodId;
        const newRate = Math.round(mrp * (1 - (disc / 100)));
        input.value = newRate;
        if (prodId) {
            _dealerSavedCustomRates[prodId] = newRate;
        }
    });
}
window.applyQuickFillDiscount = applyQuickFillDiscount;

function computeShortCatalogCode(cfg) {
    const canonical = JSON.stringify({
        ref: cfg.ref || '',
        firm: cfg.firm || '',
        phone: cfg.phone || '',
        mode: cfg.mode || 'mrp',
        disc: cfg.disc || 0,
        hidePrice: !!cfg.hidePrice,
        rates: cfg.rates || {},
        grades: cfg.grades || [],
        cats: cfg.cats || []
    });
    let h1 = 5381;
    let h2 = 52711;
    for (let i = 0; i < canonical.length; i++) {
        const ch = canonical.charCodeAt(i);
        h1 = ((h1 << 5) + h1) ^ ch;
        h2 = ((h2 << 5) + h2) ^ (ch * (i + 1));
    }
    const p1 = (h1 >>> 0).toString(36).padStart(5, '0').slice(0, 5);
    const p2 = (h2 >>> 0).toString(36).padStart(3, '0').slice(0, 3);
    return 'c-' + p1 + p2;
}

async function saveShortCatalogConfigToCloud(shortId, cfg) {
    try {
        localStorage.setItem('bms_short_catalog_' + shortId, JSON.stringify(cfg));
    } catch (e) {}

    const dbObj = window.firebaseDB;
    if (dbObj) {
        try {
            await Promise.race([
                dbObj.ref('bms_catalog_links/' + shortId).set(cfg),
                new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 3500))
            ]);
            return true;
        } catch (e) {}
    }

    const fbCfg = (typeof getEffectiveFirebaseConfig === 'function')
        ? getEffectiveFirebaseConfig()
        : (window.DEFAULT_FIREBASE_CONFIG || { databaseURL: "https://rabbitbathware-d9d1b-default-rtdb.asia-southeast1.firebasedatabase.app" });
    const dbUrl = (fbCfg && fbCfg.databaseURL ? fbCfg.databaseURL : "https://rabbitbathware-d9d1b-default-rtdb.asia-southeast1.firebasedatabase.app").replace(/\/+$/, '');
    try {
        const resp = await Promise.race([
            fetch(`${dbUrl}/bms_catalog_links/${encodeURIComponent(shortId)}.json`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(cfg)
            }),
            new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 3500))
        ]);
        return !!(resp && resp.ok);
    } catch (e) {
        return false;
    }
}

async function executeShareAction(action) {
    const grades = Array.from(document.querySelectorAll('.share-grade-checkbox:checked')).map(cb => cb.value);
    if (grades.length === 0) {
        alert("Please select at least one Quality Grade.");
        return;
    }

    const cats = Array.from(document.querySelectorAll('.share-cat-checkbox:checked')).map(cb => cb.value);
    if (cats.length === 0) {
        alert("Please select at least one Category.");
        return;
    }

    const checkedRadio = document.querySelector('input[name="sharePriceMode"]:checked');
    const mode = checkedRadio ? checkedRadio.value : 'mrp';
    const discPct = document.getElementById('share-discount-pct') ? document.getElementById('share-discount-pct').value : '40';
    const firm = (document.getElementById('share-firm-name')?.value || '').trim();
    const phone = (document.getElementById('share-dealer-phone')?.value || '').trim();

    let curPath = window.location.href.split('?')[0];
    let catalogUrl = curPath.substring(0, curPath.lastIndexOf('/') + 1) + 'catalog.html';

    // Collect custom rates when mode === 'custom'
    const ratesMap = {};
    if (mode === 'custom') {
        document.querySelectorAll('.share-custom-rate-input').forEach(inp => {
            const pid = inp.dataset.prodId;
            const val = parseFloat(inp.value);
            if (pid && !isNaN(val) && val >= 0) {
                ratesMap[pid] = val;
            }
        });
    }

    const shareConfig = {
        ref: dealerMerchant ? (dealerMerchant.id || dealerMerchant.phone || '') : '',
        firm: firm,
        phone: phone,
        mode: mode,
        disc: mode === 'discount' ? (parseInt(discPct, 10) || 0) : 0,
        hidePrice: (mode === 'hide'),
        rates: ratesMap,
        grades: grades,
        cats: cats,
        updatedAt: Date.now()
    };

    // Legacy long query URL as offline/network fallback
    const legacyParams = new URLSearchParams();
    if (shareConfig.ref) legacyParams.set('ref', shareConfig.ref);
    if (firm) legacyParams.set('firm', firm);
    if (phone) legacyParams.set('phone', phone);
    if (mode === 'discount') legacyParams.set('disc', String(shareConfig.disc));
    else if (mode === 'custom') legacyParams.set('rates', JSON.stringify(ratesMap));
    else if (mode === 'hide') legacyParams.set('hidePrice', '1');
    legacyParams.set('grades', grades.join(','));
    legacyParams.set('cats', cats.join(','));

    // Pre-open blank window synchronously on user gesture for PDF / Preview / WhatsApp so popup blockers never block
    let preOpenedWin = null;
    if (action === 'pdf' || action === 'preview' || action === 'whatsapp') {
        preOpenedWin = window.open('', '_blank');
    }

    const shortId = computeShortCatalogCode(shareConfig);
    const savedShort = await saveShortCatalogConfigToCloud(shortId, shareConfig);

    let finalUrl = '';
    if (savedShort) {
        const shortParams = new URLSearchParams();
        shortParams.set('c', shortId);
        if (action === 'pdf') shortParams.set('mode', 'print');
        finalUrl = catalogUrl + '?' + shortParams.toString();
    } else {
        if (action === 'pdf') legacyParams.set('mode', 'print');
        finalUrl = catalogUrl + '?' + legacyParams.toString();
    }

    if (action === 'copy') {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(finalUrl).then(() => {
                alert('✅ Short Catalog Link Copied!\n\n' + finalUrl + '\n\nહવે તમે આ નાની લિંક સીધી WhatsApp પર પેસ્ટ કરીને મોકલી શકો છો.');
            }).catch(() => {
                prompt('Copy this Short Catalog Link:', finalUrl);
            });
        } else {
            prompt('Copy this Short Catalog Link:', finalUrl);
        }
    } else if (action === 'whatsapp') {
        const text = encodeURIComponent(`*Rabbit World Luxury Product Catalog & Price List*\nPresented by: ${firm || 'Authorized Dealer'}\n\nPlease click the link below to view products, specifications and select items for order:\n${finalUrl}`);
        const waUrl = `https://wa.me/?text=${text}`;
        if (preOpenedWin) preOpenedWin.location.href = waUrl;
        else window.open(waUrl, '_blank');
    } else if (action === 'pdf') {
        let modeLabel = 'Original MRP';
        if (mode === 'discount') modeLabel = 'Trade Discount on MRP';
        else if (mode === 'custom') modeLabel = 'Custom Product-wise Rates';
        else if (mode === 'hide') modeLabel = 'No Prices (Photos Only)';
        if (typeof recordDealerActivity === 'function') {
            recordDealerActivity(dealerMerchant ? dealerMerchant.id : 'guest', 'pdf', {
                title: 'Catalog PDF Downloaded',
                description: 'Client Catalog PDF generated in ' + modeLabel,
                priceMode: modeLabel,
                dealerName: firm
            });
        }
        if (preOpenedWin) preOpenedWin.location.href = finalUrl;
        else window.open(finalUrl, '_blank');
    } else if (action === 'preview') {
        if (preOpenedWin) preOpenedWin.location.href = finalUrl;
        else window.open(finalUrl, '_blank');
    }
}
window.executeShareAction = executeShareAction;
