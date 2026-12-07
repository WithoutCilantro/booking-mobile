/* Booking 移动端交互 | 姓名：贾皓尧 | 学号：24001011116 | 缩写：JHY | 2026-12-03 */
(() => {
  'use strict';

  const JHY_PROFILE = Object.freeze({
    name: '贾皓尧',
    initials: 'JHY',
    studentId: '24001011116',
    major: '高级网页设计 I'
  });

  const STORAGE = Object.freeze({
    search: 'jhy_booking_search',
    favorites: 'jhy_booking_favorites',
    orders: 'jhy_booking_orders',
    currentOrder: 'jhy_booking_current_order',
    tripOverrides: 'jhy_booking_trip_overrides',
    auth: 'jhy_booking_auth',
    preferences: 'jhy_booking_preferences'
  });

  const PAGE = document.body.dataset.page || '';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const icon = (name, classes = '') =>
    `<svg class="icon ${classes}" aria-hidden="true"><use href="images/icon-sprite.svg#${name}"></use></svg>`;

  function readStorage(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      showToast('浏览器存储不可用，本次修改仅在当前页面生效');
      return false;
    }
  }

  function escapeHTML(value) {
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  async function fetchJSON(path) {
    const response = await fetch(path, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`本地数据读取失败：${path}`);
    }
    return response.json();
  }

  function toISODate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function fromISODate(value) {
    const parts = String(value || '').split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function addDays(date, amount) {
    const copy = new Date(date);
    copy.setDate(copy.getDate() + amount);
    return copy;
  }

  function formatDate(value, withWeekday = true) {
    const date = typeof value === 'string' ? fromISODate(value) : value;
    if (!date) return '未选择';
    return new Intl.DateTimeFormat('zh-CN', {
      month: 'long',
      day: 'numeric',
      ...(withWeekday ? { weekday: 'short' } : {})
    }).format(date);
  }

  function formatShortDate(value) {
    const date = fromISODate(value);
    if (!date) return '未选择';
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  }

  function nightsBetween(checkin, checkout) {
    const start = fromISODate(checkin);
    const end = fromISODate(checkout);
    if (!start || !end) return 1;
    return Math.max(1, Math.round((end - start) / 86400000));
  }

  function defaultSearchState() {
    const today = new Date();
    return {
      destination: '上海',
      checkin: toISODate(addDays(today, 1)),
      checkout: toISODate(addDays(today, 3)),
      adults: 2,
      children: 0,
      rooms: 1
    };
  }

  function getSearchState() {
    const defaults = defaultSearchState();
    const saved = readStorage(STORAGE.search, {});
    const query = new URLSearchParams(location.search);
    return {
      destination: query.get('destination') || saved.destination || defaults.destination,
      checkin: query.get('checkin') || saved.checkin || defaults.checkin,
      checkout: query.get('checkout') || saved.checkout || defaults.checkout,
      adults: Number(query.get('adults') || saved.adults || defaults.adults),
      children: Number(query.get('children') ?? saved.children ?? defaults.children),
      rooms: Number(query.get('rooms') || saved.rooms || defaults.rooms)
    };
  }

  function saveSearchState(state) {
    writeStorage(STORAGE.search, state);
  }

  function guestSummary(state) {
    const children = Number(state.children || 0);
    const adultText = `${state.adults || 2} 位成人`;
    const childText = children > 0 ? ` · ${children} 名儿童` : '';
    return `${adultText}${childText} · ${state.rooms || 1} 间客房`;
  }

  function getFavorites() {
    const ids = readStorage(STORAGE.favorites, []);
    return Array.isArray(ids) ? ids : [];
  }

  function isFavorite(id) {
    return getFavorites().includes(id);
  }

  function toggleFavorite(id) {
    const favorites = getFavorites();
    const index = favorites.indexOf(id);
    if (index >= 0) favorites.splice(index, 1);
    else favorites.push(id);
    writeStorage(STORAGE.favorites, favorites);
    updateFavoriteButtons();
    return index < 0;
  }

  function updateFavoriteButtons() {
    const favorites = getFavorites();
    $$('[data-favorite-id]').forEach((button) => {
      const active = favorites.includes(button.dataset.favoriteId);
      button.classList.toggle('is-saved', active);
      button.setAttribute('aria-pressed', String(active));
      button.setAttribute('aria-label', active ? '取消收藏酒店' : '收藏酒店');
    });
    const favoritesLink = $('a[href="search.html?favorites=1"] .tab-link__badge');
    if (favoritesLink) {
      favoritesLink.textContent = String(favorites.length);
      favoritesLink.hidden = favorites.length === 0;
    }
  }

  function showToast(message) {
    let toast = $('#toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast';
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.append(toast);
    }
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove('is-visible'), 2200);
  }

  function setFormMessage(element, message, success = false) {
    if (!element) return;
    element.textContent = message;
    element.classList.toggle('is-success', success);
    element.classList.add('is-visible');
  }

  function clearFormMessage(element) {
    if (!element) return;
    element.textContent = '';
    element.classList.remove('is-visible', 'is-success');
  }

  function setFieldError(id, invalid) {
    const input = document.getElementById(id);
    if (input) input.classList.toggle('is-invalid', invalid);
    const error = $(`[data-error-for="${id}"]`);
    if (error) error.classList.toggle('is-visible', invalid);
    return !invalid;
  }

  function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
  }

  function validatePhone(value) {
    return /^1\d{10}$/.test(value.replace(/\s/g, ''));
  }

  function initBackButtons() {
    $$('[data-back]').forEach((button) => {
      button.addEventListener('click', () => {
        if (history.length > 1) history.back();
        else location.href = 'index.html';
      });
    });
  }

  function initReveal() {
    const items = $$('.reveal');
    if (!items.length || !('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .12 });
    items.forEach((item) => observer.observe(item));
  }

  function initGlobalActions() {
    updateFavoriteButtons();
    initBackButtons();
    initReveal();

    document.addEventListener('click', (event) => {
      const favorite = event.target.closest('[data-favorite-id]');
      if (favorite) {
        event.preventDefault();
        event.stopPropagation();
        const saved = toggleFavorite(favorite.dataset.favoriteId);
        showToast(saved ? '已加入收藏' : '已取消收藏');
        return;
      }

      const favoriteTarget = event.target.closest('[data-favorite-button]');
      if (favoriteTarget?.dataset.favoriteId) {
        event.preventDefault();
        const saved = toggleFavorite(favoriteTarget.dataset.favoriteId);
        showToast(saved ? '已加入收藏' : '已取消收藏');
        return;
      }

      const toastButton = event.target.closest('[data-toast]');
      if (toastButton) showToast(toastButton.dataset.toast);
    });

    const auth = readStorage(STORAGE.auth, null);
    if (auth?.name) {
      $$('.avatar-button').forEach((avatar) => avatar.setAttribute('aria-label', `${auth.name}的个人中心`));
    }
  }

  function initCanvasRoute() {
    const canvas = $('#routeCanvas');
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let ratio = 1;
    let points = [];
    let frame = 0;

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.max(1, Math.floor(width * ratio));
      canvas.height = Math.max(1, Math.floor(height * ratio));
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      points = Array.from({ length: Math.max(12, Math.floor(width / 24)) }, (_, index) => ({
        x: (index * 67) % width,
        y: 48 + ((index * 41) % Math.max(1, height - 80)),
        phase: index * .62,
        size: index % 3 === 0 ? 2.2 : 1.3
      }));
    };

    const draw = (time = 0) => {
      context.clearRect(0, 0, width, height);
      context.strokeStyle = 'rgba(255,255,255,.16)';
      context.lineWidth = 1;
      context.setLineDash([5, 7]);
      context.beginPath();
      context.moveTo(-10, height * .56);
      context.bezierCurveTo(width * .26, height * .25, width * .56, height * .83, width + 20, height * .37);
      context.stroke();
      context.setLineDash([]);

      points.forEach((point) => {
        const wave = reduceMotion ? 0 : Math.sin(time / 1300 + point.phase) * 2.5;
        context.beginPath();
        context.fillStyle = point.size > 2 ? 'rgba(255,183,0,.85)' : 'rgba(255,255,255,.42)';
        context.arc(point.x, point.y + wave, point.size, 0, Math.PI * 2);
        context.fill();
      });
      if (!reduceMotion) frame = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener('resize', () => {
      cancelAnimationFrame(frame);
      resize();
      draw();
    }, { passive: true });
  }

  function initDateInputs() {
    const checkin = $('#homeCheckin');
    const checkout = $('#homeCheckout');
    if (!checkin || !checkout) return;
    const state = getSearchState();
    const today = toISODate(new Date());
    checkin.min = today;
    checkin.value = state.checkin;
    checkout.min = toISODate(addDays(fromISODate(state.checkin) || new Date(), 1));
    checkout.value = state.checkout;

    checkin.addEventListener('change', () => {
      if (!checkin.value) return;
      const next = toISODate(addDays(fromISODate(checkin.value), 1));
      checkout.min = next;
      if (!checkout.value || checkout.value <= checkin.value) checkout.value = next;
    });
  }

  function initGuestCounter() {
    const button = $('#guestToggle');
    const popover = $('#guestPopover');
    if (!button || !popover) return;
    const state = getSearchState();
    const counts = {
      adults: state.adults,
      children: state.children,
      rooms: state.rooms
    };

    const render = () => {
      Object.entries(counts).forEach(([key, value]) => {
        const output = $(`[data-counter-value="${key}"]`);
        if (output) output.textContent = String(value);
      });
      $$('[data-counter]').forEach((counterButton) => {
        const key = counterButton.dataset.counter;
        const action = counterButton.dataset.action;
        counterButton.disabled =
          (key === 'adults' && action === 'minus' && counts.adults <= 1) ||
          (key === 'rooms' && action === 'minus' && counts.rooms <= 1) ||
          ((key === 'children' || key === 'rooms') && action === 'minus' && counts[key] <= 0);
      });
      $('[data-guest-summary]').textContent = guestSummary(counts);
    };

    button.addEventListener('click', () => {
      const open = !popover.classList.contains('is-open');
      popover.classList.toggle('is-open', open);
      button.setAttribute('aria-expanded', String(open));
    });

    popover.addEventListener('click', (event) => {
      const counterButton = event.target.closest('[data-counter]');
      if (!counterButton) return;
      const key = counterButton.dataset.counter;
      const delta = counterButton.dataset.action === 'plus' ? 1 : -1;
      const minimum = key === 'children' ? 0 : 1;
      counts[key] = Math.max(minimum, Math.min(9, counts[key] + delta));
      render();
    });

    render();
  }

  function initHomeSearch() {
    const form = $('[data-search-form]');
    if (!form || PAGE === 'search') return;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const destination = $('#homeDestination');
      const checkin = $('#homeCheckin');
      const checkout = $('#homeCheckout');
      if (!destination.value.trim()) {
        showToast('请输入目的地');
        destination.focus();
        return;
      }
      if (!checkin.value || !checkout.value || checkout.value <= checkin.value) {
        showToast('请选择正确的入住与退房日期');
        checkout.focus();
        return;
      }
      const adults = Number($('[data-counter-value="adults"]')?.textContent || 2);
      const children = Number($('[data-counter-value="children"]')?.textContent || 0);
      const rooms = Number($('[data-counter-value="rooms"]')?.textContent || 1);
      const state = {
        destination: destination.value.trim(),
        checkin: checkin.value,
        checkout: checkout.value,
        adults,
        children,
        rooms
      };
      saveSearchState(state);
      const query = new URLSearchParams({
        destination: state.destination,
        checkin: state.checkin,
        checkout: state.checkout,
        adults,
        children,
        rooms
      });
      location.href = `search.html?${query}`;
    });
  }

  function favoriteButton(hotelId, extraClass = '') {
    const saved = isFavorite(hotelId);
    return `<button class="favorite ${saved ? 'is-saved' : ''} ${extraClass}" type="button" data-favorite-id="${escapeHTML(hotelId)}" aria-label="${saved ? '取消收藏酒店' : '收藏酒店'}" aria-pressed="${saved}">
      ${icon('heart')}
    </button>`;
  }

  function stayCard(hotel) {
    return `<li class="stay-slide">
      <article class="stay-card">
        <div class="stay-media">
          <a href="hotel.html?id=${encodeURIComponent(hotel.id)}" aria-label="查看${escapeHTML(hotel.name)}">
            <img src="${escapeHTML(hotel.image)}" alt="${escapeHTML(hotel.name)}外观" loading="lazy">
          </a>
          ${favoriteButton(hotel.id)}
          <span class="badge media-badge">会员价</span>
        </div>
        <div class="stay-body">
          <div class="rating-row"><span class="score">${escapeHTML(hotel.rating)}</span><span>${escapeHTML(hotel.ratingLabel)}</span></div>
          <a href="hotel.html?id=${encodeURIComponent(hotel.id)}">
            <h3>${escapeHTML(hotel.name)}</h3>
          </a>
          <p class="stay-meta">${escapeHTML(hotel.district)} · ${escapeHTML(hotel.distance)}</p>
          <div class="stay-tags">${hotel.tags.slice(0, 2).map((tag) => `<span class="mini-tag">${escapeHTML(tag)}</span>`).join('')}</div>
          <div class="price-row">
            <div><small>每晚起</small><strong class="price">¥${Number(hotel.price).toLocaleString('zh-CN')}</strong><span class="old-price">¥${Number(hotel.originalPrice).toLocaleString('zh-CN')}</span></div>
            <a class="section-link" href="hotel.html?id=${encodeURIComponent(hotel.id)}">查看${icon('arrow')}</a>
          </div>
        </div>
      </article>
    </li>`;
  }

  function renderHome(hotels, destinations, reviews) {
    const stays = $('#homeStays');
    if (stays) {
      stays.innerHTML = hotels.filter((hotel) => hotel.featured).slice(0, 5).map(stayCard).join('');
    }

    const cities = $('#homeCities');
    if (cities) {
      cities.innerHTML = destinations.slice(0, 5).map((city) => `
        <a class="city-card" href="search.html?destination=${encodeURIComponent(city.name)}">
          <img src="${escapeHTML(city.image)}" alt="${escapeHTML(city.name)}目的地" loading="lazy">
          <div class="city-copy">
            <h3>${escapeHTML(city.name)}</h3>
            <p>${escapeHTML(city.count)} 家住宿 · ${escapeHTML(city.tag)}</p>
          </div>
        </a>
      `).join('');
    }

    const reviewList = $('#homeReviews');
    if (reviewList) {
      reviewList.innerHTML = reviews.slice(0, 4).map((review) => `
        <article class="review-card">
          <div class="rating-row"><span class="score">${escapeHTML(review.score)}</span><span>${escapeHTML(review.tripType)}</span></div>
          <blockquote>“${escapeHTML(review.content)}”</blockquote>
          <div class="review-author">
            <span class="review-author__avatar">${escapeHTML(review.initial)}</span>
            <span><strong>${escapeHTML(review.name)}</strong><small>${escapeHTML(review.location)} · ${escapeHTML(formatShortDate(review.date))}</small></span>
          </div>
        </article>
      `).join('');
    }
    updateFavoriteButtons();
  }

  function initInspiration() {
    const copy = {
      couple: '为你推荐外滩江景与西湖园林住宿。',
      family: '优先推荐亲子友好、含早餐和家庭房住宿。',
      business: '优先推荐近地铁、带行政酒廊和健身中心的住宿。'
    };
    $$('[data-inspiration]').forEach((button) => {
      button.addEventListener('click', () => {
        showToast(copy[button.dataset.inspiration] || '已为你更新推荐');
        $('#homeStays')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  async function initHomePage() {
    initCanvasRoute();
    initDateInputs();
    initGuestCounter();
    initHomeSearch();
    initInspiration();
    try {
      const [hotels, destinations, reviews] = await Promise.all([
        fetchJSON('data/hotels.json'),
        fetchJSON('data/destinations.json'),
        fetchJSON('data/reviews.json')
      ]);
      renderHome(hotels, destinations, reviews);
    } catch (error) {
      showToast(error.message);
    }
  }

  function propertyCard(hotel) {
    return `<article class="property-card">
      <div class="property-media">
        <a href="hotel.html?id=${encodeURIComponent(hotel.id)}" aria-label="查看${escapeHTML(hotel.name)}">
          <img src="${escapeHTML(hotel.image)}" alt="${escapeHTML(hotel.name)}外观" loading="lazy">
        </a>
        ${favoriteButton(hotel.id)}
      </div>
      <div class="property-body">
        <p class="property-type">${escapeHTML(hotel.type)} · ${'★'.repeat(hotel.stars)}</p>
        <div class="rating-row"><span class="score">${escapeHTML(hotel.rating)}</span><span>${escapeHTML(hotel.ratingLabel)}</span></div>
        <a href="hotel.html?id=${encodeURIComponent(hotel.id)}"><h2>${escapeHTML(hotel.name)}</h2></a>
        <p class="property-meta">${escapeHTML(hotel.district)} · ${escapeHTML(hotel.distance)}</p>
        <div class="property-tags">${hotel.tags.slice(0, 2).map((tag) => `<span class="mini-tag">${escapeHTML(tag)}</span>`).join('')}</div>
        <div class="property-bottom">
          <div><small class="text-muted">每晚起</small><strong class="price">¥${Number(hotel.price).toLocaleString('zh-CN')}</strong></div>
          <a class="button button--small button--secondary" href="hotel.html?id=${encodeURIComponent(hotel.id)}">查看</a>
        </div>
      </div>
    </article>`;
  }

  async function initSearchPage() {
    const form = $('.search-summary');
    const propertyList = $('#propertyList');
    const noResults = $('#noResults');
    if (!form || !propertyList) return;

    const query = new URLSearchParams(location.search);
    const state = getSearchState();
    const destinationInput = $('#searchDestination');
    destinationInput.value = state.destination;
    $('[data-search-dates]').textContent = `${formatShortDate(state.checkin)}–${formatShortDate(state.checkout)}`;
    $('[data-guest-summary]').textContent = guestSummary(state);

    let hotels = [];
    let filter = {
      quick: query.get('favorites') === '1' ? 'favorites' : 'all',
      maxPrice: 1000,
      types: new Set(),
      rating: 0,
      sort: 'recommended'
    };
    let applied = { ...filter, types: new Set() };

    if (filter.quick === 'favorites') {
      $$('[data-quick-filter]').forEach((chip) => chip.classList.toggle('is-active', chip.dataset.quickFilter === 'favorites'));
    }

    function applyFilterState(source) {
      applied = {
        quick: source.quick,
        maxPrice: Number(source.maxPrice),
        types: new Set(source.types),
        rating: Number(source.rating),
        sort: source.sort
      };
    }
    applyFilterState(filter);

    function matchesQuick(hotel, quick) {
      if (quick === 'favorites') return getFavorites().includes(hotel.id);
      if (quick === 'free') return hotel.tags.includes('免费取消');
      if (quick === 'breakfast') return hotel.tags.some((tag) => tag.includes('早餐')) || hotel.rooms.some((room) => room.breakfast.includes('含'));
      if (quick === 'family') return hotel.tags.some((tag) => tag.includes('亲子')) || hotel.amenities.includes('家庭房');
      return true;
    }

    function renderResults() {
      const destination = destinationInput.value.trim();
      let results = hotels.filter((hotel) => {
        const inDestination = hotel.city.includes(destination) || hotel.name.includes(destination) || hotel.district.includes(destination);
        return inDestination &&
          matchesQuick(hotel, applied.quick) &&
          hotel.price <= applied.maxPrice &&
          (!applied.types.size || applied.types.has(hotel.type)) &&
          hotel.rating >= applied.rating;
      });

      if (applied.sort === 'price-asc') results.sort((a, b) => a.price - b.price);
      else if (applied.sort === 'rating-desc') results.sort((a, b) => b.rating - a.rating);
      else results.sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating);

      const cityTitle = destination || '附近';
      $('#searchCityTitle').textContent = cityTitle;
      $('.results-head h1').textContent = `${cityTitle}住宿`;
      $('[data-result-count]').textContent = `找到 ${results.length} 家住宿 · ${formatShortDate(state.checkin)}–${formatShortDate(state.checkout)}`;
      propertyList.innerHTML = results.map(propertyCard).join('');
      noResults.classList.toggle('is-visible', results.length === 0);
      updateFavoriteButtons();
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!destinationInput.value.trim()) {
        showToast('请输入目的地');
        destinationInput.focus();
        return;
      }
      state.destination = destinationInput.value.trim();
      saveSearchState(state);
      renderResults();
    });

    $$('[data-quick-filter]').forEach((chip) => {
      chip.addEventListener('click', () => {
        $$('[data-quick-filter]').forEach((item) => {
          item.classList.toggle('is-active', item === chip);
          item.setAttribute('aria-pressed', String(item === chip));
        });
        applied.quick = chip.dataset.quickFilter;
        renderResults();
      });
    });

    $('#sortSelect').addEventListener('change', (event) => {
      applied.sort = event.target.value;
      renderResults();
    });

    const backdrop = $('#filterBackdrop');
    const priceRange = $('#priceRange');
    const openFilters = () => {
      backdrop.classList.add('is-open');
      document.body.classList.add('is-locked');
      $('#filterClose').focus();
    };
    const closeFilters = () => {
      backdrop.classList.remove('is-open');
      document.body.classList.remove('is-locked');
      $('#filterToggle').focus();
    };

    $('#filterToggle').addEventListener('click', openFilters);
    $('#filterClose').addEventListener('click', closeFilters);
    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) closeFilters();
    });
    priceRange.addEventListener('input', () => {
      $('#priceValue').textContent = `¥${Number(priceRange.value).toLocaleString('zh-CN')}`;
    });
    $('#applyFilters').addEventListener('click', () => {
      applied.maxPrice = Number(priceRange.value);
      applied.types = new Set($$('input[name="type"]:checked').map((input) => input.value));
      applied.rating = Number($('input[name="rating"]:checked')?.value || 0);
      closeFilters();
      renderResults();
    });
    $('#clearSheetFilters').addEventListener('click', () => {
      priceRange.value = 1000;
      $('#priceValue').textContent = '¥1,000';
      $$('input[name="type"]').forEach((input) => { input.checked = false; });
      $('input[name="rating"][value="0"]').checked = true;
    });
    $('#resetFilters').addEventListener('click', () => {
      applied = { quick: 'all', maxPrice: 1000, types: new Set(), rating: 0, sort: 'recommended' };
      $$('[data-quick-filter]').forEach((chip) => chip.classList.toggle('is-active', chip.dataset.quickFilter === 'all'));
      $('#sortSelect').value = 'recommended';
      renderResults();
    });
    $('#mapToggle').addEventListener('click', () => showToast('地图功能为课程演示入口，正式发布时可接入地图服务'));

    try {
      hotels = await fetchJSON('data/hotels.json');
      renderResults();
    } catch (error) {
      propertyList.innerHTML = '';
      showToast(error.message);
    }
  }

  function amenityIcon(name) {
    if (/Wi-Fi/i.test(name)) return 'wifi';
    if (/早餐|餐厅|茶室/.test(name)) return 'coffee';
    if (/停车/.test(name)) return 'parking';
    if (/泳池|健身/.test(name)) return 'compass';
    return 'check';
  }

  async function initHotelPage() {
    const query = new URLSearchParams(location.search);
    const hotelId = query.get('id') || 'waitan-cloud';
    try {
      const hotels = await fetchJSON('data/hotels.json');
      const hotel = hotels.find((item) => item.id === hotelId) || hotels[0];
      if (hotel.id !== hotelId) showToast('未找到指定酒店，已显示推荐住宿');
      document.title = `${hotel.name} | JHY 24001011116`;

      const gallery = $('#galleryTrack');
      gallery.innerHTML = hotel.gallery.map((image, index) =>
        `<div class="gallery-slide"><img src="${escapeHTML(image)}" alt="${escapeHTML(hotel.name)}图片 ${index + 1}" ${index ? 'loading="lazy"' : ''}></div>`
      ).join('');
      gallery.addEventListener('scroll', () => {
        const index = Math.round(gallery.scrollLeft / gallery.clientWidth);
        $('#galleryCounter').textContent = `${Math.min(hotel.gallery.length, index + 1)} / ${hotel.gallery.length}`;
      }, { passive: true });

      $('#hotelName').textContent = hotel.name;
      $('#hotelLocation').textContent = `${hotel.city} · ${hotel.district} · ${hotel.distance}`;
      $('#hotelDescription').textContent = hotel.description;
      $('#hotelScore').textContent = hotel.rating;
      $('#hotelRatingLabel').textContent = hotel.ratingLabel;
      $('#hotelReviews').textContent = `${hotel.reviewCount.toLocaleString('zh-CN')} 条住客评价`;
      $('#hotelDistance').textContent = `${hotel.distance} · ${hotel.district}`;
      document.querySelector('.gallery-slide')?.classList.remove('skeleton');

      $('#hotelAmenities').innerHTML = hotel.amenities.map((amenity) =>
        `<div class="amenity">${icon(amenityIcon(amenity))}<span>${escapeHTML(amenity)}</span></div>`
      ).join('');

      let selectedRoom = hotel.rooms[0];
      const renderRooms = () => {
        $('#roomList').innerHTML = hotel.rooms.map((room) => `
          <article class="room-card ${selectedRoom?.id === room.id ? 'is-selected' : ''}" data-room-id="${escapeHTML(room.id)}">
            <div class="room-card__top">
              <div><h3>${escapeHTML(room.name)}</h3><p>${escapeHTML(room.beds)} · ${escapeHTML(room.size)} · ${escapeHTML(room.breakfast)}</p></div>
              <span class="room-left">仅剩 ${room.left} 间</span>
            </div>
            <div class="room-card__bottom">
              <div><small class="text-muted">每晚含税费</small><strong class="price">¥${Number(room.price).toLocaleString('zh-CN')}</strong></div>
              <button class="room-select" type="button" data-select-room="${escapeHTML(room.id)}">${selectedRoom?.id === room.id ? '已选择' : '选择'}</button>
            </div>
          </article>
        `).join('');
        $('#selectedRoomPrice').textContent = `¥${Number(selectedRoom.price).toLocaleString('zh-CN')}`;
      };
      renderRooms();

      $('#roomList').addEventListener('click', (event) => {
        const button = event.target.closest('[data-select-room]');
        if (!button) return;
        selectedRoom = hotel.rooms.find((room) => room.id === button.dataset.selectRoom) || hotel.rooms[0];
        renderRooms();
      });

      const favorite = $('[data-favorite-button]');
      favorite.dataset.favoriteId = hotel.id;
      updateFavoriteButtons();

      $('#reserveButton').addEventListener('click', () => {
        const search = getSearchState();
        const params = new URLSearchParams({ id: hotel.id, room: selectedRoom.id, checkin: search.checkin, checkout: search.checkout });
        location.href = `booking.html?${params}`;
      });
    } catch (error) {
      showToast(error.message);
    }
  }

  function renderBookingSummary(hotel, room, state) {
    const nights = nightsBetween(state.checkin, state.checkout);
    const subtotal = Number(room.price) * nights;
    const fees = Math.round(subtotal * .12);
    const discount = Math.round(subtotal * .05);
    const total = subtotal + fees - discount;
    $('#summaryImage').src = hotel.image;
    $('#summaryImage').alt = `${hotel.name}外观`;
    $('#summaryTitle').textContent = hotel.name;
    $('#summaryRoom').textContent = room.name;
    $('#summaryDates').textContent = `${formatShortDate(state.checkin)}–${formatShortDate(state.checkout)} · ${nights} 晚 · ${guestSummary(state)}`;
    $('#roomSubtotal').textContent = `¥${subtotal.toLocaleString('zh-CN')}`;
    $('#feesTotal').textContent = `¥${fees.toLocaleString('zh-CN')}`;
    $('#discountTotal').textContent = `−¥${discount.toLocaleString('zh-CN')}`;
    $('#bookingTotal').textContent = `¥${total.toLocaleString('zh-CN')}`;
    return { nights, subtotal, fees, discount, total };
  }

  async function initBookingPage() {
    const form = $('#bookingForm');
    if (!form) return;
    const query = new URLSearchParams(location.search);
    const hotelId = query.get('id') || 'waitan-cloud';
    const state = getSearchState();
    state.checkin = query.get('checkin') || state.checkin;
    state.checkout = query.get('checkout') || state.checkout;
    let activeHotel;
    let activeRoom;
    let totals;

    try {
      const hotels = await fetchJSON('data/hotels.json');
      activeHotel = hotels.find((hotel) => hotel.id === hotelId) || hotels[0];
      activeRoom = activeHotel.rooms.find((room) => room.id === query.get('room')) || activeHotel.rooms[0];
      totals = renderBookingSummary(activeHotel, activeRoom, state);
    } catch (error) {
      showToast(error.message);
      return;
    }

    const auth = readStorage(STORAGE.auth, null);
    if (auth?.name) $('#guestName').value = auth.name;
    if (auth?.email) $('#guestEmail').value = auth.email;

    const request = $('#specialRequest');
    request.addEventListener('input', () => {
      $('[data-request-count]').textContent = String(request.value.length);
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      clearFormMessage($('#bookingMessage'));
      const name = $('#guestName').value.trim();
      const email = $('#guestEmail').value.trim();
      const phone = $('#guestPhone').value.trim();
      const validName = setFieldError('guestName', name.length < 2 || name.length > 20);
      const validEmail = setFieldError('guestEmail', !validateEmail(email));
      const validPhone = setFieldError('guestPhone', !validatePhone(phone));
      const validTerms = setFieldError('bookingTerms', !$('#bookingTerms').checked);
      if (!validName || !validEmail || !validPhone || !validTerms) {
        setFormMessage($('#bookingMessage'), '请检查标红的必填信息后再提交。');
        form.querySelector('.is-invalid')?.focus();
        return;
      }

      const createdAt = new Date();
      const order = {
        id: `BKJHY${String(createdAt.getTime()).slice(-10)}`,
        hotelId: activeHotel.id,
        hotelName: activeHotel.name,
        city: `${activeHotel.city} · ${activeHotel.district}`,
        image: activeHotel.image,
        room: activeRoom.name,
        checkin: state.checkin,
        checkout: state.checkout,
        guests: state.adults + state.children,
        guestName: name,
        email,
        phone,
        arrivalTime: $('#arrivalTime').value,
        request: request.value.trim(),
        status: 'upcoming',
        nights: totals.nights,
        subtotal: totals.subtotal,
        fees: totals.fees,
        discount: totals.discount,
        total: totals.total,
        createdAt: toISODate(createdAt)
      };
      const existing = readStorage(STORAGE.orders, []);
      writeStorage(STORAGE.orders, [Array.isArray(existing) ? existing : [], order].flat());
      writeStorage(STORAGE.currentOrder, order);
      setFormMessage($('#bookingMessage'), '预订成功，正在打开确认页…', true);
      $('#bookingSubmit').disabled = true;
      window.setTimeout(() => { location.href = 'confirmation.html'; }, 450);
    });
  }

  async function initConfirmationPage() {
    const current = readStorage(STORAGE.currentOrder, null);
    const query = new URLSearchParams(location.search);
    let order = current;
    if (!order) {
      try {
        const samples = await fetchJSON('data/orders.json');
        order = samples.find((item) => item.id === query.get('id')) || samples[0];
      } catch {
        order = null;
      }
    }
    if (!order) {
      showToast('没有找到确认订单');
      return;
    }
    $('#bookingNumber').textContent = order.id;
    $('#confirmedImage').src = order.image;
    $('#confirmedImage').alt = `${order.hotelName}外观`;
    $('#confirmedHotelTitle').textContent = order.hotelName;
    $('#confirmedRoom').textContent = order.room;
    $('#confirmedCity').textContent = order.city;
    $('#confirmedCheckin').textContent = formatDate(order.checkin);
    $('#confirmedCheckout').textContent = formatDate(order.checkout);
    $('#confirmedGuest').textContent = order.guestName || `${order.guests} 位住客`;
    $('#confirmedTotal').textContent = `¥${Number(order.total).toLocaleString('zh-CN')}`;
    $('#confirmedArrival').textContent = order.arrivalTime || '16:00–18:00';
  }

  function mergedTrips(samples) {
    const overrides = readStorage(STORAGE.tripOverrides, {});
    const localOrders = readStorage(STORAGE.orders, []);
    const all = [...(Array.isArray(localOrders) ? localOrders : []), ...samples];
    const unique = new Map(all.map((order) => [order.id, order]));
    return [...unique.values()].map((order) => ({
      ...order,
      status: overrides[order.id] || order.status
    }));
  }

  function tripCard(order) {
    const labels = { upcoming: '即将入住', completed: '已完成', cancelled: '已取消' };
    const action = order.status === 'upcoming'
      ? `<a class="button button--small button--secondary" href="hotel.html?id=${encodeURIComponent(order.hotelId)}">查看住宿</a><button class="button button--small button--danger" type="button" data-cancel-order="${escapeHTML(order.id)}">取消订单</button>`
      : order.status === 'completed'
        ? `<a class="button button--small button--secondary" href="hotel.html?id=${encodeURIComponent(order.hotelId)}">再次预订</a>`
        : `<a class="button button--small button--secondary" href="hotel.html?id=${encodeURIComponent(order.hotelId)}">再次探索</a>`;
    return `<article class="trip-card">
      <div class="trip-card__media">
        <img src="${escapeHTML(order.image)}" alt="${escapeHTML(order.hotelName)}外观" loading="lazy">
        <span class="trip-status ${order.status === 'cancelled' ? 'trip-status--cancelled' : ''}">${labels[order.status] || order.status}</span>
      </div>
      <div class="trip-card__body">
        <h2>${escapeHTML(order.hotelName)}</h2>
        <p>${escapeHTML(order.city)} · ${escapeHTML(order.room)}</p>
        <p>${formatDate(order.checkin)} → ${formatDate(order.checkout)}</p>
        <div class="trip-card__actions">
          <strong>¥${Number(order.total).toLocaleString('zh-CN')}</strong>
          <div class="topbar-row">${action}</div>
        </div>
      </div>
    </article>`;
  }

  async function initTripsPage() {
    const list = $('#tripList');
    if (!list) return;
    let activeFilter = 'all';
    let trips = [];

    const renderTrips = () => {
      const filtered = activeFilter === 'all' ? trips : trips.filter((trip) => trip.status === activeFilter);
      list.innerHTML = filtered.map(tripCard).join('');
      $('#tripEmpty').hidden = filtered.length > 0;
    };

    $$('[data-trip-filter]').forEach((button) => {
      button.addEventListener('click', () => {
        activeFilter = button.dataset.tripFilter;
        $$('[data-trip-filter]').forEach((item) => {
          item.classList.toggle('is-active', item === button);
          item.setAttribute('aria-selected', String(item === button));
        });
        renderTrips();
      });
    });

    list.addEventListener('click', (event) => {
      const cancel = event.target.closest('[data-cancel-order]');
      if (!cancel) return;
      const orderId = cancel.dataset.cancelOrder;
      if (!window.confirm('确认取消这笔演示订单吗？')) return;
      const overrides = readStorage(STORAGE.tripOverrides, {});
      overrides[orderId] = 'cancelled';
      writeStorage(STORAGE.tripOverrides, overrides);
      trips = trips.map((trip) => trip.id === orderId ? { ...trip, status: 'cancelled' } : trip);
      renderTrips();
      showToast('订单已取消，可在“已取消”中查看');
    });

    try {
      const samples = await fetchJSON('data/orders.json');
      trips = mergedTrips(samples);
      renderTrips();
    } catch (error) {
      showToast(error.message);
    }
  }

  function initAccountPage() {
    const localOrders = readStorage(STORAGE.orders, []);
    $('#accountTrips').textContent = String((Array.isArray(localOrders) ? localOrders.length : 0) + 5);
    $('#accountFavorites').textContent = String(getFavorites().length);

    $$('[data-account-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        $$('[data-account-tab]').forEach((item) => {
          item.classList.toggle('is-active', item === tab);
          item.setAttribute('aria-selected', String(item === tab));
        });
        $$('[data-account-panel]').forEach((panel) => {
          panel.hidden = panel.dataset.accountPanel !== tab.dataset.accountTab;
        });
      });
    });

    const preferences = readStorage(STORAGE.preferences, { smokeFree: true, priceAlert: false });
    $$('[data-preference]').forEach((input) => {
      input.checked = Boolean(preferences[input.dataset.preference]);
      input.addEventListener('change', () => {
        preferences[input.dataset.preference] = input.checked;
        writeStorage(STORAGE.preferences, preferences);
        showToast('旅行偏好已保存');
      });
    });

    $('[data-save-security]')?.addEventListener('click', () => showToast('安全信息已在本地保存'));
    $('[data-logout]')?.addEventListener('click', () => {
      localStorage.removeItem(STORAGE.auth);
      sessionStorage.removeItem(STORAGE.auth);
      showToast('已退出演示账户');
    });
  }

  function initPasswordToggles() {
    $$('[data-password-toggle]').forEach((button) => {
      button.addEventListener('click', () => {
        const input = document.getElementById(button.dataset.passwordToggle);
        if (!input) return;
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        button.setAttribute('aria-label', show ? '隐藏密码' : '显示密码');
      });
    });
  }

  function saveAuth(auth, remember) {
    const target = remember ? localStorage : sessionStorage;
    target.setItem(STORAGE.auth, JSON.stringify(auth));
    if (remember) sessionStorage.removeItem(STORAGE.auth);
  }

  function initLoginPage() {
    const form = $('#loginForm');
    if (!form) return;
    initPasswordToggles();
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      clearFormMessage($('#loginMessage'));
      const email = $('#loginEmail').value.trim();
      const password = $('#loginPassword').value;
      const validEmail = setFieldError('loginEmail', !validateEmail(email));
      const validPassword = setFieldError('loginPassword', password.length < 6);
      if (!validEmail || !validPassword) {
        setFormMessage($('#loginMessage'), '请检查邮箱和密码格式。');
        return;
      }
      saveAuth({ name: '贾皓尧', initials: 'JHY', email }, $('input[name="remember"]').checked);
      setFormMessage($('#loginMessage'), '登录成功，正在返回个人中心…', true);
      window.setTimeout(() => { location.href = 'account.html'; }, 450);
    });
    $('#demoLogin').addEventListener('click', () => {
      $('#loginEmail').value = 'jhy24001011116@student.example.com';
      $('#loginPassword').value = 'JHY240010';
      setFormMessage($('#loginMessage'), '已填入 JHY 演示账户，点击“登录”继续。', true);
    });
  }

  function initRegisterPage() {
    const form = $('#registerForm');
    if (!form) return;
    initPasswordToggles();
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      clearFormMessage($('#registerMessage'));
      const name = $('#registerName').value.trim();
      const email = $('#registerEmail').value.trim();
      const phone = $('#registerPhone').value.trim();
      const password = $('#registerPassword').value;
      const validName = setFieldError('registerName', name.length < 2 || name.length > 20);
      const validEmail = setFieldError('registerEmail', !validateEmail(email));
      const validPhone = setFieldError('registerPhone', !validatePhone(phone));
      const validPassword = setFieldError('registerPassword', password.length < 6);
      const validTerms = setFieldError('terms', !$('input[name="terms"]').checked);
      if (!validName || !validEmail || !validPhone || !validPassword || !validTerms) {
        setFormMessage($('#registerMessage'), '请完善全部必填信息。');
        form.querySelector('.is-invalid')?.focus();
        return;
      }
      writeStorage(STORAGE.auth, { name, initials: JHY_PROFILE.initials, email, phone });
      setFormMessage($('#registerMessage'), '账户创建成功，正在前往登录页…', true);
      window.setTimeout(() => { location.href = 'login.html'; }, 600);
    });
  }

  function renderFaqs(items, keyword = '') {
    const list = $('#faqList');
    if (!list) return;
    const term = keyword.trim().toLowerCase();
    const filtered = !term ? items : items.filter((item) =>
      `${item.question} ${item.answer} ${item.category}`.toLowerCase().includes(term)
    );
    if (!filtered.length) {
      list.innerHTML = `<div class="empty-state"><h2>没有找到相关问题</h2><p>试试“取消”“付款”或“账户”。</p></div>`;
      return;
    }
    list.innerHTML = filtered.map((item, index) => `
      <article class="faq-item">
        <button class="faq-question" type="button" aria-expanded="false" aria-controls="faqAnswer${index}">
          <span>${escapeHTML(item.question)}</span>${icon('chevron')}
        </button>
        <div class="faq-answer" id="faqAnswer${index}">${escapeHTML(item.answer)}</div>
      </article>
    `).join('');
  }

  async function initHelpPage() {
    const list = $('#faqList');
    if (!list) return;
    let faqs = [];
    try {
      faqs = await fetchJSON('data/faqs.json');
      renderFaqs(faqs);
    } catch (error) {
      showToast(error.message);
      return;
    }

    list.addEventListener('click', (event) => {
      const button = event.target.closest('.faq-question');
      if (!button) return;
      const open = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(open));
      const answer = document.getElementById(button.getAttribute('aria-controls'));
      answer?.classList.toggle('is-open', open);
    });

    $('#helpSearch').addEventListener('input', (event) => renderFaqs(faqs, event.target.value));
    $$('[data-help-keyword]').forEach((button) => {
      button.addEventListener('click', () => {
        $('#helpSearch').value = button.dataset.helpKeyword;
        renderFaqs(faqs, button.dataset.helpKeyword);
        $('#helpSearch').focus();
      });
    });
  }

  async function init() {
    initGlobalActions();
    if (PAGE === 'home') await initHomePage();
    if (PAGE === 'search') await initSearchPage();
    if (PAGE === 'hotel') await initHotelPage();
    if (PAGE === 'booking') await initBookingPage();
    if (PAGE === 'confirmation') await initConfirmationPage();
    if (PAGE === 'trips') await initTripsPage();
    if (PAGE === 'account') initAccountPage();
    if (PAGE === 'login') initLoginPage();
    if (PAGE === 'register') initRegisterPage();
    if (PAGE === 'help') await initHelpPage();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
