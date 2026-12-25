/* 姓名：【jiahaoyao】 | 学号：【24001011116】 |
   时间：2026-12-26 | 大模型：【GPT-5】 */
(() => {
  'use strict';

  const jhy_JHY_PROFILE = Object.freeze({
    name: '贾皓尧',
    initials: 'JHY',
    studentId: '24001011116',
    major: '高级网页设计 I'
  });
  const jhy_STORAGE = Object.freeze({
    search: 'jhy_booking_search',
    auth: 'jhy_booking_auth',
    preferences: 'jhy_booking_preferences'
  });
  const jhy_PAGE = document.body.dataset.page || '';
  let jhy_favoriteIds = [];
  let jhy_authCache;
  const jhy_v2_carouselControllers = new WeakMap();
  const jhy_$ = (jhy_selector, jhy_root = document) => jhy_root.querySelector(jhy_selector);
  const jhy_$$ = (jhy_selector, jhy_root = document) => [...jhy_root.querySelectorAll(jhy_selector)];
  function jhy_prefixClasses(jhy_classes) {
    return String(jhy_classes || '').split(/\s+/).filter(Boolean)
      .map((jhy_className) => jhy_className.startsWith('jhy_') ? jhy_className : `jhy_${jhy_className}`)
      .join(' ');
  }
  const jhy_icon = (jhy_name, jhy_classes = '') => `<svg class="jhy_icon ${jhy_prefixClasses(jhy_classes)}" aria-hidden="true"><use href="images/icon-sprite.svg#${jhy_name}"></use></svg>`;
  function jhy_readStorage(jhy_key, jhy_fallback) {
    try {
      const jhy_value = localStorage.getItem(jhy_key);
      return jhy_value ? JSON.parse(jhy_value) : jhy_fallback;
    } catch {
      return jhy_fallback;
    }
  }
  function jhy_writeStorage(jhy_key, jhy_value) {
    try {
      localStorage.setItem(jhy_key, JSON.stringify(jhy_value));
      return true;
    } catch {
      jhy_showToast('浏览器存储不可用，本次修改仅在当前页面生效');
      return false;
    }
  }
  function jhy_escapeHTML(jhy_value) {
    return String(jhy_value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;');
  }
  class jhy_ApiRequestError extends Error {
    constructor(jhy_message, jhy_status = 0) {
      super(jhy_message);
      this.status = jhy_status;
    }
  }
  function jhy_getAuth() {
    if (jhy_authCache !== undefined) return jhy_authCache;
    jhy_authCache = jhy_readStorage(jhy_STORAGE.auth, null) || (() => {
      try {
        const jhy_value = sessionStorage.getItem(jhy_STORAGE.auth);
        return jhy_value ? JSON.parse(jhy_value) : null;
      } catch {
        return null;
      }
    })();
    return jhy_authCache;
  }
  function jhy_authToken() {
    return jhy_getAuth()?.token || '';
  }
  function jhy_clearAuth() {
    localStorage.removeItem(jhy_STORAGE.auth);
    sessionStorage.removeItem(jhy_STORAGE.auth);
    jhy_authCache = null;
    jhy_favoriteIds = [];
  }
  async function jhy_apiRequest(jhy_path, jhy_options = {}) {
    const jhy_headers = {
      Accept: 'application/json',
      ...(jhy_options.headers || {})
    };
    const jhy_token = jhy_authToken();
    if (jhy_token) jhy_headers.Authorization = `Bearer ${jhy_token}`;
    if (jhy_options.body && !jhy_headers['Content-Type']) jhy_headers['Content-Type'] = 'application/json';
    const jhy_response = await fetch(jhy_path, {
      cache: 'no-store',
      ...jhy_options,
      headers: jhy_headers,
      body: jhy_options.body && typeof jhy_options.body !== 'string' ? JSON.stringify(jhy_options.body) : jhy_options.body
    });
    let jhy_payload;
    try {
      jhy_payload = await jhy_response.json();
    } catch {
      console.error(jhy_path, '服务器响应解析失败');
      throw new jhy_ApiRequestError('服务器返回了无法解析的响应', jhy_response.status);
    }
    if (!jhy_response.ok || jhy_payload.code !== 0) {
      console.error(jhy_path, jhy_payload);
      throw new jhy_ApiRequestError(jhy_payload.msg || '请求失败', jhy_response.status);
    }
    console.log(jhy_path, jhy_payload.data);
    return jhy_payload.data;
  }
  function jhy_toISODate(jhy_date) {
    const jhy_year = jhy_date.getFullYear();
    const jhy_month = String(jhy_date.getMonth() + 1).padStart(2, '0');
    const jhy_day = String(jhy_date.getDate()).padStart(2, '0');
    return `${jhy_year}-${jhy_month}-${jhy_day}`;
  }
  function jhy_fromISODate(jhy_value) {
    if (jhy_value instanceof Date) return Number.isNaN(jhy_value.getTime()) ? null : jhy_value;
    const jhy_parts = String(jhy_value || '').slice(0, 10).split('-').map(Number);
    if (jhy_parts.length !== 3 || jhy_parts.some(Number.isNaN)) return null;
    const jhy_date = new Date(jhy_parts[0], jhy_parts[1] - 1, jhy_parts[2]);
    return Number.isNaN(jhy_date.getTime()) ? null : jhy_date;
  }
  function jhy_addDays(jhy_date, jhy_amount) {
    const jhy_copy = new Date(jhy_date);
    jhy_copy.setDate(jhy_copy.getDate() + jhy_amount);
    return jhy_copy;
  }
  function jhy_formatDate(jhy_value, jhy_withWeekday = true) {
    const jhy_date = typeof jhy_value === 'string' ? jhy_fromISODate(jhy_value) : jhy_value;
    if (!jhy_date) return '未选择';
    return new Intl.DateTimeFormat('zh-CN', {
      month: 'long',
      day: 'numeric',
      ...(jhy_withWeekday ? {
        weekday: 'short'
      } : {})
    }).format(jhy_date);
  }
  function jhy_formatShortDate(jhy_value) {
    const jhy_date = jhy_fromISODate(jhy_value);
    if (!jhy_date) return '未选择';
    return `${jhy_date.getMonth() + 1}月${jhy_date.getDate()}日`;
  }
  function jhy_nightsBetween(jhy_checkin, jhy_checkout) {
    const jhy_start = jhy_fromISODate(jhy_checkin);
    const jhy_end = jhy_fromISODate(jhy_checkout);
    if (!jhy_start || !jhy_end) return 1;
    return Math.max(1, Math.round((jhy_end - jhy_start) / 86400000));
  }
  function jhy_defaultSearchState() {
    const jhy_today = new Date();
    return {
      destination: '上海',
      checkin: jhy_toISODate(jhy_addDays(jhy_today, 1)),
      checkout: jhy_toISODate(jhy_addDays(jhy_today, 3)),
      adults: 2,
      children: 0,
      rooms: 1
    };
  }
  function jhy_getSearchState() {
    const jhy_defaults = jhy_defaultSearchState();
    const jhy_saved = jhy_readStorage(jhy_STORAGE.search, {});
    const jhy_query = new URLSearchParams(location.search);
    return {
      destination: jhy_query.get('destination') || jhy_saved.destination || jhy_defaults.destination,
      checkin: jhy_query.get('checkin') || jhy_saved.checkin || jhy_defaults.checkin,
      checkout: jhy_query.get('checkout') || jhy_saved.checkout || jhy_defaults.checkout,
      adults: Number(jhy_query.get('adults') || jhy_saved.adults || jhy_defaults.adults),
      children: Number(jhy_query.get('children') ?? jhy_saved.children ?? jhy_defaults.children),
      rooms: Number(jhy_query.get('rooms') || jhy_saved.rooms || jhy_defaults.rooms)
    };
  }
  function jhy_saveSearchState(jhy_state) {
    jhy_writeStorage(jhy_STORAGE.search, jhy_state);
  }
  function jhy_guestSummary(jhy_state) {
    return `${jhy_state.rooms || 1}间房 · ${jhy_state.adults || 2}位成人 · ${Number(jhy_state.children || 0)}名儿童`;
  }
  function jhy_isFavorite(jhy_id) {
    return jhy_favoriteIds.includes(jhy_id);
  }
  async function jhy_loadFavorites() {
    if (!jhy_authToken()) {
      jhy_favoriteIds = [];
      jhy_updateFavoriteButtons();
      return;
    }
    try {
      const jhy_data = await jhy_apiRequest('/api/favorites');
      jhy_favoriteIds = jhy_data.ids || [];
    } catch (jhy_error) {
      if (jhy_error.status === 401) jhy_clearAuth();
      jhy_favoriteIds = [];
    }
    jhy_updateFavoriteButtons();
  }
  async function jhy_toggleFavorite(jhy_id) {
    if (!jhy_authToken()) {
      jhy_showToast('请先登录后收藏酒店');
      return null;
    }
    const jhy_active = jhy_isFavorite(jhy_id);
    await jhy_apiRequest(`/api/favorites/${encodeURIComponent(jhy_id)}`, {
      method: jhy_active ? 'DELETE' : 'POST'
    });
    if (jhy_active) jhy_favoriteIds = jhy_favoriteIds.filter(jhy_item => jhy_item !== jhy_id);else jhy_favoriteIds = [jhy_id, ...jhy_favoriteIds.filter(jhy_item => jhy_item !== jhy_id)];
    jhy_updateFavoriteButtons();
    document.dispatchEvent(new CustomEvent('jhy:favoritechange', {
      detail: { ids: [...jhy_favoriteIds] }
    }));
    return !jhy_active;
  }
  function jhy_updateFavoriteButtons() {
    jhy_$$('[data-favorite-id]').forEach(jhy_button => {
      const jhy_active = jhy_favoriteIds.includes(jhy_button.dataset.favoriteId);
      jhy_button.classList.toggle('jhy_is-saved', jhy_active);
      jhy_button.setAttribute('aria-pressed', String(jhy_active));
      jhy_button.setAttribute('aria-label', jhy_active ? '取消收藏酒店' : '收藏酒店');
      const jhy_iconUse = jhy_button.querySelector('use');
      if (jhy_iconUse) jhy_iconUse.setAttribute('href', `images/icon-sprite.svg#${jhy_active ? 'heart-solid' : 'heart'}`);
    });
    const jhy_favoritesLink = jhy_$('a[href="search.html?favorites=1"] .jhy_tab-link__badge');
    if (jhy_favoritesLink) {
      jhy_favoritesLink.textContent = String(jhy_favoriteIds.length);
      jhy_favoritesLink.hidden = jhy_favoriteIds.length === 0;
    }
  }
  function jhy_updateAuthUI() {
    const jhy_auth = jhy_getAuth();
    jhy_$$('.jhy_avatar-button').forEach(jhy_avatar => {
      if (jhy_auth?.user) {
        jhy_avatar.textContent = jhy_auth.user.initials || 'JHY';
        jhy_avatar.href = 'account.html';
        jhy_avatar.setAttribute('aria-label', `${jhy_auth.user.name}的个人中心`);
      } else {
        jhy_avatar.textContent = '登';
        jhy_avatar.href = 'login.html';
        jhy_avatar.setAttribute('aria-label', '登录账户');
      }
    });
    const jhy_memberStrip = jhy_$('.jhy_member-strip');
    if (jhy_memberStrip) {
      const jhy_title = jhy_$('.jhy_member-strip strong', jhy_memberStrip);
      const jhy_copy = jhy_$('.jhy_member-strip small', jhy_memberStrip);
      if (jhy_auth?.user) {
        jhy_title.textContent = `${jhy_auth.user.name}，欢迎回来`;
        jhy_copy.textContent = '已登录，可查看订单、评价和收藏';
        jhy_memberStrip.href = 'account.html';
      } else {
        jhy_title.textContent = '登录会员，享额外 15% 折扣';
        jhy_copy.textContent = '登录后可查看订单、评价和收藏';
        jhy_memberStrip.href = 'login.html';
      }
    }
    jhy_$$('[data-tab-avatar]').forEach(jhy_avatar => {
      jhy_avatar.textContent = jhy_auth?.user?.name ? jhy_auth.user.name.slice(0, 1) : '登';
    });
  }
  function jhy_showToast(jhy_message) {
    let jhy_toast = jhy_$('#toast');
    if (!jhy_toast) {
      jhy_toast = document.createElement('div');
      jhy_toast.id = 'toast';
      jhy_toast.className = document.body.classList.contains('jhy_v2_page') ? 'jhy_v2_toast' : 'toast';
      jhy_toast.setAttribute('role', 'status');
      jhy_toast.setAttribute('aria-live', 'polite');
      document.body.append(jhy_toast);
    }
    const jhy_v2Toast = jhy_toast.classList.contains('jhy_v2_toast');
    const jhy_visibleClass = jhy_v2Toast ? 'jhy_v2_isvisible' : 'jhy_is-visible';
    jhy_toast.textContent = jhy_message;
    jhy_toast.classList.add(jhy_visibleClass);
    clearTimeout(jhy_showToast.timer);
    jhy_showToast.timer = window.setTimeout(() => jhy_toast.classList.remove(jhy_visibleClass), 2200);
  }
  function jhy_setFormMessage(jhy_element, jhy_message, jhy_success = false) {
    if (!jhy_element) return;
    jhy_element.textContent = jhy_message;
    jhy_element.classList.toggle('jhy_is-success', jhy_success);
    jhy_element.classList.add('jhy_is-visible');
  }
  function jhy_clearFormMessage(jhy_element) {
    if (!jhy_element) return;
    jhy_element.textContent = '';
    jhy_element.classList.remove('jhy_is-visible', 'jhy_is-success');
  }
  function jhy_setFieldError(jhy_id, jhy_invalid) {
    const jhy_input = document.getElementById(jhy_id);
    if (jhy_input) jhy_input.classList.toggle('jhy_is-invalid', jhy_invalid);
    const jhy_error = jhy_$(`[data-error-for="${jhy_id}"]`);
    if (jhy_error) jhy_error.classList.toggle('jhy_is-visible', jhy_invalid);
    return !jhy_invalid;
  }
  function jhy_validateEmail(jhy_value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(jhy_value.trim());
  }
  function jhy_validatePhone(jhy_value) {
    return /^1\d{10}$/.test(jhy_value.replace(/\s/g, ''));
  }
  function jhy_initBackButtons() {
    jhy_$$('[data-back]').forEach(jhy_button => {
      jhy_button.addEventListener('click', () => {
        if (history.length > 1) history.back();else location.href = 'index.html';
      });
    });
  }
  function jhy_initReveal() {
    const jhy_items = jhy_$$('.jhy_reveal');
    if (!jhy_items.length || !('IntersectionObserver' in window)) {
      jhy_items.forEach(jhy_item => jhy_item.classList.add('jhy_is-visible'));
      return;
    }
    const jhy_observer = new IntersectionObserver(jhy_entries => {
      jhy_entries.forEach(jhy_entry => {
        if (jhy_entry.isIntersecting) {
          jhy_entry.target.classList.add('jhy_is-visible');
          jhy_observer.unobserve(jhy_entry.target);
        }
      });
    }, {
      threshold: .12
    });
    jhy_items.forEach(jhy_item => jhy_observer.observe(jhy_item));
  }
  async function jhy_initGlobalActions() {
    jhy_updateFavoriteButtons();
    jhy_initBackButtons();
    jhy_initReveal();
    await jhy_loadFavorites();
    jhy_updateAuthUI();
    document.addEventListener('click', jhy_event => {
      const jhy_favorite = jhy_event.target.closest('[data-favorite-id]');
      if (jhy_favorite) {
        jhy_event.preventDefault();
        jhy_event.stopPropagation();
        jhy_toggleFavorite(jhy_favorite.dataset.favoriteId).then(jhy_saved => {
          if (jhy_saved !== null) jhy_showToast(jhy_saved ? '已加入收藏' : '已取消收藏');
        }).catch(jhy_error => jhy_showToast(jhy_error.message));
        return;
      }
      const jhy_favoriteTarget = jhy_event.target.closest('[data-favorite-button]');
      if (jhy_favoriteTarget?.dataset.favoriteId) {
        jhy_event.preventDefault();
        jhy_toggleFavorite(jhy_favoriteTarget.dataset.favoriteId).then(jhy_saved => {
          if (jhy_saved !== null) jhy_showToast(jhy_saved ? '已加入收藏' : '已取消收藏');
        }).catch(jhy_error => jhy_showToast(jhy_error.message));
        return;
      }
      const jhy_toastButton = jhy_event.target.closest('[data-toast]');
      if (jhy_toastButton) jhy_showToast(jhy_toastButton.dataset.toast);
    });
    const jhy_auth = jhy_getAuth();
    if (jhy_auth?.user?.name) {
      jhy_$$('.jhy_avatar-button').forEach(jhy_avatar => jhy_avatar.setAttribute('aria-label', `${jhy_auth.user.name}的个人中心`));
    }
  }
  function jhy_initCanvasRoute() {
    const jhy_canvas = jhy_$('#routeCanvas');
    if (!jhy_canvas) return;
    const jhy_context = jhy_canvas.getContext('2d');
    if (!jhy_context) return;
    const jhy_reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let jhy_width = 0;
    let jhy_height = 0;
    let jhy_ratio = 1;
    let jhy_points = [];
    let jhy_frame = 0;
    const jhy_resize = () => {
      const jhy_bounds = jhy_canvas.getBoundingClientRect();
      jhy_ratio = Math.min(window.devicePixelRatio || 1, 2);
      jhy_width = jhy_bounds.width;
      jhy_height = jhy_bounds.height;
      jhy_canvas.width = Math.max(1, Math.floor(jhy_width * jhy_ratio));
      jhy_canvas.height = Math.max(1, Math.floor(jhy_height * jhy_ratio));
      jhy_context.setTransform(jhy_ratio, 0, 0, jhy_ratio, 0, 0);
      jhy_points = Array.from({
        length: Math.max(12, Math.floor(jhy_width / 24))
      }, (jhy__, jhy_index) => ({
        x: jhy_index * 67 % jhy_width,
        y: 48 + jhy_index * 41 % Math.max(1, jhy_height - 80),
        phase: jhy_index * .62,
        size: jhy_index % 3 === 0 ? 2.2 : 1.3
      }));
    };
    const jhy_draw = (jhy_time = 0) => {
      jhy_context.clearRect(0, 0, jhy_width, jhy_height);
      jhy_context.strokeStyle = 'rgba(255,255,255,.16)';
      jhy_context.lineWidth = 1;
      jhy_context.setLineDash([5, 7]);
      jhy_context.beginPath();
      jhy_context.moveTo(-10, jhy_height * .56);
      jhy_context.bezierCurveTo(jhy_width * .26, jhy_height * .25, jhy_width * .56, jhy_height * .83, jhy_width + 20, jhy_height * .37);
      jhy_context.stroke();
      jhy_context.setLineDash([]);
      jhy_points.forEach(jhy_point => {
        const jhy_wave = jhy_reduceMotion ? 0 : Math.sin(jhy_time / 1300 + jhy_point.phase) * 2.5;
        jhy_context.beginPath();
        jhy_context.fillStyle = jhy_point.size > 2 ? 'rgba(255,183,0,.85)' : 'rgba(255,255,255,.42)';
        jhy_context.arc(jhy_point.x, jhy_point.y + jhy_wave, jhy_point.size, 0, Math.PI * 2);
        jhy_context.fill();
      });
      if (!jhy_reduceMotion) jhy_frame = requestAnimationFrame(jhy_draw);
    };
    jhy_resize();
    jhy_draw();
    window.addEventListener('resize', () => {
      cancelAnimationFrame(jhy_frame);
      jhy_resize();
      jhy_draw();
    }, {
      passive: true
    });
  }
  function jhy_initDateInputs() {
    const jhy_checkin = jhy_$('#homeCheckin');
    const jhy_checkout = jhy_$('#homeCheckout');
    if (!jhy_checkin || !jhy_checkout) return;
    const jhy_state = jhy_getSearchState();
    const jhy_today = jhy_toISODate(new Date());
    jhy_checkin.min = jhy_today;
    jhy_checkin.value = jhy_state.checkin;
    jhy_checkout.min = jhy_toISODate(jhy_addDays(jhy_fromISODate(jhy_state.checkin) || new Date(), 1));
    jhy_checkout.value = jhy_state.checkout;
    const jhy_updateDateFaces = () => {
      const jhy_checkinFace = jhy_$('[data-checkin-face]');
      const jhy_checkoutFace = jhy_$('[data-checkout-face]');
      if (jhy_checkinFace) jhy_checkinFace.textContent = jhy_formatDate(jhy_checkin.value, true).replace('周', ' 周');
      if (jhy_checkoutFace) jhy_checkoutFace.textContent = jhy_formatDate(jhy_checkout.value, true).replace('周', ' 周');
    };
    jhy_checkin.addEventListener('change', () => {
      if (!jhy_checkin.value) return;
      const jhy_next = jhy_toISODate(jhy_addDays(jhy_fromISODate(jhy_checkin.value), 1));
      jhy_checkout.min = jhy_next;
      if (!jhy_checkout.value || jhy_checkout.value <= jhy_checkin.value) jhy_checkout.value = jhy_next;
      jhy_updateDateFaces();
    });
    jhy_checkout.addEventListener('change', jhy_updateDateFaces);
    jhy_updateDateFaces();
  }
  function jhy_initGuestCounter() {
    const jhy_button = jhy_$('#guestToggle');
    const jhy_popover = jhy_$('#guestPopover');
    if (!jhy_button || !jhy_popover) return;
    const jhy_state = jhy_getSearchState();
    const jhy_counts = {
      adults: jhy_state.adults,
      children: jhy_state.children,
      rooms: jhy_state.rooms
    };
    const jhy_render = () => {
      Object.entries(jhy_counts).forEach(([jhy_key, jhy_value]) => {
        const jhy_output = jhy_$(`[data-counter-value="${jhy_key}"]`);
        if (jhy_output) jhy_output.textContent = String(jhy_value);
      });
      jhy_$$('[data-counter]').forEach(jhy_counterButton => {
        const jhy_key = jhy_counterButton.dataset.counter;
        const jhy_action = jhy_counterButton.dataset.action;
        jhy_counterButton.disabled = jhy_key === 'adults' && jhy_action === 'minus' && jhy_counts.adults <= 1 || jhy_key === 'rooms' && jhy_action === 'minus' && jhy_counts.rooms <= 1 || (jhy_key === 'children' || jhy_key === 'rooms') && jhy_action === 'minus' && jhy_counts[jhy_key] <= 0;
      });
      jhy_$('[data-guest-summary]').textContent = jhy_guestSummary(jhy_counts);
    };
    jhy_button.addEventListener('click', () => {
      const jhy_open = !jhy_popover.classList.contains('jhy_is-open');
      jhy_popover.classList.toggle('jhy_is-open', jhy_open);
      jhy_popover.classList.toggle('jhy_v2_isopen', jhy_open);
      jhy_button.setAttribute('aria-expanded', String(jhy_open));
    });
    jhy_popover.addEventListener('click', jhy_event => {
      const jhy_counterButton = jhy_event.target.closest('[data-counter]');
      if (!jhy_counterButton) return;
      const jhy_key = jhy_counterButton.dataset.counter;
      const jhy_delta = jhy_counterButton.dataset.action === 'plus' ? 1 : -1;
      const jhy_minimum = jhy_key === 'children' ? 0 : 1;
      jhy_counts[jhy_key] = Math.max(jhy_minimum, Math.min(9, jhy_counts[jhy_key] + jhy_delta));
      jhy_render();
    });
    jhy_render();
  }
  function jhy_initHomeSearch() {
    const jhy_form = jhy_$('[data-search-form]');
    if (!jhy_form || jhy_PAGE === 'search') return;
    jhy_form.addEventListener('submit', jhy_event => {
      jhy_event.preventDefault();
      const jhy_destination = jhy_$('#homeDestination');
      const jhy_checkin = jhy_$('#homeCheckin');
      const jhy_checkout = jhy_$('#homeCheckout');
      if (!jhy_destination.value.trim()) {
        jhy_showToast('请输入目的地');
        jhy_destination.focus();
        return;
      }
      if (!jhy_checkin.value || !jhy_checkout.value || jhy_checkout.value <= jhy_checkin.value) {
        jhy_showToast('请选择正确的入住与退房日期');
        jhy_checkout.focus();
        return;
      }
      const jhy_adults = Number(jhy_$('[data-counter-value="adults"]')?.textContent || 2);
      const jhy_children = Number(jhy_$('[data-counter-value="children"]')?.textContent || 0);
      const jhy_rooms = Number(jhy_$('[data-counter-value="rooms"]')?.textContent || 1);
      const jhy_state = {
        destination: jhy_destination.value.trim(),
        checkin: jhy_checkin.value,
        checkout: jhy_checkout.value,
        adults: jhy_adults,
        children: jhy_children,
        rooms: jhy_rooms
      };
      jhy_saveSearchState(jhy_state);
      const jhy_query = new URLSearchParams({
        destination: jhy_state.destination,
        checkin: jhy_state.checkin,
        checkout: jhy_state.checkout,
        adults: jhy_adults,
        children: jhy_children,
        rooms: jhy_rooms
      });
      location.href = `search.html?${jhy_query}`;
    });
  }
  function jhy_favoriteButton(jhy_hotelId, jhy_extraClass = '') {
    const jhy_saved = jhy_isFavorite(jhy_hotelId);
    return `<button class="jhy_favorite ${jhy_saved ? 'jhy_is-saved' : ''} ${jhy_prefixClasses(jhy_extraClass)}" type="button" data-favorite-id="${jhy_escapeHTML(jhy_hotelId)}" aria-label="${jhy_saved ? '取消收藏酒店' : '收藏酒店'}" aria-pressed="${jhy_saved}">
      ${jhy_icon('heart')}
    </button>`;
  }
  function jhy_stayCard(jhy_hotel) {
    return `<li class="jhy_stay-slide">
      <article class="jhy_stay-card">
        <div class="jhy_stay-media">
          <a href="hotel-detail.html?id=${encodeURIComponent(jhy_hotel.id)}" aria-label="查看${jhy_escapeHTML(jhy_hotel.name)}">
            <img src="${jhy_escapeHTML(jhy_hotel.image)}" alt="${jhy_escapeHTML(jhy_hotel.name)}外观" loading="lazy">
          </a>
          ${jhy_favoriteButton(jhy_hotel.id)}
          <span class="jhy_badge jhy_media-badge">会员价</span>
        </div>
        <div class="jhy_stay-body">
          <div class="jhy_rating-row"><span class="jhy_score">${jhy_escapeHTML(jhy_hotel.rating)}</span><span>${jhy_escapeHTML(jhy_hotel.ratingLabel)}</span></div>
          <a href="hotel-detail.html?id=${encodeURIComponent(jhy_hotel.id)}">
            <h3>${jhy_escapeHTML(jhy_hotel.name)}</h3>
          </a>
          <p class="jhy_stay-meta">${jhy_escapeHTML(jhy_hotel.district)} · ${jhy_escapeHTML(jhy_hotel.distance)}</p>
          <div class="jhy_stay-tags">${jhy_hotel.tags.slice(0, 2).map(jhy_tag => `<span class="jhy_mini-tag">${jhy_escapeHTML(jhy_tag)}</span>`).join('')}</div>
          <div class="jhy_price-row">
            <div><small>每晚起</small><strong class="jhy_price">¥${Number(jhy_hotel.price).toLocaleString('zh-CN')}</strong><span class="jhy_old-price">¥${Number(jhy_hotel.originalPrice).toLocaleString('zh-CN')}</span></div>
            <a class="jhy_section-link" href="hotel-detail.html?id=${encodeURIComponent(jhy_hotel.id)}">查看${jhy_icon('arrow')}</a>
          </div>
        </div>
      </article>
    </li>`;
  }
  function jhy_renderHome(jhy_hotels, jhy_destinations, jhy_reviews) {
    const jhy_stays = jhy_$('#homeStays');
    if (jhy_stays) {
      jhy_stays.innerHTML = jhy_hotels.filter(jhy_hotel => jhy_hotel.featured).slice(0, 5).map(jhy_stayCard).join('');
    }
    const jhy_cities = jhy_$('#homeCities');
    if (jhy_cities) {
      jhy_cities.innerHTML = jhy_destinations.slice(0, 5).map(jhy_city => `
        <a class="jhy_city-card" href="search.html?destination=${encodeURIComponent(jhy_city.name)}">
          <img src="${jhy_escapeHTML(jhy_city.image)}" alt="${jhy_escapeHTML(jhy_city.name)}目的地" loading="lazy">
          <div class="jhy_city-copy">
            <h3>${jhy_escapeHTML(jhy_city.name)}</h3>
            <p>${jhy_escapeHTML(jhy_city.count)} 家住宿 · ${jhy_escapeHTML(jhy_city.tag)}</p>
          </div>
        </a>
      `).join('');
    }
    const jhy_reviewList = jhy_$('#homeReviews');
    if (jhy_reviewList) {
      jhy_reviewList.innerHTML = jhy_reviews.length ? jhy_reviews.slice(0, 4).map(jhy_review => `
          <article class="jhy_review-card">
            <div class="jhy_rating-row"><span class="jhy_score">${jhy_escapeHTML(jhy_review.score)}</span><span>${jhy_escapeHTML(jhy_review.tripType)}</span></div>
            <blockquote>“${jhy_escapeHTML(jhy_review.content)}”</blockquote>
            <div class="jhy_review-author">
              <span class="jhy_review-author__avatar">${jhy_escapeHTML(jhy_review.initial)}</span>
              <span><strong>${jhy_escapeHTML(jhy_review.name)}</strong><small>${jhy_escapeHTML(jhy_review.location)} · ${jhy_escapeHTML(jhy_formatShortDate(jhy_review.date))}</small></span>
            </div>
          </article>
        `).join('') : `<article class="jhy_review-card">
            <div class="jhy_empty-state__icon">${jhy_icon('lock', 'icon-lg')}</div>
            <h3>登录后查看住客评价</h3>
            <p class="jhy_text-muted">完整评价和个人订单仅对登录用户开放。</p>
            <a class="jhy_button jhy_button--blue jhy_button--small" href="login.html">立即登录</a>
          </article>`;
    }
    jhy_updateFavoriteButtons();
  }
  function jhy_initInspiration() {
    const jhy_copy = {
      couple: '为你推荐外滩江景与西湖园林住宿。',
      family: '优先推荐亲子友好、含早餐和家庭房住宿。',
      business: '优先推荐近地铁、带行政酒廊和健身中心的住宿。'
    };
    jhy_$$('[data-inspiration]').forEach(jhy_button => {
      jhy_button.addEventListener('click', () => {
        jhy_showToast(jhy_copy[jhy_button.dataset.inspiration] || '已为你更新推荐');
        jhy_$('#homeStays')?.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
      });
    });
  }
  async function jhy_initHomePage() {
    jhy_initCanvasRoute();
    jhy_initDateInputs();
    jhy_initGuestCounter();
    jhy_initHomeSearch();
    jhy_initInspiration();
    try {
      const jhy_data = await jhy_apiRequest('/api/home');
      jhy_renderHome(jhy_data.hotels, jhy_data.destinations, jhy_data.reviews);
    } catch (jhy_error) {
      jhy_showToast(jhy_error.message);
    }
  }
  function jhy_propertyCard(jhy_hotel) {
    return `<article class="jhy_property-card">
      <div class="jhy_property-media">
        <a href="hotel-detail.html?id=${encodeURIComponent(jhy_hotel.id)}" aria-label="查看${jhy_escapeHTML(jhy_hotel.name)}">
          <img src="${jhy_escapeHTML(jhy_hotel.image)}" alt="${jhy_escapeHTML(jhy_hotel.name)}外观" loading="lazy">
        </a>
        ${jhy_favoriteButton(jhy_hotel.id)}
      </div>
      <div class="jhy_property-body">
        <p class="jhy_property-type">${jhy_escapeHTML(jhy_hotel.type)} · ${'★'.repeat(jhy_hotel.stars)}</p>
        <div class="jhy_rating-row"><span class="jhy_score">${jhy_escapeHTML(jhy_hotel.rating)}</span><span>${jhy_escapeHTML(jhy_hotel.ratingLabel)}</span></div>
        <a href="hotel-detail.html?id=${encodeURIComponent(jhy_hotel.id)}"><h2>${jhy_escapeHTML(jhy_hotel.name)}</h2></a>
        <p class="jhy_property-meta">${jhy_escapeHTML(jhy_hotel.district)} · ${jhy_escapeHTML(jhy_hotel.distance)}</p>
        <div class="jhy_property-tags">${jhy_hotel.tags.slice(0, 2).map(jhy_tag => `<span class="jhy_mini-tag">${jhy_escapeHTML(jhy_tag)}</span>`).join('')}</div>
        <div class="jhy_property-bottom">
          <div><small class="jhy_text-muted">每晚起</small><strong class="jhy_price">¥${Number(jhy_hotel.price).toLocaleString('zh-CN')}</strong></div>
          <a class="jhy_button jhy_button--small jhy_button--secondary" href="hotel-detail.html?id=${encodeURIComponent(jhy_hotel.id)}">查看</a>
        </div>
      </div>
    </article>`;
  }
  async function jhy_initSearchPage() {
    const jhy_form = jhy_$('.jhy_search-summary');
    const jhy_propertyList = jhy_$('#propertyList');
    const jhy_noResults = jhy_$('#noResults');
    if (!jhy_form || !jhy_propertyList) return;
    const jhy_query = new URLSearchParams(location.search);
    const jhy_state = jhy_getSearchState();
    const jhy_destinationInput = jhy_$('#searchDestination');
    jhy_destinationInput.value = jhy_state.destination;
    jhy_$('[data-search-dates]').textContent = `${jhy_formatShortDate(jhy_state.checkin)}–${jhy_formatShortDate(jhy_state.checkout)}`;
    jhy_$('[data-guest-summary]').textContent = jhy_guestSummary(jhy_state);
    let jhy_hotels = [];
    let jhy_filter = {
      quick: jhy_query.get('favorites') === '1' ? 'favorites' : 'all',
      maxPrice: 1000,
      types: new Set(),
      rating: 0,
      sort: 'recommended'
    };
    let jhy_applied = {
      ...jhy_filter,
      types: new Set()
    };
    if (jhy_filter.quick === 'favorites') {
      jhy_$$('[data-quick-filter]').forEach(jhy_chip => jhy_chip.classList.toggle('jhy_is-active', jhy_chip.dataset.quickFilter === 'favorites'));
    }
    function jhy_applyFilterState(jhy_source) {
      jhy_applied = {
        quick: jhy_source.quick,
        maxPrice: Number(jhy_source.maxPrice),
        types: new Set(jhy_source.types),
        rating: Number(jhy_source.rating),
        sort: jhy_source.sort
      };
    }
    jhy_applyFilterState(jhy_filter);
    function jhy_matchesQuick(jhy_hotel, jhy_quick) {
      if (jhy_quick === 'favorites') return jhy_isFavorite(jhy_hotel.id);
      if (jhy_quick === 'free') return jhy_hotel.tags.includes('免费取消');
      if (jhy_quick === 'breakfast') return jhy_hotel.tags.some(jhy_tag => jhy_tag.includes('早餐')) || jhy_hotel.rooms.some(jhy_room => jhy_room.breakfast.includes('含'));
      if (jhy_quick === 'family') return jhy_hotel.tags.some(jhy_tag => jhy_tag.includes('亲子')) || jhy_hotel.amenities.includes('家庭房');
      return true;
    }
    function jhy_renderResults() {
      const jhy_destination = jhy_destinationInput.value.trim();
      let jhy_results = jhy_hotels.filter(jhy_hotel => {
        const jhy_inDestination = jhy_hotel.city.includes(jhy_destination) || jhy_hotel.name.includes(jhy_destination) || jhy_hotel.district.includes(jhy_destination);
        return jhy_inDestination && jhy_matchesQuick(jhy_hotel, jhy_applied.quick) && jhy_hotel.price <= jhy_applied.maxPrice && (!jhy_applied.types.size || jhy_applied.types.has(jhy_hotel.type)) && jhy_hotel.rating >= jhy_applied.rating;
      });
      if (jhy_applied.sort === 'price-asc') jhy_results.sort((jhy_a, jhy_b) => jhy_a.price - jhy_b.price);else if (jhy_applied.sort === 'rating-desc') jhy_results.sort((jhy_a, jhy_b) => jhy_b.rating - jhy_a.rating);else jhy_results.sort((jhy_a, jhy_b) => Number(jhy_b.featured) - Number(jhy_a.featured) || jhy_b.rating - jhy_a.rating);
      const jhy_cityTitle = jhy_destination || '附近';
      jhy_$('#searchCityTitle').textContent = jhy_cityTitle;
      jhy_$('.jhy_results-head h1').textContent = `${jhy_cityTitle}住宿`;
      jhy_$('[data-result-count]').textContent = `找到 ${jhy_results.length} 家住宿 · ${jhy_formatShortDate(jhy_state.checkin)}–${jhy_formatShortDate(jhy_state.checkout)}`;
      jhy_propertyList.innerHTML = jhy_results.map(jhy_propertyCard).join('');
      jhy_noResults.classList.toggle('jhy_is-visible', jhy_results.length === 0);
      jhy_updateFavoriteButtons();
    }
    jhy_form.addEventListener('submit', jhy_event => {
      jhy_event.preventDefault();
      if (!jhy_destinationInput.value.trim()) {
        jhy_showToast('请输入目的地');
        jhy_destinationInput.focus();
        return;
      }
      jhy_state.destination = jhy_destinationInput.value.trim();
      jhy_saveSearchState(jhy_state);
      jhy_renderResults();
    });
    jhy_$$('[data-quick-filter]').forEach(jhy_chip => {
      jhy_chip.addEventListener('click', () => {
        jhy_$$('[data-quick-filter]').forEach(jhy_item => {
          jhy_item.classList.toggle('jhy_is-active', jhy_item === jhy_chip);
          jhy_item.setAttribute('aria-pressed', String(jhy_item === jhy_chip));
        });
        jhy_applied.quick = jhy_chip.dataset.quickFilter;
        jhy_renderResults();
      });
    });
    jhy_$('#sortSelect').addEventListener('change', jhy_event => {
      jhy_applied.sort = jhy_event.target.value;
      jhy_renderResults();
    });
    const jhy_backdrop = jhy_$('#filterBackdrop');
    const jhy_priceRange = jhy_$('#priceRange');
    const jhy_openFilters = () => {
      jhy_backdrop.classList.add('jhy_is-open');
      document.body.classList.add('jhy_is-locked');
      jhy_$('#filterClose').focus();
    };
    const jhy_closeFilters = () => {
      jhy_backdrop.classList.remove('jhy_is-open');
      document.body.classList.remove('jhy_is-locked');
      jhy_$('#filterToggle').focus();
    };
    jhy_$('#filterToggle').addEventListener('click', jhy_openFilters);
    jhy_$('#filterClose').addEventListener('click', jhy_closeFilters);
    jhy_backdrop.addEventListener('click', jhy_event => {
      if (jhy_event.target === jhy_backdrop) jhy_closeFilters();
    });
    jhy_priceRange.addEventListener('input', () => {
      jhy_$('#priceValue').textContent = `¥${Number(jhy_priceRange.value).toLocaleString('zh-CN')}`;
    });
    jhy_$('#applyFilters').addEventListener('click', () => {
      jhy_applied.maxPrice = Number(jhy_priceRange.value);
      jhy_applied.types = new Set(jhy_$$('input[name="type"]:checked').map(jhy_input => jhy_input.value));
      jhy_applied.rating = Number(jhy_$('input[name="rating"]:checked')?.value || 0);
      jhy_closeFilters();
      jhy_renderResults();
    });
    jhy_$('#clearSheetFilters').addEventListener('click', () => {
      jhy_priceRange.value = 1000;
      jhy_$('#priceValue').textContent = '¥1,000';
      jhy_$$('input[name="type"]').forEach(jhy_input => {
        jhy_input.checked = false;
      });
      jhy_$('input[name="rating"][value="0"]').checked = true;
    });
    jhy_$('#resetFilters').addEventListener('click', () => {
      jhy_applied = {
        quick: 'all',
        maxPrice: 1000,
        types: new Set(),
        rating: 0,
        sort: 'recommended'
      };
      jhy_$$('[data-quick-filter]').forEach(jhy_chip => jhy_chip.classList.toggle('jhy_is-active', jhy_chip.dataset.quickFilter === 'all'));
      jhy_$('#sortSelect').value = 'recommended';
      jhy_renderResults();
    });
    jhy_$('#mapToggle').addEventListener('click', () => jhy_showToast('地图功能为课程演示入口，正式发布时可接入地图服务'));
    try {
      jhy_hotels = await jhy_apiRequest('/api/hotels');
      jhy_renderResults();
    } catch (jhy_error) {
      jhy_propertyList.innerHTML = '';
      jhy_showToast(jhy_error.message);
    }
  }
  function jhy_amenityIcon(jhy_name) {
    if (/Wi-Fi/i.test(jhy_name)) return 'wifi';
    if (/早餐|餐厅|茶室/.test(jhy_name)) return 'coffee';
    if (/停车/.test(jhy_name)) return 'parking';
    if (/泳池|健身/.test(jhy_name)) return 'compass';
    return 'check';
  }
  async function jhy_loadHotelReviews(jhy_hotelId) {
    const jhy_list = jhy_$('#hotelReviewList');
    const jhy_writeButton = jhy_$('#toggleReviewForm');
    const jhy_form = jhy_$('#hotelReviewForm');
    const jhy_hint = jhy_$('#reviewLoginHint');
    if (!jhy_list) return;
    if (!jhy_authToken()) {
      jhy_list.innerHTML = `<div class="jhy_empty-state">
        <div class="jhy_empty-state__icon">${jhy_icon('lock', 'icon-lg')}</div>
        <h3>登录后查看评价</h3>
        <p>住客评价和订单记录属于登录可见内容。</p>
        <a class="jhy_button jhy_button--blue jhy_button--small" href="login.html">立即登录</a>
      </div>`;
      if (jhy_writeButton) jhy_writeButton.hidden = true;
      if (jhy_form) jhy_form.hidden = true;
      if (jhy_hint) jhy_hint.textContent = '登录后可查看完整评价并发布入住体验。';
      return;
    }
    try {
      const jhy_reviews = await jhy_apiRequest(`/api/reviews?hotelId=${encodeURIComponent(jhy_hotelId)}`);
      jhy_list.innerHTML = jhy_reviews.length ? jhy_reviews.map(jhy_review => `<article class="jhy_admin-entity-card">
            <div class="jhy_admin-entity-card__top">
              <div><h3>${jhy_escapeHTML(jhy_review.name)}</h3><p>${jhy_escapeHTML(jhy_review.tripType)} · ${jhy_escapeHTML(jhy_formatShortDate(jhy_review.date))}</p></div>
              <span class="jhy_score">${jhy_escapeHTML(jhy_review.score)}</span>
            </div>
            <p>${jhy_escapeHTML(jhy_review.content)}</p>
          </article>`).join('') : `<p class="jhy_field-help">这家酒店还没有评价，登录用户可发布第一条评价。</p>`;
      if (jhy_writeButton) jhy_writeButton.hidden = false;
      if (jhy_hint) jhy_hint.textContent = '已登录，可查看或发布评价。';
    } catch (jhy_error) {
      if (jhy_error.status === 401) jhy_clearAuth();
      jhy_list.innerHTML = `<p class="jhy_field-help">${jhy_escapeHTML(jhy_error.message)}</p>`;
      if (jhy_writeButton) jhy_writeButton.hidden = true;
      if (jhy_form) jhy_form.hidden = true;
    }
  }
  async function jhy_initHotelPage() {
    const jhy_query = new URLSearchParams(location.search);
    const jhy_hotelId = jhy_query.get('id') || 'waitan-cloud';
    try {
      const jhy_hotel = await jhy_apiRequest(`/api/hotels/${encodeURIComponent(jhy_hotelId)}`);
      document.title = `${jhy_hotel.name} | JHY 24001011116`;
      const jhy_gallery = jhy_$('#galleryTrack');
      jhy_gallery.innerHTML = jhy_hotel.gallery.map((jhy_image, jhy_index) => `<div class="jhy_gallery-slide"><img src="${jhy_escapeHTML(jhy_image)}" alt="${jhy_escapeHTML(jhy_hotel.name)}图片 ${jhy_index + 1}" ${jhy_index ? 'loading="lazy"' : ''}></div>`).join('');
      jhy_gallery.addEventListener('scroll', () => {
        const jhy_index = Math.round(jhy_gallery.scrollLeft / jhy_gallery.clientWidth);
        jhy_$('#galleryCounter').textContent = `${Math.min(jhy_hotel.gallery.length, jhy_index + 1)} / ${jhy_hotel.gallery.length}`;
      }, {
        passive: true
      });
      jhy_$('#hotelName').textContent = jhy_hotel.name;
      jhy_$('#hotelLocation').textContent = `${jhy_hotel.city} · ${jhy_hotel.district} · ${jhy_hotel.distance}`;
      jhy_$('#hotelDescription').textContent = jhy_hotel.description;
      jhy_$('#hotelScore').textContent = jhy_hotel.rating;
      jhy_$('#hotelRatingLabel').textContent = jhy_hotel.ratingLabel;
      jhy_$('#hotelReviews').textContent = `${jhy_hotel.reviewCount.toLocaleString('zh-CN')} 条住客评价`;
      jhy_$('#hotelDistance').textContent = `${jhy_hotel.distance} · ${jhy_hotel.district}`;
      document.querySelector('.jhy_gallery-slide')?.classList.remove('jhy_skeleton');
      jhy_$('#hotelAmenities').innerHTML = jhy_hotel.amenities.map(jhy_amenity => `<div class="jhy_amenity">${jhy_icon(jhy_amenityIcon(jhy_amenity))}<span>${jhy_escapeHTML(jhy_amenity)}</span></div>`).join('');
      let jhy_selectedRoom = jhy_hotel.rooms[0];
      const jhy_renderRooms = () => {
        jhy_$('#roomList').innerHTML = jhy_hotel.rooms.map(jhy_room => `
          <article class="jhy_room-card ${jhy_selectedRoom?.id === jhy_room.id ? 'jhy_is-selected' : ''}" data-room-id="${jhy_escapeHTML(jhy_room.id)}">
            <div class="jhy_room-card__top">
              <div><h3>${jhy_escapeHTML(jhy_room.name)}</h3><p>${jhy_escapeHTML(jhy_room.beds)} · ${jhy_escapeHTML(jhy_room.size)} · ${jhy_escapeHTML(jhy_room.breakfast)}</p></div>
              <span class="jhy_room-left">仅剩 ${jhy_room.left} 间</span>
            </div>
            <div class="jhy_room-card__bottom">
              <div><small class="jhy_text-muted">每晚含税费</small><strong class="jhy_price">¥${Number(jhy_room.price).toLocaleString('zh-CN')}</strong></div>
              <button class="jhy_room-select" type="button" data-select-room="${jhy_escapeHTML(jhy_room.id)}">${jhy_selectedRoom?.id === jhy_room.id ? '已选择' : '选择'}</button>
            </div>
          </article>
        `).join('');
        jhy_$('#selectedRoomPrice').textContent = `¥${Number(jhy_selectedRoom.price).toLocaleString('zh-CN')}`;
      };
      jhy_renderRooms();
      jhy_$('#roomList').addEventListener('click', jhy_event => {
        const jhy_button = jhy_event.target.closest('[data-select-room]');
        if (!jhy_button) return;
        jhy_selectedRoom = jhy_hotel.rooms.find(jhy_room => jhy_room.id === jhy_button.dataset.selectRoom) || jhy_hotel.rooms[0];
        jhy_renderRooms();
      });
      const jhy_reviewButton = jhy_$('#toggleReviewForm');
      const jhy_reviewForm = jhy_$('#hotelReviewForm');
      jhy_reviewButton?.addEventListener('click', () => {
        jhy_reviewForm.hidden = !jhy_reviewForm.hidden;
        if (!jhy_reviewForm.hidden) {
          jhy_reviewButton.textContent = '收起评价表单';
          jhy_$('#reviewScore').focus();
        } else {
          jhy_reviewButton.textContent = '写评价';
        }
      });
      jhy_reviewForm?.addEventListener('submit', async jhy_event => {
        jhy_event.preventDefault();
        jhy_clearFormMessage(jhy_$('#reviewMessage'));
        const jhy_score = Number(jhy_$('#reviewScore').value);
        const jhy_content = jhy_$('#reviewContent').value.trim();
        if (!Number.isFinite(jhy_score) || jhy_score < 1 || jhy_score > 10 || jhy_content.length < 5) {
          jhy_setFormMessage(jhy_$('#reviewMessage'), '请填写有效评分和至少 5 个字符的评价。');
          return;
        }
        try {
          await jhy_apiRequest('/api/reviews', {
            method: 'POST',
            body: {
              hotelId: jhy_hotel.id,
              score: jhy_score,
              content: jhy_content,
              tripType: jhy_$('#reviewTripType').value
            }
          });
          jhy_reviewForm.reset();
          jhy_reviewForm.hidden = true;
          jhy_reviewButton.textContent = '写评价';
          jhy_showToast('评价已发布');
          await jhy_loadHotelReviews(jhy_hotel.id);
        } catch (jhy_error) {
          jhy_setFormMessage(jhy_$('#reviewMessage'), jhy_error.message);
        }
      });
      const jhy_favorite = jhy_$('[data-favorite-button]');
      jhy_favorite.dataset.favoriteId = jhy_hotel.id;
      jhy_updateFavoriteButtons();
      await jhy_loadHotelReviews(jhy_hotel.id);
      jhy_$('#reserveButton').addEventListener('click', () => {
        const jhy_search = jhy_getSearchState();
        const jhy_params = new URLSearchParams({
          id: jhy_hotel.id,
          room: jhy_selectedRoom.id,
          checkin: jhy_search.checkin,
          checkout: jhy_search.checkout
        });
        location.href = `booking.html?${jhy_params}`;
      });
    } catch (jhy_error) {
      jhy_showToast(jhy_error.message);
    }
  }
  function jhy_renderBookingSummary(jhy_hotel, jhy_room, jhy_state) {
    const jhy_nights = jhy_nightsBetween(jhy_state.checkin, jhy_state.checkout);
    const jhy_subtotal = Number(jhy_room.price) * jhy_nights;
    const jhy_fees = Math.round(jhy_subtotal * .12);
    const jhy_discount = Math.round(jhy_subtotal * .05);
    const jhy_total = jhy_subtotal + jhy_fees - jhy_discount;
    jhy_$('#summaryImage').src = jhy_hotel.image;
    jhy_$('#summaryImage').alt = `${jhy_hotel.name}外观`;
    jhy_$('#summaryTitle').textContent = jhy_hotel.name;
    jhy_$('#summaryRoom').textContent = jhy_room.name;
    jhy_$('#summaryDates').textContent = `${jhy_formatShortDate(jhy_state.checkin)}–${jhy_formatShortDate(jhy_state.checkout)} · ${jhy_nights} 晚 · ${jhy_guestSummary(jhy_state)}`;
    jhy_$('#roomSubtotal').textContent = `¥${jhy_subtotal.toLocaleString('zh-CN')}`;
    jhy_$('#feesTotal').textContent = `¥${jhy_fees.toLocaleString('zh-CN')}`;
    jhy_$('#discountTotal').textContent = `−¥${jhy_discount.toLocaleString('zh-CN')}`;
    jhy_$('#bookingTotal').textContent = `¥${jhy_total.toLocaleString('zh-CN')}`;
    return {
      nights: jhy_nights,
      subtotal: jhy_subtotal,
      fees: jhy_fees,
      discount: jhy_discount,
      total: jhy_total
    };
  }
  async function jhy_initBookingPage() {
    const jhy_form = jhy_$('#bookingForm');
    if (!jhy_form) return;
    const jhy_query = new URLSearchParams(location.search);
    const jhy_hotelId = jhy_query.get('id') || 'waitan-cloud';
    const jhy_state = jhy_getSearchState();
    jhy_state.checkin = jhy_query.get('checkin') || jhy_state.checkin;
    jhy_state.checkout = jhy_query.get('checkout') || jhy_state.checkout;
    let jhy_activeHotel;
    let jhy_activeRoom;
    let jhy_totals;
    try {
      jhy_activeHotel = await jhy_apiRequest(`/api/hotels/${encodeURIComponent(jhy_hotelId)}`);
      jhy_activeRoom = jhy_activeHotel.rooms.find(jhy_room => jhy_room.id === jhy_query.get('room')) || jhy_activeHotel.rooms[0];
      jhy_totals = jhy_renderBookingSummary(jhy_activeHotel, jhy_activeRoom, jhy_state);
    } catch (jhy_error) {
      jhy_showToast(jhy_error.message);
      return;
    }
    const jhy_auth = jhy_getAuth();
    if (jhy_auth?.user?.name) jhy_$('#guestName').value = jhy_auth.user.name;
    if (jhy_auth?.user?.email) jhy_$('#guestEmail').value = jhy_auth.user.email;
    if (jhy_auth?.user?.phone) jhy_$('#guestPhone').value = jhy_auth.user.phone;
    const jhy_request = jhy_$('#specialRequest');
    jhy_request.addEventListener('input', () => {
      jhy_$('[data-request-count]').textContent = String(jhy_request.value.length);
    });
    jhy_form.addEventListener('submit', async jhy_event => {
      jhy_event.preventDefault();
      jhy_clearFormMessage(jhy_$('#bookingMessage'));
      const jhy_name = jhy_$('#guestName').value.trim();
      const jhy_email = jhy_$('#guestEmail').value.trim();
      const jhy_phone = jhy_$('#guestPhone').value.trim();
      const jhy_validName = jhy_setFieldError('guestName', jhy_name.length < 2 || jhy_name.length > 20);
      const jhy_validEmail = jhy_setFieldError('guestEmail', !jhy_validateEmail(jhy_email));
      const jhy_validPhone = jhy_setFieldError('guestPhone', !jhy_validatePhone(jhy_phone));
      const jhy_validTerms = jhy_setFieldError('bookingTerms', !jhy_$('#bookingTerms').checked);
      if (!jhy_validName || !jhy_validEmail || !jhy_validPhone || !jhy_validTerms) {
        jhy_setFormMessage(jhy_$('#bookingMessage'), '请检查标红的必填信息后再提交。');
        jhy_form.querySelector('.jhy_is-invalid')?.focus();
        return;
      }
      const jhy_orderInput = {
        hotelId: jhy_activeHotel.id,
        roomId: jhy_activeRoom.id,
        checkin: jhy_state.checkin,
        checkout: jhy_state.checkout,
        guests: Number(jhy_state.adults || 2) + Number(jhy_state.children || 0),
        guestName: jhy_name,
        email: jhy_email,
        phone: jhy_phone,
        arrivalTime: jhy_$('#arrivalTime').value,
        specialRequest: jhy_request.value.trim()
      };
      try {
        jhy_$('#bookingSubmit').disabled = true;
        const jhy_order = await jhy_apiRequest('/api/orders', {
          method: 'POST',
          body: jhy_orderInput
        });
        jhy_setFormMessage(jhy_$('#bookingMessage'), '预订成功，正在打开确认页…', true);
        window.setTimeout(() => {
          location.href = `confirmation.html?id=${encodeURIComponent(jhy_order.id)}`;
        }, 450);
      } catch (jhy_error) {
        jhy_$('#bookingSubmit').disabled = false;
        if (jhy_error.status === 401) {
          jhy_setFormMessage(jhy_$('#bookingMessage'), '请先登录后再提交订单。');
          window.setTimeout(() => {
            location.href = 'login.html';
          }, 700);
        } else {
          jhy_setFormMessage(jhy_$('#bookingMessage'), jhy_error.message);
        }
      }
    });
  }
  async function jhy_initConfirmationPage() {
    const jhy_query = new URLSearchParams(location.search);
    let jhy_order = null;
    try {
      if (jhy_query.get('id')) {
        jhy_order = await jhy_apiRequest(`/api/orders/${encodeURIComponent(jhy_query.get('id'))}`);
      } else {
        const jhy_orders = await jhy_apiRequest('/api/orders');
        jhy_order = jhy_orders[0] || null;
      }
    } catch (jhy_error) {
      if (jhy_error.status === 401) {
        jhy_showToast('请登录后查看订单');
        location.href = 'login.html';
        return;
      }
      jhy_showToast(jhy_error.message);
    }
    if (!jhy_order) {
      jhy_showToast('没有找到确认订单');
      return;
    }
    jhy_$('#bookingNumber').textContent = jhy_order.id;
    jhy_$('#confirmedImage').src = jhy_order.image;
    jhy_$('#confirmedImage').alt = `${jhy_order.hotelName}外观`;
    jhy_$('#confirmedHotelTitle').textContent = jhy_order.hotelName;
    jhy_$('#confirmedRoom').textContent = jhy_order.room;
    jhy_$('#confirmedCity').textContent = jhy_order.city;
    jhy_$('#confirmedCheckin').textContent = jhy_formatDate(jhy_order.checkin);
    jhy_$('#confirmedCheckout').textContent = jhy_formatDate(jhy_order.checkout);
    jhy_$('#confirmedGuest').textContent = jhy_order.guestName || `${jhy_order.guests} 位住客`;
    jhy_$('#confirmedTotal').textContent = `¥${Number(jhy_order.total).toLocaleString('zh-CN')}`;
    jhy_$('#confirmedArrival').textContent = jhy_order.arrivalTime || '16:00–18:00';
  }
  function jhy_tripCard(jhy_order) {
    const jhy_labels = {
      upcoming: '即将入住',
      completed: '已完成',
      cancelled: '已取消'
    };
    const jhy_action = jhy_order.status === 'upcoming' ? `<a class="jhy_button jhy_button--small jhy_button--secondary" href="hotel-detail.html?id=${encodeURIComponent(jhy_order.hotelId)}">查看住宿</a><button class="jhy_button jhy_button--small jhy_button--danger" type="button" data-cancel-order="${jhy_escapeHTML(jhy_order.id)}">取消订单</button>` : jhy_order.status === 'completed' ? `<a class="jhy_button jhy_button--small jhy_button--secondary" href="hotel-detail.html?id=${encodeURIComponent(jhy_order.hotelId)}">再次预订</a>` : `<a class="jhy_button jhy_button--small jhy_button--secondary" href="hotel-detail.html?id=${encodeURIComponent(jhy_order.hotelId)}">再次探索</a>`;
    return `<article class="jhy_trip-card">
      <div class="jhy_trip-card__media">
        <img src="${jhy_escapeHTML(jhy_order.image)}" alt="${jhy_escapeHTML(jhy_order.hotelName)}外观" loading="lazy">
        <span class="jhy_trip-status ${jhy_order.status === 'cancelled' ? 'jhy_trip-status--cancelled' : ''}">${jhy_labels[jhy_order.status] || jhy_order.status}</span>
      </div>
      <div class="jhy_trip-card__body">
        <h2>${jhy_escapeHTML(jhy_order.hotelName)}</h2>
        <p>${jhy_escapeHTML(jhy_order.city)} · ${jhy_escapeHTML(jhy_order.room)}</p>
        <p>${jhy_formatDate(jhy_order.checkin)} → ${jhy_formatDate(jhy_order.checkout)}</p>
        <div class="jhy_trip-card__actions">
          <strong>¥${Number(jhy_order.total).toLocaleString('zh-CN')}</strong>
          <div class="jhy_topbar-row">${jhy_action}</div>
        </div>
      </div>
    </article>`;
  }
  async function jhy_initTripsPage() {
    const jhy_list = jhy_$('#tripList');
    if (!jhy_list) return;
    let jhy_activeFilter = 'all';
    let jhy_trips = [];
    const jhy_renderTrips = () => {
      const jhy_filtered = jhy_activeFilter === 'all' ? jhy_trips : jhy_trips.filter(jhy_trip => jhy_trip.status === jhy_activeFilter);
      jhy_list.innerHTML = jhy_filtered.map(jhy_tripCard).join('');
      jhy_$('#tripEmpty').hidden = jhy_filtered.length > 0;
    };
    jhy_$$('[data-trip-filter]').forEach(jhy_button => {
      jhy_button.addEventListener('click', () => {
        jhy_activeFilter = jhy_button.dataset.tripFilter;
        jhy_$$('[data-trip-filter]').forEach(jhy_item => {
          jhy_item.classList.toggle('jhy_is-active', jhy_item === jhy_button);
          jhy_item.setAttribute('aria-selected', String(jhy_item === jhy_button));
        });
        jhy_renderTrips();
      });
    });
    jhy_list.addEventListener('click', async jhy_event => {
      const jhy_cancel = jhy_event.target.closest('[data-cancel-order]');
      if (!jhy_cancel) return;
      const jhy_orderId = jhy_cancel.dataset.cancelOrder;
      if (!window.confirm('确认取消这笔演示订单吗？')) return;
      jhy_cancel.disabled = true;
      try {
        const jhy_updated = await jhy_apiRequest(`/api/orders/${encodeURIComponent(jhy_orderId)}/status`, {
          method: 'PATCH',
          body: {
            status: 'cancelled'
          }
        });
        jhy_trips = jhy_trips.map(jhy_trip => jhy_trip.id === jhy_orderId ? jhy_updated : jhy_trip);
        jhy_renderTrips();
        jhy_showToast('订单已取消，可在“已取消”中查看');
      } catch (jhy_error) {
        jhy_cancel.disabled = false;
        jhy_showToast(jhy_error.message);
      }
    });
    try {
      jhy_trips = await jhy_apiRequest('/api/orders');
      jhy_renderTrips();
    } catch (jhy_error) {
      if (jhy_error.status === 401) {
        jhy_list.innerHTML = `<div class="jhy_empty-state">
          <div class="jhy_empty-state__icon">${jhy_icon('lock', 'icon-lg')}</div>
          <h2>登录后查看行程</h2>
          <p>订单由服务器数据库保存，需要登录才能访问。</p>
          <a class="jhy_button jhy_button--blue" href="login.html">立即登录</a>
        </div>`;
        jhy_$('#tripEmpty').hidden = true;
      } else {
        jhy_showToast(jhy_error.message);
      }
    }
  }
  async function jhy_initAccountPage() {
    try {
      const jhy_summary = await jhy_apiRequest('/api/account/summary');
      jhy_$('#accountTrips').textContent = String(jhy_summary.orderCount);
      jhy_$('#accountFavorites').textContent = String(jhy_summary.favoriteCount);
      jhy_$('.jhy_account-user h1').textContent = jhy_summary.user.name;
      jhy_$('.jhy_account-user p').textContent = `尊享会员 · ${jhy_summary.user.email}`;
      jhy_$('.jhy_account-avatar').textContent = jhy_summary.user.initials;
      jhy_$('[data-admin-entry]').hidden = jhy_summary.user.role !== 'admin';
    } catch (jhy_error) {
      jhy_$('#accountTrips').textContent = '—';
      jhy_$('#accountFavorites').textContent = '—';
      jhy_$('.jhy_account-user h1').textContent = '访客';
      jhy_$('.jhy_account-user p').textContent = '登录后可查看订单、评价与收藏';
      jhy_$('.jhy_account-avatar').textContent = '登录';
      jhy_$('[data-admin-entry]').hidden = true;
      if (jhy_error.status !== 401) jhy_showToast(jhy_error.message);
    }
    jhy_$$('[data-account-tab]').forEach(jhy_tab => {
      jhy_tab.addEventListener('click', () => {
        jhy_$$('[data-account-tab]').forEach(jhy_item => {
          jhy_item.classList.toggle('jhy_is-active', jhy_item === jhy_tab);
          jhy_item.setAttribute('aria-selected', String(jhy_item === jhy_tab));
        });
        jhy_$$('[data-account-panel]').forEach(jhy_panel => {
          jhy_panel.hidden = jhy_panel.dataset.accountPanel !== jhy_tab.dataset.accountTab;
        });
      });
    });
    const jhy_preferences = jhy_readStorage(jhy_STORAGE.preferences, {
      smokeFree: true,
      priceAlert: false
    });
    jhy_$$('[data-preference]').forEach(jhy_input => {
      jhy_input.checked = Boolean(jhy_preferences[jhy_input.dataset.preference]);
      jhy_input.addEventListener('change', () => {
        jhy_preferences[jhy_input.dataset.preference] = jhy_input.checked;
        jhy_writeStorage(jhy_STORAGE.preferences, jhy_preferences);
        jhy_showToast('旅行偏好已保存');
      });
    });
    jhy_$('[data-save-security]')?.addEventListener('click', () => jhy_showToast('安全信息已在本地保存'));
    jhy_$('[data-logout]')?.addEventListener('click', async () => {
      try {
        if (jhy_authToken()) await jhy_apiRequest('/api/auth/logout', {
          method: 'DELETE'
        });
      } catch {
        // Local logout still clears stale client sessions.
      }
      jhy_clearAuth();
      jhy_showToast('已退出账户');
      window.setTimeout(() => {
        location.href = 'login.html';
      }, 450);
    });
  }
  function jhy_v2_cityPhoto(jhy_name, jhy_fallback = '') {
    const jhy_photos = {
      首尔: 'images/jhy_home_seoul.jpg',
      东京: 'images/jhy_home_tokyo.jpg',
      上海: 'images/jhy_home_shanghai.jpg',
      大连: 'images/jhy_home_dalian.jpg',
      济州岛: 'images/jhy_home_promo.jpg'
    };
    return jhy_photos[jhy_name] || jhy_fallback || 'images/hero-shanghai.svg';
  }
  function jhy_v2_sortDestinations(jhy_destinations) {
    const jhy_priority = ['首尔', '东京', '上海', '大连', '成都', '杭州', '三亚', '西安', '北京', '广州', '厦门'];
    return [...jhy_destinations].sort((jhy_a, jhy_b) => {
      const jhy_aIndex = jhy_priority.indexOf(jhy_a.name);
      const jhy_bIndex = jhy_priority.indexOf(jhy_b.name);
      return (jhy_aIndex < 0 ? 99 : jhy_aIndex) - (jhy_bIndex < 0 ? 99 : jhy_bIndex);
    });
  }
  function jhy_v2_score(jhy_value) {
    return Number(jhy_value || 0).toFixed(1).replace(/\.0$/, '');
  }
  function jhy_v2_weekdayDate(jhy_value) {
    return jhy_formatDate(jhy_value, true).replace('周', ' 周');
  }
  function jhy_v2_dateMeta(jhy_state) {
    return `${jhy_formatShortDate(jhy_state.checkin)} - ${jhy_formatShortDate(jhy_state.checkout)} (${jhy_nightsBetween(jhy_state.checkin, jhy_state.checkout)}晚)`;
  }
  function jhy_v2_guestMeta(jhy_state) {
    const jhy_children = Number(jhy_state.children || 0);
    return jhy_children > 0
      ? `${jhy_state.adults}位成人 · ${jhy_children}名儿童`
      : `${jhy_state.adults}位成人`;
  }
  function jhy_v2_shortStayText(jhy_state) {
    const jhy_start = jhy_fromISODate(jhy_state.checkin);
    const jhy_end = jhy_fromISODate(jhy_state.checkout);
    if (!jhy_start || !jhy_end) return '选择日期';
    const jhy_startMonth = jhy_start.getMonth() + 1;
    const jhy_endMonth = jhy_end.getMonth() + 1;
    const jhy_dates = jhy_startMonth === jhy_endMonth
      ? `${jhy_start.getDate()}–${jhy_end.getDate()} ${jhy_endMonth}月`
      : `${jhy_startMonth}月${jhy_start.getDate()}日–${jhy_endMonth}月${jhy_end.getDate()}日`;
    return `${jhy_dates}, ${Number(jhy_state.adults || 2) + Number(jhy_state.children || 0)}位成人`;
  }
  function jhy_v2_resultCard(jhy_hotel, jhy_state) {
    const jhy_saved = jhy_isFavorite(jhy_hotel.id);
    const jhy_original = Number(jhy_hotel.originalPrice || 0) > Number(jhy_hotel.price || 0)
      ? `<s>¥${Number(jhy_hotel.originalPrice).toLocaleString('zh-CN')}</s>`
      : '';
    const jhy_room = jhy_hotel.rooms?.[0] || {};
    const jhy_checks = [];
    if (jhy_hotel.tags?.includes('免费取消')) jhy_checks.push('免费取消');
    if (jhy_hotel.tags?.some(jhy_tag => jhy_tag.includes('早餐')) || jhy_room.breakfast?.includes('含')) jhy_checks.push('含早餐');
    if (!jhy_hotel.tags?.includes('免费取消')) jhy_checks.push('无需预付');
    if (!jhy_checks.length) jhy_checks.push('即时确认');
    const jhy_hasBreakfast = jhy_checks.includes('含早餐');
    const jhy_nights = jhy_nightsBetween(jhy_state.checkin, jhy_state.checkout);
    const jhy_guests = Number(jhy_state.adults || 2) + Number(jhy_state.children || 0);
    const jhy_left = Number(jhy_room.left ?? jhy_room.leftCount ?? 3);
    const jhy_beds = jhy_room.beds || `${jhy_hotel.type} · ${jhy_hotel.stars} 星`;
    const jhy_locationText = jhy_hotel.id === 'atour-hongqiao'
      ? '长宁区 · 水城路555号'
      : `${jhy_hotel.district} · ${jhy_hotel.distance}`;
    return `<article class="jhy_v2_result-card jhy_v2_result-card--booking" data-hotel-id="${jhy_escapeHTML(jhy_hotel.id)}">
      <div class="jhy_v2_result-card__media">
        <a href="hotel-detail.html?id=${encodeURIComponent(jhy_hotel.id)}" aria-label="查看${jhy_escapeHTML(jhy_hotel.name)}">
          <img src="${jhy_escapeHTML(jhy_hotel.image)}" alt="${jhy_escapeHTML(jhy_hotel.name)}外观" loading="lazy">
        </a>
        ${jhy_hasBreakfast ? '<span class="jhy_v2_result-ribbon">含早餐</span>' : ''}
      </div>
      <div class="jhy_v2_result-card__body">
        <div class="jhy_v2_result-card__title-row">
          <h2><a href="hotel-detail.html?id=${encodeURIComponent(jhy_hotel.id)}">${jhy_escapeHTML(jhy_hotel.name)}</a></h2>
          <button class="jhy_v2_heartbtn ${jhy_saved ? 'jhy_is-saved' : ''}" type="button" data-favorite-id="${jhy_escapeHTML(jhy_hotel.id)}" aria-label="${jhy_saved ? '取消收藏酒店' : '收藏酒店'}" aria-pressed="${jhy_saved}">
            ${jhy_icon(jhy_saved ? 'heart-solid' : 'heart')}
          </button>
        </div>
        <div class="jhy_v2_result-stars">
          <span class="jhy_v2_diamonds" aria-label="${jhy_hotel.stars}星酒店">${'◆'.repeat(Math.max(1, Number(jhy_hotel.stars || 1)))}</span>
          <span class="jhy_v2_likebadge" aria-label="住客推荐">👍 +</span>
          <span class="jhy_v2_genius">Genius</span>
        </div>
        <div class="jhy_v2_ratingline">
          <span class="jhy_v2_score">${jhy_v2_score(jhy_hotel.rating)}</span>
          <strong>${jhy_escapeHTML(jhy_hotel.ratingLabel)}</strong>
          <small>· ${Number(jhy_hotel.reviewCount).toLocaleString('zh-CN')}条点评</small>
        </div>
        <div class="jhy_v2_result-location">
          ${jhy_icon('pin')}
          <span>${jhy_escapeHTML(jhy_locationText)}</span>
        </div>
        <div class="jhy_v2_result-room">
          <strong>${jhy_escapeHTML(jhy_beds)}</strong>
          <span>${jhy_escapeHTML(jhy_room.name || jhy_hotel.type)}</span>
        </div>
        <ul class="jhy_v2_result-checks">
          ${jhy_checks.slice(0, 2).map(jhy_text => `<li><span>✓</span>${jhy_escapeHTML(jhy_text)}</li>`).join('')}
        </ul>
        <p class="jhy_v2_result-scarcity">该价格仅剩${Math.max(1, jhy_left)}间客房</p>
        <div class="jhy_v2_result-pricebox">
          <span class="jhy_v2_result-price-label">${jhy_guests}位成人入住${jhy_nights}晚的价格</span>
          <div class="jhy_v2_result-price-main">${jhy_original}<strong>¥${Number(jhy_hotel.price).toLocaleString('zh-CN')}</strong></div>
          <small>含税费及其他费用</small>
          <a class="jhy_v2_result-cta" href="hotel-detail.html?id=${encodeURIComponent(jhy_hotel.id)}">选择客房</a>
        </div>
      </div>
    </article>`;
  }
  function jhy_v2_dealCard(jhy_hotel) {
    const jhy_saved = jhy_isFavorite(jhy_hotel.id);
    const jhy_original = Number(jhy_hotel.originalPrice || 0) > Number(jhy_hotel.price || 0)
      ? `<s>¥${Number(jhy_hotel.originalPrice).toLocaleString('zh-CN')}</s>`
      : '';
    return `<article class="jhy_v2_deal-card jhy_v2_carousel-card" data-carousel-label="${jhy_escapeHTML(jhy_hotel.name)}">
      <div class="jhy_v2_deal-card__image">
        <a href="hotel-detail.html?id=${encodeURIComponent(jhy_hotel.id)}" aria-label="查看${jhy_escapeHTML(jhy_hotel.name)}">
          <img src="${jhy_escapeHTML(jhy_hotel.image)}" alt="${jhy_escapeHTML(jhy_hotel.name)}外观" loading="lazy">
        </a>
        <button class="jhy_v2_heartbtn jhy_v2_deal-heart ${jhy_saved ? 'jhy_is-saved' : ''}" type="button" data-favorite-id="${jhy_escapeHTML(jhy_hotel.id)}" aria-label="${jhy_saved ? '取消收藏酒店' : '收藏酒店'}" aria-pressed="${jhy_saved}">
          ${jhy_icon(jhy_saved ? 'heart-solid' : 'heart')}
        </button>
      </div>
      <div class="jhy_v2_deal-card__body">
        <span class="jhy_v2_smalllabel">酒店 <span class="jhy_v2_genius">Genius</span></span>
        <h3><a href="hotel-detail.html?id=${encodeURIComponent(jhy_hotel.id)}">${jhy_escapeHTML(jhy_hotel.name)}</a></h3>
        <div class="jhy_v2_ratingline">
          <span class="jhy_v2_score">${Number(jhy_hotel.rating).toFixed(1)}</span>
          <span>${jhy_escapeHTML(jhy_hotel.ratingLabel)} · ${Number(jhy_hotel.reviewCount).toLocaleString('zh-CN')}条住客点评</span>
        </div>
        <div class="jhy_v2_deal-location">
          ${jhy_icon('pin')}
          <span>${jhy_escapeHTML(jhy_hotel.city)}</span>
        </div>
        <span class="jhy_v2_mobileoffer">手机专享价</span>
        <div class="jhy_v2_price">
          ${jhy_original}<strong>¥${Number(jhy_hotel.price).toLocaleString('zh-CN')}</strong>
          <small>含税费及其他费用</small>
          <small class="jhy_v2_free">✓ 免费取消</small>
        </div>
      </div>
    </article>`;
  }
  function jhy_v2_inspirationCategory(jhy_city) {
    if (['三亚', '厦门', '杭州'].includes(jhy_city.name)) return 'coast';
    if (['成都', '广州'].includes(jhy_city.name)) return 'food';
    return 'city';
  }
  function jhy_v2_inspirationCard(jhy_city, jhy_index) {
    const jhy_count = Number(jhy_city.count || 0).toLocaleString('zh-CN');
    return `<button class="jhy_v2_city-card ${jhy_index === 0 ? 'jhy_is-active' : ''}" type="button" data-inspiration-city="${jhy_escapeHTML(jhy_city.name)}" data-inspiration-index="${jhy_index}" aria-label="探索${jhy_escapeHTML(jhy_city.name)}住宿">
      <img src="${jhy_v2_cityPhoto(jhy_city.name, jhy_city.image)}" alt="${jhy_escapeHTML(jhy_city.name)}目的地" loading="lazy">
      <span class="jhy_v2_city-card__tag">${jhy_escapeHTML(jhy_city.tag || '目的地灵感')}</span>
      <span class="jhy_v2_city-card__copy">
        <strong>${jhy_escapeHTML(jhy_city.name)}</strong>
        <small>${jhy_escapeHTML(jhy_city.subtitle || '发现值得停留的住宿')}</small>
        <em>探索 ${jhy_count} 家住宿 →</em>
      </span>
    </button>`;
  }
  function jhy_initInspirationV2(jhy_cities, jhy_state) {
    const jhy_track = jhy_$('#homeInspiration');
    if (!jhy_track) return;
    const jhy_tabs = jhy_$$('[data-inspiration-tab]');
    const jhy_prev = jhy_$('#inspirationPrev');
    const jhy_next = jhy_$('#inspirationNext');
    const jhy_dots = jhy_$('#inspirationDots');
    const jhy_status = jhy_$('#inspirationStatus');
    let jhy_filter = 'all';
    let jhy_items = [];
    let jhy_activeIndex = 0;
    const jhy_query = new URLSearchParams({
      checkin: jhy_state.checkin,
      checkout: jhy_state.checkout,
      adults: String(jhy_state.adults),
      children: String(jhy_state.children),
      rooms: String(jhy_state.rooms)
    });
    const jhy_cardStep = () => {
      const jhy_first = jhy_$('.jhy_v2_city-card', jhy_track);
      return jhy_first ? jhy_first.offsetWidth + 12 : 224;
    };
    const jhy_updateArrows = () => {
      const jhy_max = Math.max(0, jhy_track.scrollWidth - jhy_track.clientWidth);
      if (jhy_prev) jhy_prev.disabled = jhy_track.scrollLeft <= 3;
      if (jhy_next) jhy_next.disabled = jhy_track.scrollLeft >= jhy_max - 3 || jhy_items.length <= 1;
    };
    const jhy_setActive = (jhy_index, jhy_scroll = false) => {
      if (!jhy_items.length) return;
      jhy_activeIndex = Math.max(0, Math.min(jhy_items.length - 1, jhy_index));
      jhy_$$('.jhy_v2_city-card', jhy_track).forEach((jhy_card, jhy_cardIndex) => {
        jhy_card.classList.toggle('jhy_is-active', jhy_cardIndex === jhy_activeIndex);
      });
      jhy_$$('.jhy_v2_inspiration-dot', jhy_dots || document).forEach((jhy_dot, jhy_dotIndex) => {
        jhy_dot.classList.toggle('jhy_is-active', jhy_dotIndex === jhy_activeIndex);
      });
      const jhy_city = jhy_items[jhy_activeIndex];
      if (jhy_status && jhy_city) {
        jhy_status.textContent = `${jhy_city.name} · ${Number(jhy_city.count || 0).toLocaleString('zh-CN')} 家住宿 · 点击卡片搜索`;
      }
      if (jhy_scroll) {
        jhy_track.scrollTo({ left: jhy_activeIndex * jhy_cardStep(), behavior: 'smooth' });
      }
      jhy_updateArrows();
    };
    const jhy_renderDots = () => {
      if (!jhy_dots) return;
      jhy_dots.innerHTML = jhy_items.map((jhy_city, jhy_index) => `<span class="jhy_v2_inspiration-dot ${jhy_index === jhy_activeIndex ? 'jhy_is-active' : ''}"></span>`).join('');
    };
    const jhy_render = () => {
      jhy_items = jhy_filter === 'all'
        ? jhy_cities
        : jhy_cities.filter(jhy_city => jhy_v2_inspirationCategory(jhy_city) === jhy_filter);
      jhy_activeIndex = 0;
      jhy_track.innerHTML = jhy_items.length
        ? jhy_items.map(jhy_v2_inspirationCard).join('')
        : '<p class="jhy_v2_loading">这个分类暂时没有目的地</p>';
      jhy_renderDots();
      jhy_track.scrollLeft = 0;
      window.requestAnimationFrame(() => jhy_setActive(0));
    };
    jhy_tabs.forEach(jhy_tab => {
      jhy_tab.addEventListener('click', () => {
        jhy_filter = jhy_tab.dataset.inspirationTab || 'all';
        jhy_tabs.forEach(jhy_item => {
          const jhy_active = jhy_item === jhy_tab;
          jhy_item.classList.toggle('jhy_is-active', jhy_active);
          jhy_item.setAttribute('aria-selected', String(jhy_active));
        });
        jhy_render();
      });
    });
    jhy_prev?.addEventListener('click', () => jhy_setActive(jhy_activeIndex - 1, true));
    jhy_next?.addEventListener('click', () => jhy_setActive(jhy_activeIndex + 1, true));
    jhy_track.addEventListener('scroll', () => {
      const jhy_nextIndex = Math.round(jhy_track.scrollLeft / jhy_cardStep());
      if (jhy_nextIndex !== jhy_activeIndex) jhy_setActive(jhy_nextIndex);
      else jhy_updateArrows();
    }, { passive: true });
    jhy_track.addEventListener('click', jhy_event => {
      const jhy_card = jhy_event.target.closest('[data-inspiration-city]');
      if (!jhy_card) return;
      const jhy_cityName = jhy_card.dataset.inspirationCity;
      const jhy_city = jhy_items.find(jhy_item => jhy_item.name === jhy_cityName);
      if (!jhy_city) return;
      jhy_setActive(Number(jhy_card.dataset.inspirationIndex || 0));
      jhy_saveSearchState({ ...jhy_state, destination: jhy_city.name });
      jhy_query.set('destination', jhy_city.name);
      jhy_card.classList.add('jhy_is-selecting');
      window.setTimeout(() => {
        location.href = `search.html?${jhy_query}`;
      }, 120);
    });
    jhy_render();
  }
  function jhy_initCarouselV2(jhy_config) {
    const jhy_track = jhy_$(jhy_config.track);
    if (!jhy_track) return;
    const jhy_previousController = jhy_v2_carouselControllers.get(jhy_track);
    if (jhy_previousController) jhy_previousController.abort();
    const jhy_controller = new AbortController();
    jhy_v2_carouselControllers.set(jhy_track, jhy_controller);
    const jhy_signal = jhy_controller.signal;
    const jhy_prev = jhy_config.prev ? jhy_$(jhy_config.prev) : null;
    const jhy_next = jhy_config.next ? jhy_$(jhy_config.next) : null;
    const jhy_dots = jhy_config.dots ? jhy_$(jhy_config.dots) : null;
    const jhy_status = jhy_config.status ? jhy_$(jhy_config.status) : null;
    const jhy_cards = () => jhy_$$(jhy_config.cardSelector, jhy_track);
    const jhy_cardStep = () => {
      const jhy_first = jhy_cards()[0];
      if (!jhy_first) return 0;
      const jhy_style = window.getComputedStyle(jhy_track);
      const jhy_gap = Number.parseFloat(jhy_style.columnGap || jhy_style.gap || '0') || 0;
      return jhy_first.getBoundingClientRect().width + jhy_gap;
    };
    let jhy_activeIndex = 0;
    const jhy_updateArrows = () => {
      const jhy_list = jhy_cards();
      const jhy_max = Math.max(0, jhy_track.scrollWidth - jhy_track.clientWidth);
      if (jhy_prev) jhy_prev.disabled = jhy_track.scrollLeft <= 3 || jhy_list.length <= 1;
      if (jhy_next) jhy_next.disabled = jhy_track.scrollLeft >= jhy_max - 3 || jhy_list.length <= 1;
    };
    const jhy_updateMeta = () => {
      const jhy_list = jhy_cards();
      if (jhy_dots) {
        jhy_dots.innerHTML = jhy_list.map((jhy_card, jhy_index) => `<span class="jhy_v2_inspiration-dot ${jhy_index === jhy_activeIndex ? 'jhy_is-active' : ''}"></span>`).join('');
      }
      if (jhy_status) {
        const jhy_card = jhy_list[jhy_activeIndex];
        const jhy_label = jhy_card?.dataset.carouselLabel || jhy_card?.querySelector('strong, h3')?.textContent.trim() || '';
        jhy_status.textContent = jhy_list.length && jhy_label
          ? `${jhy_activeIndex + 1}/${jhy_list.length} · ${jhy_label}`
          : (jhy_config.emptyText || '');
      }
    };
    const jhy_setActive = (jhy_index, jhy_scroll = false) => {
      const jhy_list = jhy_cards();
      if (!jhy_list.length) {
        jhy_activeIndex = 0;
        jhy_updateMeta();
        jhy_updateArrows();
        return;
      }
      jhy_activeIndex = Math.max(0, Math.min(jhy_list.length - 1, jhy_index));
      jhy_list.forEach((jhy_card, jhy_cardIndex) => {
        jhy_card.classList.toggle('jhy_is-active', jhy_cardIndex === jhy_activeIndex);
      });
      if (jhy_scroll) {
        jhy_track.scrollTo({ left: jhy_activeIndex * jhy_cardStep(), behavior: 'smooth' });
      }
      jhy_updateMeta();
      jhy_updateArrows();
    };
    jhy_prev?.addEventListener('click', () => jhy_setActive(jhy_activeIndex - 1, true), { signal: jhy_signal });
    jhy_next?.addEventListener('click', () => jhy_setActive(jhy_activeIndex + 1, true), { signal: jhy_signal });
    jhy_track.addEventListener('scroll', () => {
      const jhy_step = jhy_cardStep();
      if (!jhy_step) return;
      const jhy_nextIndex = Math.round(jhy_track.scrollLeft / jhy_step);
      if (jhy_nextIndex !== jhy_activeIndex) jhy_setActive(jhy_nextIndex);
      else jhy_updateArrows();
    }, { passive: true, signal: jhy_signal });
    window.requestAnimationFrame(() => jhy_setActive(0));
  }
  function jhy_refreshPromoButtonsV2() {
    const jhy_claimed = jhy_readStorage('jhy_v2_claimed_promos', []);
    jhy_$$('[data-promo-claim]').forEach(jhy_button => {
      if (!jhy_button.dataset.promoDefault) jhy_button.dataset.promoDefault = jhy_button.textContent.trim();
      const jhy_isClaimed = jhy_claimed.includes(jhy_button.dataset.promoClaim);
      jhy_button.classList.toggle('jhy_is-claimed', jhy_isClaimed);
      jhy_button.textContent = jhy_isClaimed ? '已领取 · 去使用' : jhy_button.dataset.promoDefault;
    });
  }
  function jhy_initPromoInteractionsV2() {
    const jhy_track = jhy_$('#homePromos');
    if (!jhy_track) return;
    jhy_refreshPromoButtonsV2();
    jhy_track.addEventListener('click', jhy_event => {
      const jhy_button = jhy_event.target.closest('[data-promo-claim]');
      if (!jhy_button) return;
      const jhy_promoId = jhy_button.dataset.promoClaim;
      const jhy_claimed = jhy_readStorage('jhy_v2_claimed_promos', []);
      if (!jhy_claimed.includes(jhy_promoId)) {
        jhy_writeStorage('jhy_v2_claimed_promos', [...jhy_claimed, jhy_promoId]);
        jhy_refreshPromoButtonsV2();
      }
      const jhy_state = jhy_getSearchState();
      const jhy_params = new URLSearchParams({
        destination: jhy_button.dataset.promoDestination || '上海',
        checkin: jhy_state.checkin,
        checkout: jhy_state.checkout,
        adults: String(jhy_state.adults),
        children: String(jhy_state.children),
        rooms: String(jhy_state.rooms),
        promo: jhy_promoId
      });
      jhy_showToast(`已领取：${jhy_button.dataset.promoLabel || '特惠活动'}`);
      window.setTimeout(() => {
        location.href = `search.html?${jhy_params}`;
      }, 260);
    });
  }
  function jhy_initPersonalizationV2(jhy_onSave) {
    const jhy_toggle = jhy_$('#personalizeToggle');
    const jhy_panel = jhy_$('#personalizePanel');
    const jhy_summary = jhy_$('#personalizeSummary');
    const jhy_save = jhy_$('#personalizeSave');
    const jhy_inputs = jhy_$$('[data-personalization-key]');
    if (!jhy_toggle || !jhy_panel || !jhy_inputs.length) return;
    const jhy_storageKey = 'jhy_v2_personalization';
    const jhy_preferences = {
      freeCancel: false,
      priceAlert: false,
      highRated: false,
      ...jhy_readStorage(jhy_storageKey, {})
    };
    const jhy_updateSummary = () => {
      const jhy_selected = jhy_inputs.filter(jhy_input => jhy_input.checked).length;
      if (jhy_summary) {
        jhy_summary.textContent = jhy_selected > 0
          ? `管理个性化推荐（已选择 ${jhy_selected} 项）`
          : '管理个性化推荐';
      }
    };
    jhy_inputs.forEach(jhy_input => {
      jhy_input.checked = Boolean(jhy_preferences[jhy_input.dataset.personalizationKey]);
      jhy_input.addEventListener('change', jhy_updateSummary);
    });
    jhy_updateSummary();
    jhy_toggle.addEventListener('click', () => {
      const jhy_open = jhy_panel.hidden;
      jhy_panel.hidden = !jhy_open;
      jhy_toggle.setAttribute('aria-expanded', String(jhy_open));
      if (jhy_open) jhy_panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    jhy_save?.addEventListener('click', () => {
      const jhy_next = {};
      jhy_inputs.forEach(jhy_input => {
        jhy_next[jhy_input.dataset.personalizationKey] = jhy_input.checked;
      });
      jhy_writeStorage(jhy_storageKey, jhy_next);
      jhy_panel.hidden = true;
      jhy_toggle.setAttribute('aria-expanded', 'false');
      jhy_updateSummary();
      jhy_showToast('个性化推荐已更新');
      jhy_onSave?.();
    });
  }
  function jhy_renderHomeV2(jhy_homeData) {
    const jhy_state = jhy_getSearchState();
    const jhy_auth = jhy_getAuth();
    const jhy_destinations = jhy_v2_sortDestinations(jhy_homeData.destinations || []);
    const jhy_recent = jhy_$('#homeRecent');
    if (jhy_recent) {
      const jhy_leadCities = ['上海', '首尔', '东京']
        .map(jhy_name => jhy_destinations.find(jhy_destination => jhy_destination.name === jhy_name))
        .filter(Boolean);
      const jhy_recentItems = jhy_leadCities.length ? jhy_leadCities : jhy_destinations.slice(0, 3);
      const jhy_hiddenRecent = jhy_readStorage('jhy_v2_recent_hidden', []);
      const jhy_visibleRecent = jhy_recentItems.filter(jhy_city => !jhy_hiddenRecent.includes(jhy_city.name));
      const jhy_queryBase = `checkin=${encodeURIComponent(jhy_state.checkin)}&checkout=${encodeURIComponent(jhy_state.checkout)}&adults=${jhy_state.adults}&children=${jhy_state.children}&rooms=${jhy_state.rooms}`;
      jhy_recent.innerHTML = jhy_visibleRecent.length
        ? jhy_visibleRecent.map(jhy_city => `
          <article class="jhy_v2_recent jhy_v2_carousel-card" data-carousel-label="${jhy_escapeHTML(jhy_city.name)}">
            <a class="jhy_v2_recent__link" href="search.html?destination=${encodeURIComponent(jhy_city.name)}&${jhy_queryBase}">
              <img src="${jhy_v2_cityPhoto(jhy_city.name, jhy_city.image)}" alt="${jhy_escapeHTML(jhy_city.name)}目的地" loading="lazy">
              <span>
                <strong>${jhy_escapeHTML(jhy_city.name)}</strong>
                <small>${jhy_v2_shortStayText(jhy_state)}</small>
              </span>
            </a>
            <button class="jhy_v2_recent__remove" type="button" data-recent-remove="${jhy_escapeHTML(jhy_city.name)}" aria-label="隐藏${jhy_escapeHTML(jhy_city.name)}最近搜索">×</button>
          </article>
        `).join('')
        : '<button class="jhy_v2_recent-restore" type="button" data-recent-restore>恢复最近搜索</button>';
    }
    const jhy_bannerMeta = jhy_$('#homeBannerMeta');
    if (jhy_bannerMeta) jhy_bannerMeta.textContent = jhy_v2_shortStayText(jhy_state);
    const jhy_memberCopy = jhy_$('#homeMemberCopy');
    if (jhy_memberCopy) {
      jhy_memberCopy.textContent = jhy_auth?.user
        ? `${jhy_auth.user.name.slice(0, 1)}，你是我们会员奖励计划的Genius 1级会员`
        : '登录后加入会员奖励计划，享受专属优惠。';
    }
    const jhy_inspiration = jhy_$('#homeInspiration');
    if (jhy_inspiration) {
      for (const jhy_extra of [
        { id: 'seoul', name: '首尔', image: 'images/jhy_home_seoul.jpg' },
        { id: 'tokyo', name: '东京', image: 'images/jhy_home_tokyo.jpg' }
      ]) {
        if (!jhy_destinations.some(jhy_item => jhy_item.name === jhy_extra.name)) jhy_destinations.push(jhy_extra);
      }
      jhy_initInspirationV2(jhy_v2_sortDestinations(jhy_destinations), jhy_state);
    }
    const jhy_deals = jhy_$('#homeDeals');
    if (jhy_deals) {
      const jhy_cityOrder = ['大连', '首尔', '上海', '成都', '杭州', '三亚'];
      const jhy_personalization = jhy_readStorage('jhy_v2_personalization', {});
      const jhy_orderedHotels = [...(jhy_homeData.hotels || [])].sort((jhy_a, jhy_b) => {
        const jhy_aIndex = jhy_cityOrder.indexOf(jhy_a.city);
        const jhy_bIndex = jhy_cityOrder.indexOf(jhy_b.city);
        const jhy_cityDiff = (jhy_aIndex < 0 ? 99 : jhy_aIndex) - (jhy_bIndex < 0 ? 99 : jhy_bIndex);
        if (jhy_cityDiff !== 0) return jhy_cityDiff;
        if (jhy_personalization.highRated) return Number(jhy_b.rating) - Number(jhy_a.rating);
        if (jhy_personalization.freeCancel) {
          const jhy_aFree = jhy_a.tags?.includes('免费取消') ? 1 : 0;
          const jhy_bFree = jhy_b.tags?.includes('免费取消') ? 1 : 0;
          if (jhy_aFree !== jhy_bFree) return jhy_bFree - jhy_aFree;
        }
        if (jhy_personalization.priceAlert) return Number(jhy_a.price) - Number(jhy_b.price);
        return Number(jhy_b.featured) - Number(jhy_a.featured);
      });
      jhy_deals.innerHTML = jhy_orderedHotels.slice(0, 6).map(jhy_v2_dealCard).join('');
    }
    const jhy_dealMeta = jhy_$('#homeDealMeta');
    if (jhy_dealMeta) {
      jhy_dealMeta.textContent = `${jhy_formatShortDate(jhy_state.checkin)} - ${jhy_formatShortDate(jhy_state.checkout)}住宿有钱可省`;
    }
    jhy_initCarouselV2({
      track: '#homeRecent',
      prev: '#recentPrev',
      next: '#recentNext',
      dots: '#recentDots',
      status: '#recentStatus',
      cardSelector: '.jhy_v2_recent',
      emptyText: '暂无最近搜索'
    });
    jhy_initCarouselV2({
      track: '#homeBenefits',
      prev: '#benefitsPrev',
      next: '#benefitsNext',
      dots: '#benefitsDots',
      status: '#benefitsStatus',
      cardSelector: '.jhy_v2_benefit',
      emptyText: '暂无会员权益'
    });
    jhy_initCarouselV2({
      track: '#homeDeals',
      prev: '#dealsPrev',
      next: '#dealsNext',
      dots: '#dealsDots',
      status: '#dealsStatus',
      cardSelector: '.jhy_v2_deal-card',
      emptyText: '暂无周末优惠'
    });
    jhy_initCarouselV2({
      track: '#homePromos',
      prev: '#promosPrev',
      next: '#promosNext',
      dots: '#promosDots',
      status: '#promosStatus',
      cardSelector: '.jhy_v2_promo-card',
      emptyText: '暂无特惠活动'
    });
    jhy_updateFavoriteButtons();
  }
  async function jhy_initHomeV2() {
    jhy_initDateInputs();
    jhy_initGuestCounter();
    jhy_initHomeSearch();
    jhy_initPromoInteractionsV2();
    let jhy_homeCache = null;
    jhy_$('#homeRecent')?.addEventListener('click', jhy_event => {
      const jhy_remove = jhy_event.target.closest('[data-recent-remove]');
      const jhy_restore = jhy_event.target.closest('[data-recent-restore]');
      if (jhy_remove) {
        const jhy_hidden = jhy_readStorage('jhy_v2_recent_hidden', []);
        const jhy_name = jhy_remove.dataset.recentRemove;
        if (!jhy_hidden.includes(jhy_name)) {
          jhy_writeStorage('jhy_v2_recent_hidden', [...jhy_hidden, jhy_name]);
          jhy_showToast(`已隐藏最近搜索：${jhy_name}`);
          if (jhy_homeCache) jhy_renderHomeV2(jhy_homeCache);
        }
        return;
      }
      if (jhy_restore) {
        jhy_writeStorage('jhy_v2_recent_hidden', []);
        jhy_showToast('已恢复最近搜索');
        if (jhy_homeCache) jhy_renderHomeV2(jhy_homeCache);
      }
    });
    jhy_initPersonalizationV2(() => {
      if (jhy_homeCache) jhy_renderHomeV2(jhy_homeCache);
    });
    try {
      const jhy_homeData = await jhy_apiRequest('/api/home');
      jhy_homeCache = jhy_homeData;
      jhy_renderHomeV2(jhy_homeData);
    } catch (jhy_error) {
      jhy_showToast(jhy_error.message);
      const jhy_recent = jhy_$('#homeRecent');
      if (jhy_recent) jhy_recent.innerHTML = `<a class="jhy_v2_recent" href="search.html"><span><strong>上海</strong><small>查看住宿</small></span></a>`;
    }
  }
  async function jhy_initSearchV2() {
    const jhy_query = new URLSearchParams(location.search);
    let jhy_searchState = jhy_getSearchState();
    let jhy_favoritesOnly = jhy_query.get('favorites') === '1';
    let jhy_destination = jhy_favoritesOnly ? '' : (jhy_query.get('destination') || jhy_searchState.destination || '上海');
    let jhy_discountMode = jhy_query.get('discount') === '1';
    let jhy_activePromo = jhy_query.get('promo') || '';
    const jhy_topTitle = jhy_$('#searchTopTitle');
    const jhy_summary = jhy_$('#searchResultSummary');
    const jhy_list = jhy_$('#searchHotelList');
    const jhy_empty = jhy_$('#searchEmptyV2');
    const jhy_emptyTitle = jhy_$('#searchEmptyTitle');
    const jhy_emptyCopy = jhy_$('#searchEmptyCopy');
    const jhy_dates = jhy_$('#searchDateText');
    const jhy_guests = jhy_$('#searchGuestText');
    const jhy_criteriaToggle = jhy_$('#searchCriteriaToggle');
    const jhy_criteriaSheet = jhy_$('#searchCriteriaSheet');
    const jhy_criteriaClose = jhy_$('#searchCriteriaClose');
    const jhy_criteriaForm = jhy_$('#searchCriteriaForm');
    const jhy_criteriaMessage = jhy_$('#searchCriteriaMessage');
    const jhy_mapToggle = jhy_$('#searchMapToggle');
    const jhy_mapSheet = jhy_$('#searchMapSheet');
    const jhy_mapClose = jhy_$('#searchMapClose');
    const jhy_mapCanvas = jhy_$('#searchMapCanvas');
    const jhy_mapNote = jhy_$('#searchMapNote');
    const jhy_activeOffer = jhy_$('#searchActiveOffer');
    const jhy_activeOfferText = jhy_$('#searchActiveOfferText');
    const jhy_activeOfferClear = jhy_$('#searchActiveOfferClear');
    const jhy_shareBtn = jhy_$('#searchShareBtn');
    const jhy_sortToggle = jhy_$('#searchSortToggle');
    const jhy_sortPanel = jhy_$('#searchSortPanel');
    const jhy_sortLabel = jhy_$('#searchSortLabel');
    const jhy_filterButtons = jhy_$$('[data-search-filter]');
    const jhy_sortButtons = jhy_$$('[data-search-sort]');
    const jhy_sortLabels = {
      recommended: '推荐排序',
      'price-asc': '价格从低到高',
      'rating-desc': '评分从高到低'
    };
    const jhy_filterLabels = {
      all: '全部',
      free: '免费取消',
      breakfast: '含早餐',
      high: '8分以上',
      favorite: '我的收藏'
    };
    const jhy_promoLabels = {
      early2027: '已应用 2027年初特惠：住宿可享至少15%优惠',
      yearEnd: '已应用年末优惠：精选住宿至少省10%'
    };
    let jhy_hotels = [];
    let jhy_activeFilter = 'all';
    let jhy_activeSort = 'recommended';
    if (!jhy_list) return;
    jhy_saveSearchState({
      ...jhy_searchState,
      destination: jhy_destination || jhy_searchState.destination || '上海'
    });

    const jhy_updateCriteriaUI = () => {
      if (jhy_topTitle) jhy_topTitle.textContent = jhy_favoritesOnly ? '已保存' : jhy_destination;
      if (jhy_dates) jhy_dates.textContent = jhy_v2_dateMeta(jhy_searchState);
      if (jhy_guests) jhy_guests.textContent = jhy_v2_guestMeta(jhy_searchState);
    };
    const jhy_updateOfferUI = () => {
      const jhy_offerCopy = [
        jhy_discountMode ? 'Genius 会员优惠已应用：优先展示优惠力度更高的住宿' : '',
        jhy_activePromo ? (jhy_promoLabels[jhy_activePromo] || '特惠活动已应用') : ''
      ].filter(Boolean);
      if (jhy_activeOffer) jhy_activeOffer.hidden = jhy_offerCopy.length === 0;
      if (jhy_activeOfferText) jhy_activeOfferText.textContent = jhy_offerCopy.join(' · ');
    };
    const jhy_matchesFilter = jhy_hotel => {
      if (jhy_activeFilter === 'free') {
        return jhy_hotel.tags?.includes('免费取消');
      }
      if (jhy_activeFilter === 'breakfast') {
        return jhy_hotel.tags?.some(jhy_tag => jhy_tag.includes('早餐')) || jhy_hotel.rooms?.some(jhy_room => jhy_room.breakfast.includes('含'));
      }
      if (jhy_activeFilter === 'high') return Number(jhy_hotel.rating) >= 8;
      if (jhy_activeFilter === 'favorite') return jhy_isFavorite(jhy_hotel.id);
      return true;
    };
    const jhy_getVisibleHotels = () => {
      const jhy_visible = jhy_hotels.filter(jhy_matchesFilter);
      if (jhy_activeSort === 'price-asc') jhy_visible.sort((jhy_a, jhy_b) => Number(jhy_a.price) - Number(jhy_b.price));
      else if (jhy_activeSort === 'rating-desc') jhy_visible.sort((jhy_a, jhy_b) => Number(jhy_b.rating) - Number(jhy_a.rating));
      else if (jhy_discountMode || jhy_activePromo) {
        const jhy_savings = jhy_hotel => {
          const jhy_original = Number(jhy_hotel.originalPrice || 0);
          const jhy_price = Number(jhy_hotel.price || 0);
          return jhy_original > 0 ? Math.max(0, (jhy_original - jhy_price) / jhy_original) : 0;
        };
        jhy_visible.sort((jhy_a, jhy_b) => jhy_savings(jhy_b) - jhy_savings(jhy_a) || Number(jhy_b.rating) - Number(jhy_a.rating));
      } else {
        jhy_visible.sort((jhy_a, jhy_b) => {
          if (jhy_destination === '上海') {
            if (jhy_a.id === 'atour-hongqiao') return -1;
            if (jhy_b.id === 'atour-hongqiao') return 1;
          }
          return Number(jhy_b.featured) - Number(jhy_a.featured) || Number(jhy_b.rating) - Number(jhy_a.rating);
        });
      }
      return jhy_visible;
    };
    const jhy_renderMap = jhy_visible => {
      if (!jhy_mapCanvas) return;
      const jhy_positions = [[23, 28], [67, 23], [43, 48], [76, 61], [22, 73], [57, 80]];
      const jhy_mapHotels = jhy_visible.slice(0, jhy_positions.length);
      jhy_mapCanvas.innerHTML = jhy_mapHotels.length
        ? jhy_mapHotels.map((jhy_hotel, jhy_index) => `<button class="jhy_v2_map-pin" type="button" style="left:${jhy_positions[jhy_index][0]}%;top:${jhy_positions[jhy_index][1]}%" data-map-hotel-id="${jhy_escapeHTML(jhy_hotel.id)}" aria-label="定位${jhy_escapeHTML(jhy_hotel.name)}">${jhy_index + 1}</button>`).join('')
        : '<p class="jhy_v2_loading">当前筛选条件下没有可展示的住宿标记</p>';
      if (jhy_mapNote) {
        jhy_mapNote.textContent = jhy_mapHotels.length
          ? `已显示 ${jhy_mapHotels.length} 个标记，点击可定位对应住宿`
          : '暂时没有可展示的地图标记';
      }
    };
    const jhy_renderResults = () => {
      const jhy_visible = jhy_getVisibleHotels();
      const jhy_filterCounts = {
        all: jhy_hotels.length,
        free: jhy_hotels.filter(jhy_hotel => jhy_hotel.tags?.includes('免费取消')).length,
        breakfast: jhy_hotels.filter(jhy_hotel => jhy_hotel.tags?.some(jhy_tag => jhy_tag.includes('早餐')) || jhy_hotel.rooms?.some(jhy_room => jhy_room.breakfast.includes('含'))).length,
        high: jhy_hotels.filter(jhy_hotel => Number(jhy_hotel.rating) >= 8).length,
        favorite: jhy_hotels.filter(jhy_hotel => jhy_isFavorite(jhy_hotel.id)).length
      };
      const jhy_filterText = {
        all: '酒店',
        free: '免费取消',
        breakfast: '含早餐',
        high: '非常好: 8分以上',
        favorite: '我的收藏'
      };
      jhy_filterButtons.forEach(jhy_button => {
        const jhy_key = jhy_button.dataset.searchFilter || 'all';
        jhy_button.textContent = `${jhy_filterText[jhy_key]} (${jhy_filterCounts[jhy_key] || 0})`;
      });
      if (jhy_summary) {
        jhy_summary.textContent = `${jhy_visible.length}家住宿`;
      }
      jhy_list.innerHTML = jhy_visible.map(jhy_hotel => jhy_v2_resultCard(jhy_hotel, jhy_searchState)).join('');
      const jhy_hasResults = jhy_visible.length > 0;
      jhy_list.classList.toggle('jhy_v2_self-hidden', !jhy_hasResults);
      jhy_empty?.classList.toggle('jhy_v2_isvisible', !jhy_hasResults);
      if (!jhy_hasResults) {
        if (jhy_activeFilter !== 'all') {
          if (jhy_emptyTitle) jhy_emptyTitle.textContent = '当前筛选没有住宿';
          if (jhy_emptyCopy) jhy_emptyCopy.textContent = '可以减少筛选条件，查看全部可订住宿。';
        } else if (jhy_favoritesOnly && !jhy_authToken()) {
          if (jhy_emptyTitle) jhy_emptyTitle.textContent = '登录后查看收藏';
          if (jhy_emptyCopy) jhy_emptyCopy.textContent = '收藏数据保存在 MySQL 账户中。';
        } else {
          if (jhy_emptyTitle) jhy_emptyTitle.textContent = '没有找到住宿';
          if (jhy_emptyCopy) jhy_emptyCopy.textContent = '换一个目的地试试，例如上海、首尔或成都。';
        }
      }
      jhy_renderMap(jhy_visible);
      jhy_updateFavoriteButtons();
    };
    const jhy_loadHotels = async () => {
      try {
        jhy_updateCriteriaUI();
        const jhy_path = jhy_favoritesOnly
          ? '/api/hotels'
          : `/api/hotels?destination=${encodeURIComponent(jhy_destination)}`;
        jhy_hotels = await jhy_apiRequest(jhy_path);
        if (jhy_favoritesOnly) jhy_hotels = jhy_hotels.filter(jhy_hotel => jhy_isFavorite(jhy_hotel.id));
        jhy_renderResults();
      } catch (jhy_error) {
        jhy_hotels = [];
        jhy_list.innerHTML = '';
        jhy_list.classList.add('jhy_v2_self-hidden');
        jhy_empty?.classList.add('jhy_v2_isvisible');
        if (jhy_emptyTitle) jhy_emptyTitle.textContent = '暂时无法读取住宿';
        if (jhy_emptyCopy) jhy_emptyCopy.textContent = jhy_error.message;
        if (jhy_summary) jhy_summary.textContent = '暂时无法读取住宿';
        jhy_showToast(jhy_error.message);
      }
    };
    const jhy_setSortOpen = jhy_open => {
      if (!jhy_sortPanel || !jhy_sortToggle) return;
      jhy_sortPanel.hidden = !jhy_open;
      jhy_sortToggle.setAttribute('aria-expanded', String(jhy_open));
    };
    const jhy_resetFilters = () => {
      jhy_activeFilter = 'all';
      jhy_activeSort = 'recommended';
      jhy_filterButtons.forEach(jhy_button => {
        const jhy_active = jhy_button.dataset.searchFilter === 'all';
        jhy_button.classList.toggle('jhy_is-active', jhy_active);
        jhy_button.setAttribute('aria-pressed', String(jhy_active));
      });
      jhy_sortButtons.forEach(jhy_button => jhy_button.classList.toggle('jhy_is-active', jhy_button.dataset.searchSort === 'recommended'));
      if (jhy_sortLabel) jhy_sortLabel.textContent = jhy_sortLabels.recommended;
      jhy_setSortOpen(false);
      jhy_renderResults();
    };

    jhy_filterButtons.forEach(jhy_button => {
      jhy_button.addEventListener('click', () => {
        const jhy_filter = jhy_button.dataset.searchFilter || 'all';
        if (jhy_filter === 'favorite' && !jhy_authToken()) {
          jhy_showToast('请先登录后筛选收藏住宿');
          return;
        }
        jhy_activeFilter = jhy_filter;
        jhy_filterButtons.forEach(jhy_item => {
          const jhy_active = jhy_item === jhy_button;
          jhy_item.classList.toggle('jhy_is-active', jhy_active);
          jhy_item.setAttribute('aria-pressed', String(jhy_active));
        });
        jhy_setSortOpen(false);
        jhy_renderResults();
      });
    });
    jhy_sortToggle?.addEventListener('click', jhy_event => {
      jhy_event.stopPropagation();
      jhy_setSortOpen(jhy_sortPanel?.hidden ?? false);
    });
    jhy_sortButtons.forEach(jhy_button => {
      jhy_button.addEventListener('click', () => {
        jhy_activeSort = jhy_button.dataset.searchSort || 'recommended';
        jhy_sortButtons.forEach(jhy_item => jhy_item.classList.toggle('jhy_is-active', jhy_item === jhy_button));
        if (jhy_sortLabel) jhy_sortLabel.textContent = jhy_sortLabels[jhy_activeSort] || '推荐排序';
        jhy_setSortOpen(false);
        jhy_renderResults();
      });
    });
    document.addEventListener('click', jhy_event => {
      if (!jhy_event.target.closest('.jhy_v2_sort-wrap')) jhy_setSortOpen(false);
    });
    jhy_$('#searchResetFilters')?.addEventListener('click', jhy_resetFilters);
    jhy_$('#searchFilterFocus')?.addEventListener('click', () => {
      const jhy_chips = jhy_$('.jhy_v2_filter-chips');
      jhy_chips?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const jhy_nextFilter = jhy_filterButtons.find(jhy_button => jhy_button.dataset.searchFilter !== 'all');
      jhy_nextFilter?.focus({ preventScroll: true });
      jhy_showToast('请选择需要应用的筛选条件');
    });
    jhy_activeOfferClear?.addEventListener('click', () => {
      jhy_discountMode = false;
      jhy_activePromo = '';
      const jhy_params = new URLSearchParams(location.search);
      jhy_params.delete('discount');
      jhy_params.delete('promo');
      const jhy_queryText = jhy_params.toString();
      history.replaceState(null, '', `search.html${jhy_queryText ? `?${jhy_queryText}` : ''}`);
      jhy_updateOfferUI();
      jhy_renderResults();
      jhy_showToast('已移除当前优惠');
    });
    document.addEventListener('jhy:favoritechange', () => {
      if (jhy_activeFilter === 'favorite') jhy_renderResults();
    });

    jhy_shareBtn?.addEventListener('click', async () => {
      const jhy_shareData = {
        title: `${jhy_destination || '住宿'}住宿 | Booking 移动端`,
        text: `查看${jhy_destination || '精选'}住宿`,
        url: location.href
      };
      try {
        if (navigator.share) {
          await navigator.share(jhy_shareData);
          jhy_showToast('已打开系统分享');
        } else if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(location.href);
          jhy_showToast('搜索链接已复制');
        } else {
          jhy_showToast('搜索链接已准备分享');
        }
      } catch (jhy_error) {
        if (jhy_error?.name !== 'AbortError') jhy_showToast('搜索链接已准备分享');
      }
    });

    const jhy_openCriteria = () => {
      if (!jhy_criteriaSheet) return;
      const jhy_today = jhy_toISODate(new Date());
      const jhy_destinationInput = jhy_$('#searchCriteriaDestination');
      const jhy_checkinInput = jhy_$('#searchCriteriaCheckin');
      const jhy_checkoutInput = jhy_$('#searchCriteriaCheckout');
      if (jhy_destinationInput) jhy_destinationInput.value = jhy_destination || jhy_searchState.destination || '上海';
      if (jhy_checkinInput) {
        jhy_checkinInput.min = jhy_today;
        jhy_checkinInput.value = jhy_searchState.checkin;
      }
      if (jhy_checkoutInput) {
        jhy_checkoutInput.min = jhy_toISODate(jhy_addDays(jhy_fromISODate(jhy_searchState.checkin) || new Date(), 1));
        jhy_checkoutInput.value = jhy_searchState.checkout;
      }
      const jhy_adultsInput = jhy_$('#searchCriteriaAdults');
      const jhy_childrenInput = jhy_$('#searchCriteriaChildren');
      const jhy_roomsInput = jhy_$('#searchCriteriaRooms');
      if (jhy_adultsInput) jhy_adultsInput.value = String(jhy_searchState.adults);
      if (jhy_childrenInput) jhy_childrenInput.value = String(jhy_searchState.children);
      if (jhy_roomsInput) jhy_roomsInput.value = String(jhy_searchState.rooms);
      if (jhy_criteriaMessage) jhy_criteriaMessage.textContent = '';
      jhy_criteriaSheet.hidden = false;
      jhy_criteriaToggle?.setAttribute('aria-expanded', 'true');
      document.body.classList.add('jhy_is-locked');
      jhy_destinationInput?.focus();
    };
    const jhy_closeCriteria = () => {
      if (!jhy_criteriaSheet) return;
      jhy_criteriaSheet.hidden = true;
      jhy_criteriaToggle?.setAttribute('aria-expanded', 'false');
      if (jhy_mapSheet?.hidden !== false) document.body.classList.remove('jhy_is-locked');
    };
    const jhy_openMap = () => {
      if (!jhy_mapSheet) return;
      jhy_renderMap(jhy_getVisibleHotels());
      jhy_mapSheet.hidden = false;
      jhy_mapToggle?.setAttribute('aria-expanded', 'true');
      document.body.classList.add('jhy_is-locked');
    };
    const jhy_closeMap = () => {
      if (!jhy_mapSheet) return;
      jhy_mapSheet.hidden = true;
      jhy_mapToggle?.setAttribute('aria-expanded', 'false');
      if (jhy_criteriaSheet?.hidden !== false) document.body.classList.remove('jhy_is-locked');
    };
    jhy_criteriaToggle?.addEventListener('click', jhy_openCriteria);
    jhy_criteriaClose?.addEventListener('click', jhy_closeCriteria);
    jhy_mapToggle?.addEventListener('click', jhy_openMap);
    jhy_mapClose?.addEventListener('click', jhy_closeMap);
    jhy_criteriaSheet?.addEventListener('click', jhy_event => {
      if (jhy_event.target === jhy_criteriaSheet) jhy_closeCriteria();
    });
    jhy_mapSheet?.addEventListener('click', jhy_event => {
      if (jhy_event.target === jhy_mapSheet) jhy_closeMap();
    });
    jhy_$('#searchCriteriaCheckin')?.addEventListener('change', jhy_event => {
      const jhy_checkout = jhy_$('#searchCriteriaCheckout');
      if (!jhy_checkout || !jhy_event.target.value) return;
      const jhy_next = jhy_toISODate(jhy_addDays(jhy_fromISODate(jhy_event.target.value), 1));
      jhy_checkout.min = jhy_next;
      if (!jhy_checkout.value || jhy_checkout.value <= jhy_event.target.value) jhy_checkout.value = jhy_next;
    });
    jhy_criteriaForm?.addEventListener('submit', async jhy_event => {
      jhy_event.preventDefault();
      const jhy_destinationInput = jhy_$('#searchCriteriaDestination');
      const jhy_checkinInput = jhy_$('#searchCriteriaCheckin');
      const jhy_checkoutInput = jhy_$('#searchCriteriaCheckout');
      const jhy_destinationValue = jhy_destinationInput?.value.trim() || '';
      const jhy_checkinValue = jhy_checkinInput?.value || '';
      const jhy_checkoutValue = jhy_checkoutInput?.value || '';
      if (!jhy_destinationValue) {
        if (jhy_criteriaMessage) jhy_criteriaMessage.textContent = '请输入目的地';
        jhy_destinationInput?.focus();
        return;
      }
      if (!jhy_checkinValue || !jhy_checkoutValue || jhy_checkoutValue <= jhy_checkinValue) {
        if (jhy_criteriaMessage) jhy_criteriaMessage.textContent = '退房日期必须晚于入住日期';
        jhy_checkoutInput?.focus();
        return;
      }
      jhy_searchState = {
        destination: jhy_destinationValue,
        checkin: jhy_checkinValue,
        checkout: jhy_checkoutValue,
        adults: Math.max(1, Number(jhy_$('#searchCriteriaAdults')?.value || 2)),
        children: Math.max(0, Number(jhy_$('#searchCriteriaChildren')?.value || 0)),
        rooms: Math.max(1, Number(jhy_$('#searchCriteriaRooms')?.value || 1))
      };
      jhy_destination = jhy_destinationValue;
      jhy_favoritesOnly = false;
      jhy_saveSearchState(jhy_searchState);
      const jhy_params = new URLSearchParams({
        destination: jhy_searchState.destination,
        checkin: jhy_searchState.checkin,
        checkout: jhy_searchState.checkout,
        adults: String(jhy_searchState.adults),
        children: String(jhy_searchState.children),
        rooms: String(jhy_searchState.rooms)
      });
      if (jhy_discountMode) jhy_params.set('discount', '1');
      if (jhy_activePromo) jhy_params.set('promo', jhy_activePromo);
      history.replaceState(null, '', `search.html?${jhy_params}`);
      jhy_closeCriteria();
      jhy_showToast('搜索条件已更新');
      await jhy_loadHotels();
    });
    jhy_mapCanvas?.addEventListener('click', jhy_event => {
      const jhy_pin = jhy_event.target.closest('[data-map-hotel-id]');
      if (!jhy_pin) return;
      const jhy_hotelId = jhy_pin.dataset.mapHotelId;
      jhy_$$('.jhy_v2_map-pin', jhy_mapCanvas).forEach(jhy_item => jhy_item.classList.toggle('jhy_is-active', jhy_item === jhy_pin));
      const jhy_card = jhy_$$('[data-hotel-id]', jhy_list).find(jhy_item => jhy_item.dataset.hotelId === jhy_hotelId);
      jhy_closeMap();
      if (jhy_card) {
        jhy_$$('.jhy_v2_result-card', jhy_list).forEach(jhy_item => jhy_item.classList.remove('jhy_v2_result-card--highlight'));
        jhy_card.classList.add('jhy_v2_result-card--highlight');
        jhy_card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        window.setTimeout(() => jhy_card.classList.remove('jhy_v2_result-card--highlight'), 2200);
      }
    });
    document.addEventListener('keydown', jhy_event => {
      if (jhy_event.key !== 'Escape') return;
      if (jhy_criteriaSheet?.hidden === false) jhy_closeCriteria();
      if (jhy_mapSheet?.hidden === false) jhy_closeMap();
      jhy_setSortOpen(false);
    });

    jhy_updateCriteriaUI();
    jhy_updateOfferUI();
    await jhy_loadHotels();
  }
  function jhy_atourAmenityInfo(jhy_name) {
    const jhy_info = {
      停车场: { icon: 'parking', desc: '免费停车，私人，代客泊车' },
      早餐: { icon: 'coffee', desc: '早餐超赞' },
      厨房: { icon: 'home', desc: '公共厨房与用餐区' },
      洗衣服务: { icon: 'sliders', desc: '自助洗衣与烘干' },
      健身中心: { icon: 'compass', desc: '全天候运动空间' },
      '免费高速 Wi-Fi': { icon: 'wifi', desc: '客房与公共区域覆盖' }
    };
    return jhy_info[jhy_name] || {
      icon: jhy_amenityIcon(jhy_name),
      desc: '酒店提供服务设施'
    };
  }
  async function jhy_initHotelAtour() {
    const jhy_query = new URLSearchParams(location.search);
    const jhy_hotelId = jhy_query.get('id') || 'atour-hongqiao';
    let jhy_detailState = jhy_getSearchState();
    for (const jhy_key of ['checkin', 'checkout']) {
      if (jhy_query.get(jhy_key)) jhy_detailState[jhy_key] = jhy_query.get(jhy_key);
    }
    for (const jhy_key of ['adults', 'children', 'rooms']) {
      if (jhy_query.get(jhy_key)) jhy_detailState[jhy_key] = Number(jhy_query.get(jhy_key));
    }
    let jhy_draftGuests = {
      adults: Number(jhy_detailState.adults || 2),
      children: Number(jhy_detailState.children || 0),
      rooms: Number(jhy_detailState.rooms || 1)
    };
    let jhy_hotel = null;
    let jhy_galleryImages = [
      'images/jhy_atour_exterior.jpg',
      'images/jhy_atour_entrance.jpg',
      'images/jhy_atour_lobby.jpg',
      'images/jhy_atour_lounge.jpg',
      'images/jhy_atour_room.jpg'
    ];
    let jhy_galleryIndex = 0;
    let jhy_selectedRoom = null;
    const jhy_name = jhy_$('#atourHotelName');
    const jhy_score = jhy_$('#atourScore');
    const jhy_stars = jhy_$('#atourStars');
    const jhy_address = jhy_$('#atourAddress');
    const jhy_gallery = jhy_$('#atourGallery');
    const jhy_amenities = jhy_$('#atourAmenities');
    const jhy_rooms = jhy_$('#atourRoomList');
    const jhy_roomSummary = jhy_$('#atourRoomSummary');
    const jhy_description = jhy_$('#atourDescription');
    const jhy_tags = jhy_$('#atourTags');
    const jhy_checkinText = jhy_$('#atourCheckinText');
    const jhy_checkoutText = jhy_$('#atourCheckoutText');
    const jhy_checkinInput = jhy_$('#atourCheckinInput');
    const jhy_checkoutInput = jhy_$('#atourCheckoutInput');
    const jhy_guestSummary = jhy_$('#atourGuestSummary');
    const jhy_guestSheet = jhy_$('#atourGuestSheet');
    const jhy_guestToggle = jhy_$('#atourGuestToggle');
    const jhy_guestClose = jhy_$('#atourGuestClose');
    const jhy_guestSave = jhy_$('#atourGuestSave');
    const jhy_cta = jhy_$('#atourSelectRoom');
    const jhy_lightbox = jhy_$('#atourLightbox');
    const jhy_lightboxImage = jhy_$('#atourLightboxImage');
    const jhy_lightboxCount = jhy_$('#atourLightboxCount');
    const jhy_lightboxPrev = jhy_$('#atourLightboxPrev');
    const jhy_lightboxNext = jhy_$('#atourLightboxNext');
    const jhy_lightboxClose = jhy_$('#atourLightboxClose');
    const jhy_favorite = jhy_$('#atourFavoriteBtn');
    const jhy_share = jhy_$('#atourShareBtn');
    const jhy_reviewList = jhy_$('#hotelReviewList');
    const jhy_reviewToggle = jhy_$('#toggleReviewForm');
    const jhy_reviewForm = jhy_$('#hotelReviewForm');
    if (!jhy_name || !jhy_gallery) return;

    const jhy_formatDetailDate = jhy_value => jhy_formatDate(jhy_value, true).replace('周', ' 周');
    const jhy_updateDateUI = () => {
      if (jhy_checkinText) jhy_checkinText.textContent = jhy_formatDetailDate(jhy_detailState.checkin);
      if (jhy_checkoutText) jhy_checkoutText.textContent = jhy_formatDetailDate(jhy_detailState.checkout);
      if (jhy_checkinInput) jhy_checkinInput.value = jhy_detailState.checkin;
      if (jhy_checkoutInput) jhy_checkoutInput.value = jhy_detailState.checkout;
    };
    const jhy_updateGuestUI = () => {
      if (jhy_guestSummary) {
        jhy_guestSummary.textContent = `${jhy_detailState.rooms}间房 · ${jhy_detailState.adults}位成人 · ${Number(jhy_detailState.children || 0)}名儿童`;
      }
      jhy_$$('[data-atour-counter-value]').forEach(jhy_output => {
        jhy_output.textContent = String(jhy_draftGuests[jhy_output.dataset.atourCounterValue] || 0);
      });
      jhy_$$('[data-atour-counter]').forEach(jhy_button => {
        const jhy_key = jhy_button.dataset.atourCounter;
        const jhy_action = jhy_button.dataset.atourAction;
        const jhy_minimum = jhy_key === 'children' ? 0 : 1;
        jhy_button.disabled = jhy_action === 'minus' && jhy_draftGuests[jhy_key] <= jhy_minimum;
      });
    };
    const jhy_renderAtourGallery = () => {
      const jhy_classes = ['exterior', 'entrance', 'lobby', 'lounge', 'more'];
      const jhy_images = Array.from({ length: 5 }, (jhy__, jhy_index) => jhy_galleryImages[jhy_index % jhy_galleryImages.length] || 'images/jhy_atour_exterior.jpg');
      const jhy_moreCount = jhy_hotel?.id === 'atour-hongqiao' ? 92 : Math.max(0, jhy_galleryImages.length - 5);
      jhy_gallery.innerHTML = jhy_images.map((jhy_image, jhy_index) => `
        <button class="jhy_atour_photo jhy_atour_photo--${jhy_classes[jhy_index]}" type="button" data-gallery-index="${jhy_index}" aria-label="查看酒店图片${jhy_index + 1}">
          <img src="${jhy_escapeHTML(jhy_image)}" alt="${jhy_escapeHTML(jhy_hotel?.name || '亚朵酒店')}图片${jhy_index + 1}">
          ${jhy_index === 4 && jhy_moreCount > 0 ? `<span>+${jhy_moreCount}</span>` : ''}
        </button>
      `).join('');
    };
    const jhy_showLightbox = jhy_index => {
      if (!jhy_lightbox || !jhy_lightboxImage) return;
      jhy_galleryIndex = (jhy_index + jhy_galleryImages.length) % jhy_galleryImages.length;
      jhy_lightboxImage.src = jhy_galleryImages[jhy_galleryIndex];
      jhy_lightboxImage.alt = `${jhy_hotel?.name || '亚朵酒店'}图片${jhy_galleryIndex + 1}`;
      if (jhy_lightboxCount) jhy_lightboxCount.textContent = `${jhy_galleryIndex + 1} / ${jhy_galleryImages.length}`;
      jhy_lightbox.hidden = false;
      document.body.classList.add('jhy_is-locked');
    };
    const jhy_closeLightbox = () => {
      if (jhy_lightbox) jhy_lightbox.hidden = true;
      if (jhy_guestSheet?.hidden !== false) document.body.classList.remove('jhy_is-locked');
    };
    const jhy_updateCta = () => {
      if (!jhy_cta) return;
      if (!jhy_selectedRoom) {
        jhy_cta.textContent = '选择客房';
        return;
      }
      const jhy_nights = jhy_nightsBetween(jhy_detailState.checkin, jhy_detailState.checkout);
      const jhy_total = Number(jhy_selectedRoom.price) * jhy_nights * Number(jhy_detailState.rooms || 1);
      jhy_cta.textContent = `预订 ${jhy_selectedRoom.name} · ¥${jhy_total.toLocaleString('zh-CN')}`;
    };
    const jhy_renderAtourRooms = () => {
      if (!jhy_rooms || !jhy_hotel) return;
      const jhy_nights = jhy_nightsBetween(jhy_detailState.checkin, jhy_detailState.checkout);
      const jhy_roomCount = Number(jhy_detailState.rooms || 1);
      if (jhy_roomSummary) jhy_roomSummary.textContent = `${jhy_hotel.rooms.length}种房型 · 入住${jhy_nights}晚 · ${jhy_roomCount}间房`;
      jhy_rooms.innerHTML = jhy_hotel.rooms.map(jhy_room => {
        const jhy_selected = jhy_selectedRoom?.id === jhy_room.id;
        const jhy_total = Number(jhy_room.price) * jhy_nights * jhy_roomCount;
        return `<article class="jhy_atour_room-card ${jhy_selected ? 'jhy_is-selected' : ''}">
          <div class="jhy_atour_room-card__head">
            <div>
              <h3>${jhy_escapeHTML(jhy_room.name)}</h3>
              <p>${jhy_escapeHTML(jhy_room.beds)} · ${jhy_escapeHTML(jhy_room.size)}</p>
            </div>
            <strong>¥${Number(jhy_room.price).toLocaleString('zh-CN')}<small>/晚</small></strong>
          </div>
          <div class="jhy_atour_room-meta">
            <span>${jhy_escapeHTML(jhy_room.breakfast)}</span>
            <span>仅剩${Number(jhy_room.leftCount || jhy_room.left || 1)}间</span>
          </div>
          <div class="jhy_atour_room-card__bottom">
            <small>${jhy_nights}晚总价 ¥${jhy_total.toLocaleString('zh-CN')}</small>
            <button class="jhy_atour_room-select" type="button" data-atour-room-id="${jhy_escapeHTML(jhy_room.id)}">${jhy_selected ? '已选择' : '选择'}</button>
          </div>
        </article>`;
      }).join('');
      jhy_updateCta();
    };
    const jhy_loadAtourReviews = async () => {
      if (!jhy_reviewList) return;
      if (!jhy_authToken()) {
        jhy_reviewList.innerHTML = '<p class="jhy_atour_review-login">登录后查看评价：登录后可查看完整评价并发布入住体验。<a href="login.html">立即登录</a></p>';
        if (jhy_reviewToggle) jhy_reviewToggle.hidden = true;
        return;
      }
      try {
        const jhy_reviews = await jhy_apiRequest(`/api/reviews?hotelId=${encodeURIComponent(jhy_hotelId)}`);
        jhy_reviewList.innerHTML = jhy_reviews.length ? jhy_reviews.slice(0, 6).map(jhy_review => `
          <article class="jhy_atour_review-item">
            <div><strong>${jhy_escapeHTML(jhy_review.name)}</strong><span>${jhy_escapeHTML(jhy_review.score)}</span></div>
            <p>${jhy_escapeHTML(jhy_review.content)}</p>
            <small>${jhy_escapeHTML(jhy_review.tripType)} · ${jhy_escapeHTML(jhy_formatShortDate(jhy_review.date))}</small>
          </article>
        `).join('') : '<p class="jhy_atour_review-login">这家酒店还没有评价，登录用户可发布第一条评价。</p>';
        if (jhy_reviewToggle) jhy_reviewToggle.hidden = false;
      } catch (jhy_error) {
        jhy_reviewList.innerHTML = '<p class="jhy_atour_review-login">暂时无法读取评价</p>';
        jhy_showToast(jhy_error.message);
      }
    };
    const jhy_renderAtourHotel = () => {
      if (!jhy_hotel) return;
      document.title = `${jhy_hotel.name} | Booking 移动端 | JHY 24001011116`;
      if (jhy_name) jhy_name.textContent = jhy_hotel.name;
      if (jhy_score) jhy_score.textContent = jhy_v2_score(jhy_hotel.rating);
      if (jhy_stars) {
        jhy_stars.textContent = '◆'.repeat(Math.max(1, Number(jhy_hotel.stars || 1)));
        jhy_stars.setAttribute('aria-label', `${jhy_hotel.stars}星酒店`);
      }
      if (jhy_address) {
        if (jhy_hotel.id === 'atour-hongqiao') {
          jhy_address.innerHTML = '上海，长宁区，水城路555号 · <span>位置不错!</span>';
        } else {
          jhy_address.innerHTML = `${jhy_escapeHTML(jhy_hotel.city)}，${jhy_escapeHTML(jhy_hotel.district)}，${jhy_escapeHTML(jhy_hotel.distance)}`;
        }
      }
      if (jhy_description) jhy_description.textContent = jhy_hotel.description;
      if (jhy_tags) jhy_tags.innerHTML = (jhy_hotel.tags || []).map(jhy_tag => `<span>${jhy_escapeHTML(jhy_tag)}</span>`).join('');
      if (jhy_amenities) {
        const jhy_amenityOrder = ['停车场', '早餐', '厨房', '洗衣服务', '健身中心', '免费高速 Wi-Fi'];
        const jhy_sortedAmenities = [...(jhy_hotel.amenities || [])].sort((jhy_a, jhy_b) => {
          const jhy_aIndex = jhy_amenityOrder.indexOf(jhy_a);
          const jhy_bIndex = jhy_amenityOrder.indexOf(jhy_b);
          return (jhy_aIndex < 0 ? 99 : jhy_aIndex) - (jhy_bIndex < 0 ? 99 : jhy_bIndex);
        });
        jhy_amenities.innerHTML = jhy_sortedAmenities.map((jhy_amenity, jhy_index) => {
          const jhy_info = jhy_atourAmenityInfo(jhy_amenity);
          return `<button class="jhy_atour_feature ${jhy_index === 0 ? 'jhy_is-active' : ''}" type="button" data-amenity-index="${jhy_index}" data-amenity-name="${jhy_escapeHTML(jhy_amenity)}">
            <span class="jhy_atour_feature__icon">${jhy_icon(jhy_info.icon)}</span>
            <span><strong>${jhy_escapeHTML(jhy_amenity)}</strong><small>${jhy_escapeHTML(jhy_info.desc)}</small></span>
          </button>`;
        }).join('');
      }
      jhy_galleryImages = jhy_hotel.gallery?.length ? [...jhy_hotel.gallery] : [jhy_hotel.image];
      jhy_renderAtourGallery();
      jhy_renderAtourRooms();
      if (jhy_favorite) {
        jhy_favorite.dataset.favoriteId = jhy_hotel.id;
        jhy_updateFavoriteButtons();
      }
    };

    const jhy_today = jhy_toISODate(new Date());
    if (jhy_checkinInput) {
      jhy_checkinInput.min = jhy_today;
      jhy_checkinInput.addEventListener('change', () => {
        if (!jhy_checkinInput.value) return;
        jhy_detailState.checkin = jhy_checkinInput.value;
        const jhy_next = jhy_toISODate(jhy_addDays(jhy_fromISODate(jhy_checkinInput.value), 1));
        if (jhy_checkoutInput) {
          jhy_checkoutInput.min = jhy_next;
          if (!jhy_checkoutInput.value || jhy_checkoutInput.value <= jhy_checkinInput.value) {
            jhy_checkoutInput.value = jhy_next;
            jhy_detailState.checkout = jhy_next;
          }
        }
        jhy_saveSearchState({ ...jhy_detailState, destination: jhy_hotel?.city || '上海' });
        jhy_updateDateUI();
        jhy_renderAtourRooms();
      });
    }
    if (jhy_checkoutInput) {
      jhy_checkoutInput.min = jhy_toISODate(jhy_addDays(jhy_fromISODate(jhy_detailState.checkin) || new Date(), 1));
      jhy_checkoutInput.addEventListener('change', () => {
        if (!jhy_checkoutInput.value || jhy_checkoutInput.value <= jhy_detailState.checkin) {
          jhy_showToast('退房日期必须晚于入住日期');
          jhy_checkoutInput.value = jhy_detailState.checkout;
          return;
        }
        jhy_detailState.checkout = jhy_checkoutInput.value;
        jhy_saveSearchState({ ...jhy_detailState, destination: jhy_hotel?.city || '上海' });
        jhy_updateDateUI();
        jhy_renderAtourRooms();
      });
    }
    jhy_updateDateUI();
    jhy_updateGuestUI();

    jhy_guestToggle?.addEventListener('click', () => {
      jhy_draftGuests = {
        adults: Number(jhy_detailState.adults || 2),
        children: Number(jhy_detailState.children || 0),
        rooms: Number(jhy_detailState.rooms || 1)
      };
      jhy_updateGuestUI();
      if (jhy_guestSheet) jhy_guestSheet.hidden = false;
      jhy_guestToggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('jhy_is-locked');
    });
    const jhy_closeGuestSheet = () => {
      if (jhy_guestSheet) jhy_guestSheet.hidden = true;
      jhy_guestToggle?.setAttribute('aria-expanded', 'false');
      if (jhy_lightbox?.hidden !== false) document.body.classList.remove('jhy_is-locked');
    };
    jhy_guestClose?.addEventListener('click', jhy_closeGuestSheet);
    jhy_guestSheet?.addEventListener('click', jhy_event => {
      if (jhy_event.target === jhy_guestSheet) jhy_closeGuestSheet();
    });
    jhy_guestSheet?.addEventListener('click', jhy_event => {
      const jhy_button = jhy_event.target.closest('[data-atour-counter]');
      if (!jhy_button) return;
      const jhy_key = jhy_button.dataset.atourCounter;
      const jhy_action = jhy_button.dataset.atourAction;
      const jhy_minimum = jhy_key === 'children' ? 0 : 1;
      const jhy_delta = jhy_action === 'plus' ? 1 : -1;
      jhy_draftGuests[jhy_key] = Math.max(jhy_minimum, Math.min(9, Number(jhy_draftGuests[jhy_key] || 0) + jhy_delta));
      jhy_updateGuestUI();
    });
    jhy_guestSave?.addEventListener('click', () => {
      jhy_detailState = { ...jhy_detailState, ...jhy_draftGuests };
      jhy_saveSearchState({ ...jhy_detailState, destination: jhy_hotel?.city || '上海' });
      jhy_updateGuestUI();
      jhy_renderAtourRooms();
      jhy_closeGuestSheet();
      jhy_showToast('客房与住客人数已更新');
    });

    jhy_gallery.addEventListener('click', jhy_event => {
      const jhy_photo = jhy_event.target.closest('[data-gallery-index]');
      if (jhy_photo) jhy_showLightbox(Number(jhy_photo.dataset.galleryIndex || 0));
    });
    jhy_lightboxPrev?.addEventListener('click', () => jhy_showLightbox(jhy_galleryIndex - 1));
    jhy_lightboxNext?.addEventListener('click', () => jhy_showLightbox(jhy_galleryIndex + 1));
    jhy_lightboxClose?.addEventListener('click', jhy_closeLightbox);
    jhy_lightbox?.addEventListener('click', jhy_event => {
      if (jhy_event.target === jhy_lightbox) jhy_closeLightbox();
    });
    jhy_amenities?.addEventListener('click', jhy_event => {
      const jhy_feature = jhy_event.target.closest('.jhy_atour_feature');
      if (!jhy_feature) return;
      jhy_$$('.jhy_atour_feature', jhy_amenities).forEach(jhy_item => jhy_item.classList.toggle('jhy_is-active', jhy_item === jhy_feature));
      const jhy_info = jhy_atourAmenityInfo(jhy_feature.dataset.amenityName || '');
      jhy_showToast(`${jhy_feature.dataset.amenityName}：${jhy_info.desc}`);
    });
    jhy_rooms?.addEventListener('click', jhy_event => {
      const jhy_button = jhy_event.target.closest('[data-atour-room-id]');
      if (!jhy_button || !jhy_hotel) return;
      jhy_selectedRoom = jhy_hotel.rooms.find(jhy_room => jhy_room.id === jhy_button.dataset.atourRoomId) || null;
      jhy_renderAtourRooms();
      if (jhy_selectedRoom) jhy_showToast(`已选择：${jhy_selectedRoom.name}`);
    });
    jhy_cta?.addEventListener('click', () => {
      if (!jhy_selectedRoom) {
        jhy_$('#atourRoomsSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        jhy_showToast('请选择喜欢的房型');
        return;
      }
      const jhy_params = new URLSearchParams({
        id: jhy_hotel?.id || jhy_hotelId,
        room: jhy_selectedRoom.id,
        checkin: jhy_detailState.checkin,
        checkout: jhy_detailState.checkout,
        adults: String(jhy_detailState.adults),
        children: String(jhy_detailState.children || 0),
        rooms: String(jhy_detailState.rooms || 1)
      });
      location.href = `booking.html?${jhy_params}`;
    });
    jhy_share?.addEventListener('click', async () => {
      const jhy_shareData = {
        title: jhy_hotel?.name || '亚朵酒店',
        text: `查看${jhy_hotel?.name || '酒店'}详情`,
        url: location.href
      };
      try {
        if (navigator.share) {
          await navigator.share(jhy_shareData);
          jhy_showToast('已打开系统分享');
        } else if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(location.href);
          jhy_showToast('酒店链接已复制');
        } else {
          jhy_showToast('酒店链接已准备分享');
        }
      } catch (jhy_error) {
        if (jhy_error?.name !== 'AbortError') jhy_showToast('酒店链接已准备分享');
      }
    });
    jhy_reviewToggle?.addEventListener('click', () => {
      if (!jhy_reviewForm) return;
      jhy_reviewForm.hidden = !jhy_reviewForm.hidden;
    });
    jhy_reviewForm?.addEventListener('submit', async jhy_event => {
      jhy_event.preventDefault();
      const jhy_scoreInput = jhy_$('#reviewScore');
      const jhy_contentInput = jhy_$('#reviewContent');
      const jhy_message = jhy_$('#reviewMessage');
      const jhy_scoreValue = Number(jhy_scoreInput?.value || 0);
      const jhy_contentValue = jhy_contentInput?.value.trim() || '';
      if (!Number.isFinite(jhy_scoreValue) || jhy_scoreValue < 1 || jhy_scoreValue > 10 || jhy_contentValue.length < 5) {
        if (jhy_message) jhy_message.textContent = '评分需在1–10之间，评价至少5个字符';
        return;
      }
      try {
        await jhy_apiRequest('/api/reviews', {
          method: 'POST',
          body: { hotelId: jhy_hotelId, score: jhy_scoreValue, content: jhy_contentValue, tripType: '休闲旅行' }
        });
        if (jhy_message) jhy_message.textContent = '';
        if (jhy_contentInput) jhy_contentInput.value = '';
        if (jhy_reviewForm) jhy_reviewForm.hidden = true;
        jhy_showToast('评价已发布');
        await jhy_loadAtourReviews();
      } catch (jhy_error) {
        if (jhy_message) jhy_message.textContent = jhy_error.message;
      }
    });
    document.addEventListener('keydown', jhy_event => {
      if (jhy_event.key !== 'Escape') return;
      if (jhy_lightbox?.hidden === false) jhy_closeLightbox();
      if (jhy_guestSheet?.hidden === false) jhy_closeGuestSheet();
    });

    jhy_renderAtourGallery();
    try {
      jhy_hotel = await jhy_apiRequest(`/api/hotels/${encodeURIComponent(jhy_hotelId)}`);
      jhy_renderAtourHotel();
      await jhy_loadAtourReviews();
    } catch (jhy_error) {
      if (jhy_rooms) jhy_rooms.innerHTML = `<p class="jhy_atour_loading">房型读取失败：${jhy_escapeHTML(jhy_error.message)}</p>`;
      jhy_showToast(jhy_error.message);
    }
  }
  async function jhy_initSavedV2() {
    const jhy_loginPanel = jhy_$('#savedLoginV2');
    const jhy_list = jhy_$('#savedListV2');
    if (!jhy_loginPanel || !jhy_list) return;
    if (!jhy_authToken()) {
      jhy_loginPanel.classList.add('jhy_v2_isvisible');
      jhy_list.hidden = true;
      return;
    }
    jhy_loginPanel.classList.remove('jhy_v2_isvisible');
    jhy_list.hidden = false;
    try {
      const [jhy_homeData, jhy_favorites] = await Promise.all([
        jhy_apiRequest('/api/home'),
        jhy_apiRequest('/api/favorites')
      ]);
      const jhy_ids = jhy_favorites.ids || [];
      jhy_favoriteIds = jhy_ids;
      const jhy_groups = new Map();
      (jhy_homeData.destinations || []).forEach(jhy_destination => {
        jhy_groups.set(jhy_destination.name, {
          name: jhy_destination.name,
          count: 0,
          image: jhy_destination.image
        });
      });
      (jhy_homeData.hotels || []).forEach(jhy_hotel => {
        if (!jhy_ids.includes(jhy_hotel.id)) return;
        if (!jhy_groups.has(jhy_hotel.city)) {
          jhy_groups.set(jhy_hotel.city, {
            name: jhy_hotel.city,
            count: 0,
            image: jhy_hotel.image
          });
        }
        jhy_groups.get(jhy_hotel.city).count += 1;
      });
      const jhy_sorted = jhy_v2_sortDestinations([...jhy_groups.values()]);
      const jhy_withFavorites = jhy_sorted.filter(jhy_group => jhy_group.count > 0);
      const jhy_withoutFavorites = jhy_sorted.filter(jhy_group => jhy_group.count === 0);
      const jhy_visibleGroups = [...jhy_withFavorites, ...jhy_withoutFavorites].slice(0, 6);
      jhy_list.innerHTML = jhy_visibleGroups.map(jhy_group => `
        <div class="jhy_v2_saved-group">
          <a href="search.html?destination=${encodeURIComponent(jhy_group.name)}">
            <h2>${jhy_escapeHTML(jhy_group.name)}</h2>
            <p>${jhy_icon('heart-solid')}<span>${jhy_group.count}个收藏项目</span></p>
          </a>
          <button class="jhy_v2_dotsbtn" type="button" data-toast="${jhy_escapeHTML(jhy_group.name)}收藏列表操作已打开" aria-label="管理${jhy_escapeHTML(jhy_group.name)}收藏">⋮</button>
        </div>
      `).join('');
      jhy_updateFavoriteButtons();
    } catch (jhy_error) {
      if (jhy_error.status === 401) {
        jhy_clearAuth();
        jhy_loginPanel.classList.add('jhy_v2_isvisible');
        jhy_list.hidden = true;
      } else {
        jhy_list.innerHTML = `<p class="jhy_v2_loading">收藏读取失败：${jhy_escapeHTML(jhy_error.message)}</p>`;
        jhy_showToast(jhy_error.message);
      }
    }
  }
  function jhy_v2_tripCard(jhy_order) {
    const jhy_labels = {
      upcoming: '即将入住',
      completed: '已完成',
      cancelled: '已取消'
    };
    const jhy_action = jhy_order.status === 'upcoming'
      ? `<a href="hotel-detail.html?id=${encodeURIComponent(jhy_order.hotelId)}">查看住宿</a><button type="button" data-cancel-order-v2="${jhy_escapeHTML(jhy_order.id)}">取消订单</button>`
      : `<a href="hotel-detail.html?id=${encodeURIComponent(jhy_order.hotelId)}">${jhy_order.status === 'completed' ? '再次预订' : '再次探索'}</a>`;
    return `<article class="jhy_v2_trip-card">
      <img src="${jhy_escapeHTML(jhy_order.image)}" alt="${jhy_escapeHTML(jhy_order.hotelName)}外观" loading="lazy">
      <div>
        <span class="jhy_v2_trip-status">${jhy_labels[jhy_order.status] || jhy_order.status}</span>
        <h3>${jhy_escapeHTML(jhy_order.hotelName)}</h3>
        <p>${jhy_v2_weekdayDate(jhy_order.checkin)} – ${jhy_v2_weekdayDate(jhy_order.checkout)}</p>
        <p>${jhy_escapeHTML(jhy_order.room)} · ${jhy_order.nights}晚 · ¥${Number(jhy_order.total).toLocaleString('zh-CN')}</p>
        <div class="jhy_v2_trip-actions">${jhy_action}</div>
      </div>
    </article>`;
  }
  async function jhy_initTripsV2() {
    const jhy_list = jhy_$('#tripListV2');
    const jhy_empty = jhy_$('#tripEmptyV2');
    const jhy_emptyTitle = jhy_$('#tripEmptyTitle');
    const jhy_emptyCopy = jhy_$('#tripEmptyCopy');
    const jhy_emptyActions = jhy_$('#tripEmptyActionsV2');
    if (!jhy_list || !jhy_empty) return;
    let jhy_activeFilter = 'upcoming';
    let jhy_trips = [];
    const jhy_renderEmpty = (jhy_title, jhy_copy, jhy_actions) => {
      jhy_empty.hidden = false;
      jhy_list.classList.remove('jhy_v2_isvisible');
      jhy_list.innerHTML = '';
      jhy_emptyTitle.textContent = jhy_title;
      jhy_emptyCopy.textContent = jhy_copy;
      jhy_emptyActions.innerHTML = jhy_actions;
    };
    const jhy_renderTrips = () => {
      const jhy_filtered = jhy_trips.filter(jhy_trip => jhy_trip.status === jhy_activeFilter);
      if (!jhy_filtered.length) {
        const jhy_copy = jhy_activeFilter === 'upcoming'
          ? '您尚未开启任何行程。下单后，订单将在此处显示。'
          : '这个分类中暂时没有订单记录。';
        jhy_renderEmpty(
          jhy_activeFilter === 'upcoming' ? '下一站去哪里？' : '这里还没有订单',
          jhy_copy,
          '<a class="jhy_v2_primarybtn" href="search.html">搜索住宿</a>'
        );
        return;
      }
      jhy_empty.hidden = true;
      jhy_list.classList.add('jhy_v2_isvisible');
      jhy_list.innerHTML = jhy_filtered.map(jhy_v2_tripCard).join('');
    };
    jhy_$$('[data-trip-filter-v2]').forEach(jhy_button => {
      jhy_button.addEventListener('click', () => {
        jhy_activeFilter = jhy_button.dataset.tripFilterV2;
        jhy_$$('[data-trip-filter-v2]').forEach(jhy_item => {
          jhy_item.classList.toggle('jhy_is-active', jhy_item === jhy_button);
          jhy_item.setAttribute('aria-selected', String(jhy_item === jhy_button));
        });
        jhy_renderTrips();
      });
    });
    jhy_list.addEventListener('click', async jhy_event => {
      const jhy_cancel = jhy_event.target.closest('[data-cancel-order-v2]');
      if (!jhy_cancel) return;
      if (!window.confirm('确认取消这笔订单吗？')) return;
      jhy_cancel.disabled = true;
      try {
        const jhy_updated = await jhy_apiRequest(`/api/orders/${encodeURIComponent(jhy_cancel.dataset.cancelOrderV2)}/status`, {
          method: 'PATCH',
          body: { status: 'cancelled' }
        });
        jhy_trips = jhy_trips.map(jhy_trip => jhy_trip.id === jhy_updated.id ? jhy_updated : jhy_trip);
        jhy_renderTrips();
        jhy_showToast('订单已取消，可在“已取消”中查看');
      } catch (jhy_error) {
        jhy_cancel.disabled = false;
        jhy_showToast(jhy_error.message);
      }
    });
    if (!jhy_authToken()) {
      jhy_renderEmpty(
        '登录后查看行程',
        '订单保存在 MySQL 数据库中，登录后可查看有效、历史和已取消订单。',
        '<a class="jhy_v2_primarybtn" href="login.html">立即登录</a><a class="jhy_v2_secondarybtn" href="register.html">注册账号</a>'
      );
      return;
    }
    try {
      jhy_trips = await jhy_apiRequest('/api/orders');
      jhy_renderTrips();
    } catch (jhy_error) {
      if (jhy_error.status === 401) {
        jhy_clearAuth();
        jhy_renderEmpty(
          '登录后查看行程',
          '订单保存在 MySQL 数据库中，登录后可查看有效、历史和已取消订单。',
          '<a class="jhy_v2_primarybtn" href="login.html">立即登录</a>'
        );
      } else {
        jhy_showToast(jhy_error.message);
      }
    }
  }
  async function jhy_initAccountV2() {
    const jhy_greeting = jhy_$('#accountGreetingV2');
    const jhy_avatar = jhy_$('#accountAvatarV2');
    const jhy_geniusCard = jhy_$('#accountGeniusCard');
    const jhy_geniusTitle = jhy_$('#accountGeniusTitle');
    const jhy_geniusProgress = jhy_$('#accountGeniusProgress');
    const jhy_pointsLabel = jhy_$('#accountPointsLabel');
    const jhy_points = jhy_$('#accountPointsV2');
    const jhy_login = jhy_$('#accountLoginV2');
    const jhy_logout = jhy_$('#accountLogoutV2');
    const jhy_adminEntry = jhy_$('[data-admin-entry]');
    if (!jhy_greeting) return;
    const jhy_setGuest = () => {
      jhy_greeting.textContent = '访客，你好';
      jhy_avatar.innerHTML = jhy_icon('user');
      jhy_avatar.setAttribute('aria-label', '访客头像');
      if (jhy_geniusCard) jhy_geniusCard.href = 'register.html';
      if (jhy_geniusTitle) jhy_geniusTitle.textContent = '登录加入Genius';
      if (jhy_geniusProgress) jhy_geniusProgress.innerHTML = '登录后查看<strong>Genius会员礼遇</strong>与积分';
      if (jhy_pointsLabel) jhy_pointsLabel.textContent = '积分与优惠券';
      if (jhy_points) jhy_points.textContent = '—';
      if (jhy_login) jhy_login.hidden = false;
      if (jhy_logout) jhy_logout.hidden = true;
      if (jhy_adminEntry) jhy_adminEntry.hidden = true;
    };
    if (!jhy_authToken()) {
      jhy_setGuest();
      return;
    }
    try {
      const jhy_summary = await jhy_apiRequest('/api/account/summary');
      const jhy_user = jhy_summary.user;
      const jhy_firstChar = jhy_user.name.slice(0, 1);
      const jhy_remaining = Math.max(0, 5 - Number(jhy_summary.orderCount || 0));
      jhy_greeting.textContent = `${jhy_firstChar}，你好`;
      jhy_avatar.innerHTML = jhy_icon('user');
      jhy_avatar.setAttribute('aria-label', `${jhy_user.name}的头像`);
      if (jhy_geniusCard) jhy_geniusCard.href = 'trips.html';
      if (jhy_geniusTitle) jhy_geniusTitle.textContent = '你有2项Genius礼遇';
      if (jhy_geniusProgress) {
        jhy_geniusProgress.innerHTML = jhy_remaining > 0
          ? `你距离<strong>Genius 2级</strong>会员还差<strong>${jhy_remaining}笔订单</strong>`
          : '你已满足<strong>Genius 2级</strong>会员升级条件';
      }
      if (jhy_pointsLabel) jhy_pointsLabel.textContent = jhy_summary.points > 0 ? '可用积分与优惠券' : '尚无积分或优惠券';
      if (jhy_points) jhy_points.textContent = jhy_summary.points > 0 ? `${jhy_summary.points}分` : '0元';
      if (jhy_login) jhy_login.hidden = true;
      if (jhy_logout) jhy_logout.hidden = false;
      if (jhy_adminEntry) jhy_adminEntry.hidden = jhy_user.role !== 'admin';
    } catch (jhy_error) {
      if (jhy_error.status === 401) {
        jhy_clearAuth();
        jhy_setGuest();
      } else {
        jhy_showToast(jhy_error.message);
      }
    }
    jhy_logout?.addEventListener('click', async () => {
      jhy_logout.disabled = true;
      try {
        if (jhy_authToken()) await jhy_apiRequest('/api/auth/logout', { method: 'DELETE' });
      } catch {
        // 本地状态仍需清除，避免保留过期会话。
      }
      jhy_clearAuth();
      jhy_showToast('已退出账号');
      window.setTimeout(() => {
        location.href = 'login.html';
      }, 450);
    });
  }
  function jhy_initPasswordToggles() {
    jhy_$$('[data-password-toggle]').forEach(jhy_button => {
      jhy_button.addEventListener('click', () => {
        const jhy_input = document.getElementById(jhy_button.dataset.passwordToggle);
        if (!jhy_input) return;
        const jhy_show = jhy_input.type === 'password';
        jhy_input.type = jhy_show ? 'text' : 'password';
        jhy_button.setAttribute('aria-label', jhy_show ? '隐藏密码' : '显示密码');
      });
    });
  }
  function jhy_saveAuth(jhy_auth, jhy_remember) {
    const jhy_target = jhy_remember ? localStorage : sessionStorage;
    jhy_target.setItem(jhy_STORAGE.auth, JSON.stringify(jhy_auth));
    if (jhy_remember) sessionStorage.removeItem(jhy_STORAGE.auth);else localStorage.removeItem(jhy_STORAGE.auth);
    jhy_authCache = jhy_auth;
  }
  function jhy_initLoginPage() {
    const jhy_form = jhy_$('#loginForm');
    if (!jhy_form) return;
    jhy_initPasswordToggles();
    jhy_form.addEventListener('submit', async jhy_event => {
      jhy_event.preventDefault();
      jhy_clearFormMessage(jhy_$('#loginMessage'));
      const jhy_email = jhy_$('#loginEmail').value.trim();
      const jhy_password = jhy_$('#loginPassword').value;
      const jhy_validEmail = jhy_setFieldError('loginEmail', !jhy_validateEmail(jhy_email));
      const jhy_validPassword = jhy_setFieldError('loginPassword', jhy_password.length < 6);
      if (!jhy_validEmail || !jhy_validPassword) {
        jhy_setFormMessage(jhy_$('#loginMessage'), '请检查邮箱和密码格式。');
        return;
      }
      const jhy_submit = jhy_form.querySelector('button[type="submit"]');
      jhy_submit.disabled = true;
      try {
        const jhy_result = await jhy_apiRequest('/api/auth/login', {
          method: 'POST',
          body: {
            email: jhy_email,
            password: jhy_password
          }
        });
        jhy_saveAuth(jhy_result, jhy_$('input[name="remember"]').checked);
        jhy_favoriteIds = [];
        jhy_setFormMessage(jhy_$('#loginMessage'), '登录成功，正在返回个人中心…', true);
        window.setTimeout(() => {
          location.href = 'account.html';
        }, 450);
      } catch (jhy_error) {
        jhy_submit.disabled = false;
        jhy_setFormMessage(jhy_$('#loginMessage'), jhy_error.message);
      }
    });
    jhy_$('#demoLogin').addEventListener('click', () => {
      jhy_$('#loginEmail').value = 'jhy24001011116@student.example.com';
      jhy_$('#loginPassword').value = 'JHY240010';
      jhy_setFormMessage(jhy_$('#loginMessage'), '已填入 JHY 演示账户，点击“登录”继续。', true);
    });
  }
  function jhy_initRegisterPage() {
    const jhy_form = jhy_$('#registerForm');
    if (!jhy_form) return;
    jhy_initPasswordToggles();
    jhy_form.addEventListener('submit', async jhy_event => {
      jhy_event.preventDefault();
      jhy_clearFormMessage(jhy_$('#registerMessage'));
      const jhy_name = jhy_$('#registerName').value.trim();
      const jhy_email = jhy_$('#registerEmail').value.trim();
      const jhy_phone = jhy_$('#registerPhone').value.trim();
      const jhy_password = jhy_$('#registerPassword').value;
      const jhy_validName = jhy_setFieldError('registerName', jhy_name.length < 2 || jhy_name.length > 20);
      const jhy_validEmail = jhy_setFieldError('registerEmail', !jhy_validateEmail(jhy_email));
      const jhy_validPhone = jhy_setFieldError('registerPhone', !jhy_validatePhone(jhy_phone));
      const jhy_validPassword = jhy_setFieldError('registerPassword', jhy_password.length < 6);
      const jhy_validTerms = jhy_setFieldError('terms', !jhy_$('input[name="terms"]').checked);
      if (!jhy_validName || !jhy_validEmail || !jhy_validPhone || !jhy_validPassword || !jhy_validTerms) {
        jhy_setFormMessage(jhy_$('#registerMessage'), '请完善全部必填信息。');
        jhy_form.querySelector('.jhy_is-invalid')?.focus();
        return;
      }
      const jhy_submit = jhy_form.querySelector('button[type="submit"]');
      jhy_submit.disabled = true;
      try {
        await jhy_apiRequest('/api/auth/register', {
          method: 'POST',
          body: {
            name: jhy_name,
            email: jhy_email,
            phone: jhy_phone,
            password: jhy_password
          }
        });
        jhy_setFormMessage(jhy_$('#registerMessage'), '账户创建成功，正在前往登录页…', true);
        window.setTimeout(() => {
          location.href = 'login.html';
        }, 600);
      } catch (jhy_error) {
        jhy_submit.disabled = false;
        jhy_setFormMessage(jhy_$('#registerMessage'), jhy_error.message);
      }
    });
  }
  function jhy_renderFaqs(jhy_items, jhy_keyword = '') {
    const jhy_list = jhy_$('#faqList');
    if (!jhy_list) return;
    const jhy_term = jhy_keyword.trim().toLowerCase();
    const jhy_filtered = !jhy_term ? jhy_items : jhy_items.filter(jhy_item => `${jhy_item.question} ${jhy_item.answer} ${jhy_item.category}`.toLowerCase().includes(jhy_term));
    if (!jhy_filtered.length) {
      jhy_list.innerHTML = `<div class="jhy_empty-state"><h2>没有找到相关问题</h2><p>试试“取消”“付款”或“账户”。</p></div>`;
      return;
    }
    jhy_list.innerHTML = jhy_filtered.map((jhy_item, jhy_index) => `
      <article class="jhy_faq-item">
        <button class="jhy_faq-question" type="button" aria-expanded="false" aria-controls="faqAnswer${jhy_index}">
          <span>${jhy_escapeHTML(jhy_item.question)}</span>${jhy_icon('chevron')}
        </button>
        <div class="jhy_faq-answer" id="faqAnswer${jhy_index}">${jhy_escapeHTML(jhy_item.answer)}</div>
      </article>
    `).join('');
  }
  async function jhy_initHelpPage() {
    const jhy_list = jhy_$('#faqList');
    if (!jhy_list) return;
    let jhy_faqs = [];
    try {
      jhy_faqs = await jhy_apiRequest('/api/faqs');
      jhy_renderFaqs(jhy_faqs);
    } catch (jhy_error) {
      jhy_showToast(jhy_error.message);
      return;
    }
    jhy_list.addEventListener('click', jhy_event => {
      const jhy_button = jhy_event.target.closest('.jhy_faq-question');
      if (!jhy_button) return;
      const jhy_open = jhy_button.getAttribute('aria-expanded') !== 'true';
      jhy_button.setAttribute('aria-expanded', String(jhy_open));
      const jhy_answer = document.getElementById(jhy_button.getAttribute('aria-controls'));
      jhy_answer?.classList.toggle('jhy_is-open', jhy_open);
    });
    jhy_$('#helpSearch').addEventListener('input', jhy_event => jhy_renderFaqs(jhy_faqs, jhy_event.target.value));
    jhy_$$('[data-help-keyword]').forEach(jhy_button => {
      jhy_button.addEventListener('click', () => {
        jhy_$('#helpSearch').value = jhy_button.dataset.helpKeyword;
        jhy_renderFaqs(jhy_faqs, jhy_button.dataset.helpKeyword);
        jhy_$('#helpSearch').focus();
      });
    });
  }
  async function jhy_initAdminPage() {
    if (!jhy_authToken()) {
      location.href = 'login.html';
      return;
    }
    const jhy_state = {
      entity: 'hotels',
      page: 1,
      size: 5,
      keyword: '',
      total: 0,
      editing: null,
      items: []
    };
    const jhy_labels = {
      hotels: {
        singular: '酒店',
        search: '搜索酒店名称、城市或类型'
      },
      orders: {
        singular: '订单',
        search: '搜索订单号、住客或酒店'
      },
      users: {
        singular: '用户',
        search: '搜索姓名、邮箱或手机号'
      }
    };
    const jhy_list = jhy_$('#adminList');
    const jhy_modal = jhy_$('#adminModal');
    const jhy_form = jhy_$('#adminEntityForm');
    const jhy_fields = jhy_$('#adminFormFields');
    const jhy_searchInput = jhy_$('#adminSearchInput');
    function jhy_field(jhy_name, jhy_label, jhy_value = '', jhy_type = 'text', jhy_extra = '') {
      return `<div class="jhy_admin-form-field ${jhy_extra}">
        <label class="jhy_field-label" for="adminField-${jhy_name}">${jhy_label}</label>
        <input class="jhy_input" id="adminField-${jhy_name}" name="${jhy_name}" type="${jhy_type}" value="${jhy_escapeHTML(jhy_value)}" ${jhy_type === 'number' ? 'step="any"' : ''}>
      </div>`;
    }
    function jhy_selectField(jhy_name, jhy_label, jhy_options, jhy_selected = '', jhy_extra = '') {
      return `<div class="jhy_admin-form-field ${jhy_extra}">
        <label class="jhy_field-label" for="adminField-${jhy_name}">${jhy_label}</label>
        <select class="jhy_select" id="adminField-${jhy_name}" name="${jhy_name}">
          ${jhy_options.map(jhy_option => `<option value="${jhy_escapeHTML(jhy_option.value)}" ${String(jhy_option.value) === String(jhy_selected) ? 'selected' : ''}>${jhy_escapeHTML(jhy_option.label)}</option>`).join('')}
        </select>
      </div>`;
    }
    function jhy_modalFields() {
      const jhy_item = jhy_state.editing || {};
      if (jhy_state.entity === 'hotels') {
        return [jhy_field('name', '酒店名称', jhy_item.name || '', 'text', ''), jhy_field('city', '城市', jhy_item.city || '上海'), jhy_field('district', '区域', jhy_item.district || ''), jhy_selectField('type', '类型', [['豪华酒店', '豪华酒店'], ['精品酒店', '精品酒店'], ['度假酒店', '度假酒店'], ['海滨酒店', '海滨酒店'], ['高档酒店', '高档酒店']].map(([jhy_value, jhy_label]) => ({
          value: jhy_value,
          label: jhy_label
        })), jhy_item.type || '精品酒店'), jhy_field('stars', '星级', jhy_item.stars || 4, 'number'), jhy_field('rating', '评分', jhy_item.rating || 8.8, 'number'), jhy_field('price', '每晚价格', jhy_item.price || 399, 'number'), jhy_field('originalPrice', '原价', jhy_item.originalPrice || 499, 'number'), jhy_field('image', '本地图片路径', jhy_item.image || 'images/hotel-waitan.svg', 'text', 'admin-form-field--full'), jhy_field('distance', '距离说明', jhy_item.distance || '距市中心 1 公里', 'text', 'admin-form-field--full'), `<div class="jhy_admin-form-field jhy_admin-form-field--full">
            <label class="jhy_field-label" for="adminField-description">酒店介绍</label>
            <textarea class="jhy_textarea" id="adminField-description" name="description">${jhy_escapeHTML(jhy_item.description || '')}</textarea>
          </div>`, jhy_selectField('featured', '首页推荐', [{
          value: '1',
          label: '推荐'
        }, {
          value: '0',
          label: '普通'
        }], jhy_item.featured ? '1' : '0')].join('');
      }
      if (jhy_state.entity === 'orders') {
        const jhy_editMode = Boolean(jhy_item.id);
        return [...(!jhy_editMode ? [jhy_field('userId', '用户 ID', 1, 'number'), jhy_field('hotelId', '酒店 ID', 'waitan-cloud'), jhy_field('roomId', '房型 ID', 'deluxe-river'), jhy_field('checkin', '入住日期', jhy_toISODate(jhy_addDays(new Date(), 1)), 'date'), jhy_field('checkout', '退房日期', jhy_toISODate(jhy_addDays(new Date(), 3)), 'date')] : []), jhy_field('guestName', '住客姓名', jhy_item.guestName || ''), jhy_field('guests', '住客人数', jhy_item.guests || 2, 'number'), jhy_field('email', '电子邮箱', jhy_item.email || ''), jhy_field('phone', '手机号码', jhy_item.phone || ''), jhy_field('arrivalTime', '预计到店', jhy_item.arrivalTime || '16:00–18:00'), jhy_selectField('status', '订单状态', [{
          value: 'upcoming',
          label: '即将入住'
        }, {
          value: 'completed',
          label: '已完成'
        }, {
          value: 'cancelled',
          label: '已取消'
        }], jhy_item.status || 'upcoming'), `<div class="jhy_admin-form-field jhy_admin-form-field--full">
            <label class="jhy_field-label" for="adminField-specialRequest">特殊需求</label>
            <textarea class="jhy_textarea" id="adminField-specialRequest" name="specialRequest">${jhy_escapeHTML(jhy_item.request || '')}</textarea>
          </div>`].join('');
      }
      return [jhy_field('name', '用户姓名', jhy_item.name || ''), jhy_field('email', '电子邮箱', jhy_item.email || '', 'email'), jhy_field('phone', '手机号码', jhy_item.phone || '', 'tel'), jhy_field('password', jhy_item.id ? '新密码（留空不变）' : '登录密码', '', 'password'), jhy_selectField('role', '用户角色', [{
        value: 'user',
        label: '普通用户'
      }, {
        value: 'admin',
        label: '管理员'
      }], jhy_item.role || 'user')].join('');
    }
    function jhy_openModal(jhy_item = null) {
      jhy_state.editing = jhy_item;
      jhy_$('#adminModalTitle').textContent = `${jhy_item ? '编辑' : '新增'}${jhy_labels[jhy_state.entity].singular}`;
      jhy_fields.innerHTML = jhy_modalFields();
      jhy_clearFormMessage(jhy_$('#adminFormMessage'));
      jhy_modal.hidden = false;
      document.body.classList.add('jhy_is-locked');
      jhy_fields.querySelector('input,select,textarea')?.focus();
    }
    function jhy_closeModal() {
      jhy_modal.hidden = true;
      jhy_state.editing = null;
      document.body.classList.remove('jhy_is-locked');
    }
    async function jhy_loadStats() {
      try {
        const jhy_stats = await jhy_apiRequest('/api/admin/stats');
        jhy_$('#adminHotelCount').textContent = jhy_stats.hotels;
        jhy_$('#adminOrderCount').textContent = jhy_stats.orders;
        jhy_$('#adminUserCount').textContent = jhy_stats.users;
        jhy_$('#adminRevenue').textContent = `¥${Number(jhy_stats.revenue).toLocaleString('zh-CN')}`;
        const jhy_max = Math.max(1, ...jhy_stats.hotelTypes.map(jhy_item => jhy_item.count));
        jhy_$('#adminChart').innerHTML = jhy_stats.hotelTypes.map(jhy_item => `
          <div class="jhy_admin-chart-row">
            <span>${jhy_escapeHTML(jhy_item.label)}</span>
            <div class="jhy_admin-chart-track"><div class="jhy_admin-chart-fill" style="width:${Math.max(8, jhy_item.count / jhy_max * 100)}%"></div></div>
            <strong>${jhy_item.count}</strong>
          </div>
        `).join('');
      } catch (jhy_error) {
        if ([401, 403].includes(jhy_error.status)) {
          jhy_showToast(jhy_error.status === 403 ? '当前账户不是管理员' : '登录状态已失效');
          window.setTimeout(() => {
            location.href = jhy_error.status === 403 ? 'account.html' : 'login.html';
          }, 500);
          return false;
        }
        jhy_showToast(jhy_error.message);
        return false;
      }
      return true;
    }
    function jhy_cardFor(jhy_item) {
      if (jhy_state.entity === 'hotels') {
        return `<article class="jhy_admin-entity-card">
          <div class="jhy_admin-entity-card__top">
            <div><h3>${jhy_escapeHTML(jhy_item.name)}</h3><p>${jhy_escapeHTML(jhy_item.city)} · ${jhy_escapeHTML(jhy_item.district)} · ${jhy_escapeHTML(jhy_item.type)}</p></div>
            <span class="jhy_admin-entity-card__id">${jhy_escapeHTML(jhy_item.id)}</span>
          </div>
          <div class="jhy_admin-entity-card__meta">
            <span>评分 ${jhy_escapeHTML(jhy_item.rating)}</span><span>¥${Number(jhy_item.price).toLocaleString('zh-CN')}/晚</span>
            <span>${jhy_item.featured ? '首页推荐' : '普通展示'}</span>
          </div>
          <div class="jhy_admin-entity-card__actions">
            <button class="jhy_button jhy_button--small jhy_button--secondary" type="button" data-admin-edit="${jhy_escapeHTML(jhy_item.id)}">编辑</button>
            <button class="jhy_button jhy_button--small jhy_button--danger" type="button" data-admin-delete="${jhy_escapeHTML(jhy_item.id)}">删除</button>
          </div>
        </article>`;
      }
      if (jhy_state.entity === 'orders') {
        return `<article class="jhy_admin-entity-card">
          <div class="jhy_admin-entity-card__top">
            <div><h3>${jhy_escapeHTML(jhy_item.hotelName)}</h3><p>${jhy_escapeHTML(jhy_item.guestName)} · ${jhy_escapeHTML(jhy_item.email)}</p></div>
            <span class="jhy_admin-entity-card__id">${jhy_escapeHTML(jhy_item.id)}</span>
          </div>
          <div class="jhy_admin-entity-card__meta">
            <span>${jhy_escapeHTML(jhy_item.status)}</span><span>${jhy_formatShortDate(jhy_item.checkin)}–${jhy_formatShortDate(jhy_item.checkout)}</span>
            <span>¥${Number(jhy_item.total).toLocaleString('zh-CN')}</span>
          </div>
          <div class="jhy_admin-entity-card__actions">
            <button class="jhy_button jhy_button--small jhy_button--secondary" type="button" data-admin-edit="${jhy_escapeHTML(jhy_item.id)}">编辑</button>
            <button class="jhy_button jhy_button--small jhy_button--danger" type="button" data-admin-delete="${jhy_escapeHTML(jhy_item.id)}">删除</button>
          </div>
        </article>`;
      }
      return `<article class="jhy_admin-entity-card">
        <div class="jhy_admin-entity-card__top">
          <div><h3>${jhy_escapeHTML(jhy_item.name)}</h3><p>${jhy_escapeHTML(jhy_item.email)} · ${jhy_escapeHTML(jhy_item.phone)}</p></div>
          <span class="jhy_admin-entity-card__id">#${jhy_item.id}</span>
        </div>
        <div class="jhy_admin-entity-card__meta"><span>${jhy_item.role === 'admin' ? '管理员' : '普通用户'}</span><span>${jhy_escapeHTML(jhy_item.initials)}</span></div>
        <div class="jhy_admin-entity-card__actions">
          <button class="jhy_button jhy_button--small jhy_button--secondary" type="button" data-admin-edit="${jhy_item.id}">编辑</button>
          <button class="jhy_button jhy_button--small jhy_button--danger" type="button" data-admin-delete="${jhy_item.id}">删除</button>
        </div>
      </article>`;
    }
    async function jhy_loadEntity() {
      jhy_list.innerHTML = '<div class="jhy_admin-loading">正在从数据库加载…</div>';
      const jhy_query = new URLSearchParams({
        page: String(jhy_state.page),
        size: String(jhy_state.size),
        q: jhy_state.keyword
      });
      try {
        const jhy_result = await jhy_apiRequest(`/api/admin/${jhy_state.entity}?${jhy_query}`);
        jhy_state.items = jhy_result.list;
        jhy_state.total = jhy_result.total;
        jhy_list.innerHTML = jhy_result.list.length ? jhy_result.list.map(jhy_cardFor).join('') : `<div class="jhy_admin-loading">没有找到匹配数据</div>`;
        const jhy_pages = Math.max(1, Math.ceil(jhy_result.total / jhy_state.size));
        jhy_$('#adminPageInfo').textContent = `第 ${jhy_state.page} / ${jhy_pages} 页 · 共 ${jhy_result.total} 条`;
        jhy_$('#adminPrev').disabled = jhy_state.page <= 1;
        jhy_$('#adminNext').disabled = jhy_state.page >= jhy_pages;
      } catch (jhy_error) {
        if ([401, 403].includes(jhy_error.status)) {
          jhy_showToast('需要管理员登录');
          window.setTimeout(() => {
            location.href = jhy_error.status === 403 ? 'account.html' : 'login.html';
          }, 400);
        } else {
          jhy_list.innerHTML = `<div class="jhy_admin-loading">${jhy_escapeHTML(jhy_error.message)}</div>`;
        }
      }
    }
    jhy_$$('[data-admin-entity]').forEach(jhy_button => {
      jhy_button.addEventListener('click', () => {
        jhy_state.entity = jhy_button.dataset.adminEntity;
        jhy_state.page = 1;
        jhy_state.keyword = '';
        jhy_searchInput.value = '';
        jhy_searchInput.placeholder = jhy_labels[jhy_state.entity].search;
        jhy_$$('[data-admin-entity]').forEach(jhy_item => {
          jhy_item.classList.toggle('jhy_is-active', jhy_item === jhy_button);
          jhy_item.setAttribute('aria-selected', String(jhy_item === jhy_button));
        });
        jhy_loadEntity();
      });
    });
    jhy_$('#adminSearchForm').addEventListener('submit', jhy_event => {
      jhy_event.preventDefault();
      jhy_state.keyword = jhy_searchInput.value.trim();
      jhy_state.page = 1;
      jhy_loadEntity();
    });
    jhy_$('#adminPrev').addEventListener('click', () => {
      if (jhy_state.page > 1) {
        jhy_state.page -= 1;
        jhy_loadEntity();
      }
    });
    jhy_$('#adminNext').addEventListener('click', () => {
      const jhy_pages = Math.max(1, Math.ceil(jhy_state.total / jhy_state.size));
      if (jhy_state.page < jhy_pages) {
        jhy_state.page += 1;
        jhy_loadEntity();
      }
    });
    jhy_$('#adminCreate').addEventListener('click', () => jhy_openModal());
    jhy_$('#adminModalClose').addEventListener('click', jhy_closeModal);
    jhy_$('#adminFormCancel').addEventListener('click', jhy_closeModal);
    jhy_modal.addEventListener('click', jhy_event => {
      if (jhy_event.target === jhy_modal) jhy_closeModal();
    });
    jhy_list.addEventListener('click', async jhy_event => {
      const jhy_edit = jhy_event.target.closest('[data-admin-edit]');
      const jhy_remove = jhy_event.target.closest('[data-admin-delete]');
      if (jhy_edit) {
        const jhy_item = jhy_state.items.find(jhy_entry => String(jhy_entry.id) === jhy_edit.dataset.adminEdit);
        if (jhy_item) jhy_openModal(jhy_item);
        return;
      }
      if (jhy_remove) {
        if (!window.confirm(`确认删除这条${jhy_labels[jhy_state.entity].singular}数据吗？`)) return;
        try {
          await jhy_apiRequest(`/api/admin/${jhy_state.entity}/${encodeURIComponent(jhy_remove.dataset.adminDelete)}`, {
            method: 'DELETE'
          });
          jhy_showToast('删除成功');
          await Promise.all([jhy_loadEntity(), jhy_loadStats()]);
        } catch (jhy_error) {
          jhy_showToast(jhy_error.message);
        }
      }
    });
    jhy_form.addEventListener('submit', async jhy_event => {
      jhy_event.preventDefault();
      jhy_clearFormMessage(jhy_$('#adminFormMessage'));
      const jhy_body = Object.fromEntries(new FormData(jhy_form).entries());
      if (jhy_state.entity === 'hotels') {
        jhy_body.featured = jhy_body.featured === '1';
        jhy_body.stars = Number(jhy_body.stars);
        jhy_body.rating = Number(jhy_body.rating);
        jhy_body.price = Number(jhy_body.price);
        jhy_body.originalPrice = Number(jhy_body.originalPrice);
      }
      if (jhy_state.entity === 'orders') {
        jhy_body.guests = Number(jhy_body.guests);
        jhy_body.userId = Number(jhy_body.userId);
      }
      const jhy_method = jhy_state.editing ? 'PUT' : 'POST';
      const jhy_suffix = jhy_state.editing ? `/${encodeURIComponent(jhy_state.editing.id)}` : '';
      try {
        await jhy_apiRequest(`/api/admin/${jhy_state.entity}${jhy_suffix}`, {
          method: jhy_method,
          body: jhy_body
        });
        jhy_closeModal();
        jhy_showToast('保存成功');
        await Promise.all([jhy_loadEntity(), jhy_loadStats()]);
      } catch (jhy_error) {
        jhy_setFormMessage(jhy_$('#adminFormMessage'), jhy_error.message);
      }
    });
    if (!(await jhy_loadStats())) return;
    await jhy_loadEntity();
  }
  async function jhy_init() {
    await jhy_initGlobalActions();
    if (jhy_PAGE === 'home') await jhy_initHomePage();
    if (jhy_PAGE === 'home-v2') await jhy_initHomeV2();
    if (jhy_PAGE === 'search') await jhy_initSearchPage();
    if (jhy_PAGE === 'search-v2') await jhy_initSearchV2();
    if (jhy_PAGE === 'saved-v2') await jhy_initSavedV2();
    if (jhy_PAGE === 'hotel') await jhy_initHotelPage();
    if (jhy_PAGE === 'hotel-atour') await jhy_initHotelAtour();
    if (jhy_PAGE === 'booking') await jhy_initBookingPage();
    if (jhy_PAGE === 'confirmation') await jhy_initConfirmationPage();
    if (jhy_PAGE === 'trips') await jhy_initTripsPage();
    if (jhy_PAGE === 'trips-v2') await jhy_initTripsV2();
    if (jhy_PAGE === 'account') await jhy_initAccountPage();
    if (jhy_PAGE === 'account-v2') await jhy_initAccountV2();
    if (jhy_PAGE === 'login') jhy_initLoginPage();
    if (jhy_PAGE === 'register') jhy_initRegisterPage();
    if (jhy_PAGE === 'help') await jhy_initHelpPage();
    if (jhy_PAGE === 'admin') await jhy_initAdminPage();
  }
  document.addEventListener('DOMContentLoaded', jhy_init);
})();
