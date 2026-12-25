/* 姓名：【jiahaoyao】 | 学号：【24001011116】 |
   时间：2026-12-26 | 大模型：【GPT-5】 */
// Booking 移动端浏览器验收脚本 | 贾皓尧 | 24001011116 | JHY | 2026-12-03
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const screenshots = join(root, 'docs', 'screenshots');
const profile = join(root, `.edge-mobile-test-${process.pid}`);
const edge = process.env.EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const baseUrl = process.env.TEST_URL || 'http://127.0.0.1:8116';

rmSync(profile, { recursive: true, force: true });
mkdirSync(profile, { recursive: true });
mkdirSync(screenshots, { recursive: true });

const child = spawn(edge, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--disable-dev-shm-usage',
  '--hide-scrollbars',
  '--remote-debugging-port=9333',
  `--user-data-dir=${profile}`,
  '--window-size=390,844',
  'about:blank'
], { stdio: 'ignore', windowsHide: true });

async function findTarget() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const targets = await (await fetch('http://127.0.0.1:9333/json')).json();
      const target = targets.find((item) => item.type === 'page');
      if (target) return target;
    } catch {
      // Edge may need a moment to expose its debugging target.
    }
    await delay(150);
  }
  throw new Error('无法连接 Edge DevTools');
}

let socket;
let nextId = 0;
const pending = new Map();
let consoleErrors = [];
let networkErrors = [];
let dataJSONRequests = [];

try {
  const target = await findTarget();
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolveOpen, rejectOpen) => {
    socket.addEventListener('open', resolveOpen, { once: true });
    socket.addEventListener('error', rejectOpen, { once: true });
  });

  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const handlers = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) handlers.reject(new Error(message.error.message));
      else handlers.resolve(message.result);
      return;
    }
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      consoleErrors.push(message.params.args.map((arg) => arg.value ?? arg.description ?? '').join(' '));
    }
    if (message.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
    }
    if (message.method === 'Network.loadingFailed') {
      networkErrors.push(message.params.errorText);
    }
    if (message.method === 'Network.requestWillBeSent') {
      const requestUrl = message.params.request.url;
      if (/\/data\/.*\.json(?:\?|$)/.test(requestUrl)) dataJSONRequests.push(requestUrl);
    }
    if (message.method === 'Network.responseReceived' && message.params.response.status >= 400) {
      networkErrors.push(`${message.params.response.status} ${message.params.response.url}`);
    }
  });

  function send(method, params = {}) {
    const id = ++nextId;
    return new Promise((resolveSend, rejectSend) => {
      pending.set(id, { resolve: resolveSend, reject: rejectSend });
      socket.send(JSON.stringify({ id, method, params }));
    });
  }

  async function evaluate(expression) {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  }

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true
  });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });

  const results = [];
  consoleErrors = [];
  networkErrors = [];
  await send('Page.navigate', { url: baseUrl + '/index.html' });
  await delay(1000);
  await evaluate(`(() => {
    localStorage.removeItem('jhy_booking_auth');
    sessionStorage.removeItem('jhy_booking_auth');
    return true;
  })()`);
  await send('Page.reload', { ignoreCache: true });
  await delay(1000);
  const guestHome = await evaluate(`(() => ({
    v2Page: document.body.classList.contains('jhy_v2_page'),
    loginPromptVisible: document.querySelector('#homeMemberCopy')?.textContent.includes('登录') || false,
    tabItems: [...document.querySelectorAll('.jhy_v2_tabbar .jhy_tab-link span:last-child')].map((item) => item.textContent.trim())
  }))()`);
  results.push({ name: 'guest-content-home', ...guestHome, consoleErrors: [], networkErrors: [] });
  await send('Page.navigate', { url: baseUrl + '/saved.html' });
  await delay(800);
  const guestSaved = await evaluate(`(() => ({
    loginPromptVisible: document.querySelector('#savedLoginV2')?.classList.contains('jhy_v2_isvisible') || false,
    listHidden: document.querySelector('#savedListV2')?.hidden ?? false
  }))()`);
  results.push({ name: 'guest-content-saved', ...guestSaved, consoleErrors: [], networkErrors: [] });
  await send('Page.navigate', { url: baseUrl + '/hotel-detail.html?id=waitan-cloud' });
  await delay(1000);
  const guestHotel = await evaluate(`(() => ({
    reviewsLocked: document.querySelector('#hotelReviewList')?.textContent.includes('登录后查看评价') || false,
    writeReviewHidden: document.querySelector('#toggleReviewForm')?.hidden ?? false
  }))()`);
  results.push({ name: 'guest-content-hotel', ...guestHotel, consoleErrors: [], networkErrors: [] });

  consoleErrors = [];
  networkErrors = [];
  await send('Page.navigate', { url: baseUrl + '/login.html' });
  await delay(500);
  const authenticated = await evaluate(`(async () => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'jhy24001011116@student.example.com',
        password: 'JHY240010'
      })
    });
    const payload = await response.json();
    if (!response.ok || payload.code !== 0) return false;
    localStorage.setItem('jhy_booking_auth', JSON.stringify(payload.data));
    return true;
  })()`);
  if (!authenticated) throw new Error('演示账户登录失败，移动端测试无法继续');

  const pages = [
    ['home', '/index.html'],
    ['search', '/search.html?destination=%E4%B8%8A%E6%B5%B7'],
    ['saved', '/saved.html'],
    ['hotel', '/hotel-detail.html?id=atour-hongqiao&checkin=2026-12-11&checkout=2026-12-12'],
    ['booking', '/booking.html?id=waitan-cloud&room=deluxe-river'],
    ['confirmation', '/confirmation.html'],
    ['trips', '/trips.html'],
    ['account', '/account.html'],
    ['login', '/login.html'],
    ['register', '/register.html'],
    ['help', '/help.html'],
    ['admin', '/admin.html']
  ];
  for (const [name, path] of pages) {
    consoleErrors = [];
    networkErrors = [];
    dataJSONRequests = [];
    await send('Page.navigate', { url: baseUrl + path });
    await delay(1500);

    const metrics = await evaluate(`(() => {
      const missingImages = [...document.images]
        .filter((img) => {
          const rect = img.getBoundingClientRect();
          const inViewport =
            rect.bottom > -100 &&
            rect.top < innerHeight + 100 &&
            rect.right > -100 &&
            rect.left < innerWidth + 100;
          return img.loading !== 'lazy' || inViewport;
        })
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.getAttribute('src'));
      return {
        title: document.title,
        h1: document.querySelector('h1')?.textContent.trim() || '',
        mainTextLength: document.querySelector('main')?.innerText.trim().length || 0,
        missingImages,
        overflowX: document.documentElement.scrollWidth > innerWidth + 2,
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: innerWidth,
        skeletons: document.querySelectorAll('.skeleton').length,
        cardCount: document.querySelectorAll('.jhy_v2_result-card, .jhy_v2_deal-card, .jhy_v2_trip-card, .jhy_v2_saved-group, .jhy_stay-card, .jhy_property-card, .jhy_trip-card, .jhy_faq-item').length,
        tabItems: [...document.querySelectorAll('.jhy_v2_tabbar .jhy_tab-link span:last-child')].map((item) => item.textContent.trim()),
        savedGroups: document.querySelectorAll('.jhy_v2_saved-group').length,
        greeting: document.querySelector('#accountGreetingV2')?.textContent.trim() || '',
        adminCards: document.querySelectorAll('.jhy_admin-entity-card').length,
        adminChartRows: document.querySelectorAll('.jhy_admin-chart-row').length
      };
    })()`);

    if (name === 'home') {
      metrics.inspirationInteraction = await evaluate(`(async () => {
        const coast = document.querySelector('[data-inspiration-tab="coast"]');
        const track = document.querySelector('#homeInspiration');
        const next = document.querySelector('#inspirationNext');
        const prev = document.querySelector('#inspirationPrev');
        if (!coast || !track || !next || !prev) return false;
        coast.click();
        await new Promise((resolve) => setTimeout(resolve, 280));
        const coastWasActive = coast.classList.contains('jhy_is-active');
        const coastCards = [...document.querySelectorAll('.jhy_v2_city-card')];
        const coastFiltered = coastCards.length > 0 && coastCards.every((card) =>
          ['三亚', '厦门', '杭州'].includes(card.dataset.inspirationCity)
        );
        const beforeStatus = document.querySelector('#inspirationStatus')?.textContent || '';
        next.click();
        await new Promise((resolve) => setTimeout(resolve, 520));
        const afterStatus = document.querySelector('#inspirationStatus')?.textContent || '';
        const moved = track.scrollLeft > 0 && beforeStatus !== afterStatus;
        const dots = document.querySelectorAll('.jhy_v2_inspiration-dot').length;
        const all = document.querySelector('[data-inspiration-tab="all"]');
        all?.click();
        await new Promise((resolve) => setTimeout(resolve, 220));
        return coastWasActive && coastFiltered && moved && dots >= 3 && all?.classList.contains('jhy_is-active');
      })()`);
      metrics.personalizationInteraction = await evaluate(`(async () => {
        const toggle = document.querySelector('#personalizeToggle');
        const panel = document.querySelector('#personalizePanel');
        const input = document.querySelector('[data-personalization-key="highRated"]');
        const save = document.querySelector('#personalizeSave');
        if (!toggle || !panel || !input || !save) return false;
        toggle.click();
        await new Promise((resolve) => setTimeout(resolve, 100));
        const opened = !panel.hidden && toggle.getAttribute('aria-expanded') === 'true';
        input.click();
        save.click();
        await new Promise((resolve) => setTimeout(resolve, 350));
        const stored = JSON.parse(localStorage.getItem('jhy_v2_personalization') || '{}');
        const summary = document.querySelector('#personalizeSummary')?.textContent || '';
        const saved = stored.highRated === true && summary.includes('1') && panel.hidden;
        toggle.click();
        await new Promise((resolve) => setTimeout(resolve, 60));
        input.click();
        save.click();
        await new Promise((resolve) => setTimeout(resolve, 260));
        const toast = document.querySelector('#toast');
        if (toast) {
          toast.classList.remove('jhy_v2_isvisible', 'jhy_is-visible');
          toast.hidden = true;
        }
        window.scrollTo(0, 0);
        return opened && saved && panel.hidden;
      })()`);
      metrics.marketingCarouselsInteraction = await evaluate(`(async () => {
        const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
        const deals = document.querySelector('#homeDeals');
        const dealsNext = document.querySelector('#dealsNext');
        const dealsStatus = document.querySelector('#dealsStatus');
        const dealsBefore = dealsStatus?.textContent || '';
        dealsNext?.click();
        await wait(520);
        const dealsMoved = Boolean(deals && deals.scrollLeft > 0 && dealsStatus?.textContent !== dealsBefore);
        if (deals) deals.scrollLeft = 0;
        await wait(120);

        const benefits = document.querySelector('#homeBenefits');
        const benefitsNext = document.querySelector('#benefitsNext');
        const benefitsStatus = document.querySelector('#benefitsStatus');
        const benefitsBefore = benefitsStatus?.textContent || '';
        benefitsNext?.click();
        await wait(520);
        const benefitsMoved = Boolean(benefits && benefits.scrollLeft > 0 && benefitsStatus?.textContent !== benefitsBefore);
        if (benefits) benefits.scrollLeft = 0;
        await wait(100);

        for (let index = 0; index < 3; index += 1) {
          const remove = document.querySelector('[data-recent-remove]');
          if (!remove) break;
          remove.click();
          await wait(280);
        }
        const hiddenCount = JSON.parse(localStorage.getItem('jhy_v2_recent_hidden') || '[]').length;
        const restore = document.querySelector('[data-recent-restore]');
        restore?.click();
        await wait(320);
        const restoredCount = document.querySelectorAll('.jhy_v2_recent').length;
        const restoredHidden = JSON.parse(localStorage.getItem('jhy_v2_recent_hidden') || '[]').length;
        const toast = document.querySelector('#toast');
        if (toast) {
          toast.classList.remove('jhy_v2_isvisible', 'jhy_is-visible');
          toast.hidden = true;
        }
        window.scrollTo(0, 0);
        return dealsMoved && benefitsMoved && hiddenCount === 3 && Boolean(restore) && restoredCount === 3 && restoredHidden === 0;
      })()`);
      metrics.favoriteToggle = await evaluate(`(async () => {
        const button = document.querySelector('[data-favorite-id]');
        if (!button) return false;
        const before = button.getAttribute('aria-pressed');
        button.click();
        await new Promise((resolve) => setTimeout(resolve, 650));
        const changed = before !== button.getAttribute('aria-pressed');
        button.click();
        await new Promise((resolve) => setTimeout(resolve, 650));
        const toast = document.querySelector('#toast');
        if (toast) {
          toast.classList.remove('jhy_v2_isvisible', 'jhy_is-visible');
          toast.hidden = true;
        }
        window.scrollTo(0, 0);
        return changed;
      })()`);
    }
    if (name === 'search') {
      metrics.searchToolsInteraction = await evaluate(`(async () => {
        const sortToggle = document.querySelector('#searchSortToggle');
        const sortPanel = document.querySelector('#searchSortPanel');
        const sortPrice = document.querySelector('[data-search-sort="price-asc"]');
        const mapToggle = document.querySelector('#searchMapToggle');
        const mapSheet = document.querySelector('#searchMapSheet');
        if (!sortToggle || !sortPanel || !sortPrice || !mapToggle || !mapSheet) return false;
        sortToggle.click();
        await new Promise((resolve) => setTimeout(resolve, 80));
        const sortOpened = !sortPanel.hidden;
        sortPrice.click();
        await new Promise((resolve) => setTimeout(resolve, 120));
        const sortLabel = document.querySelector('#searchSortLabel')?.textContent.trim() || '';
        mapToggle.click();
        await new Promise((resolve) => setTimeout(resolve, 120));
        const pins = document.querySelectorAll('.jhy_v2_map-pin');
        const mapOpened = !mapSheet.hidden && pins.length > 0;
        pins[0]?.click();
        await new Promise((resolve) => setTimeout(resolve, 300));
        const highlighted = document.querySelectorAll('.jhy_v2_result-card--highlight').length === 1 && mapSheet.hidden;
        const highChip = document.querySelector('[data-search-filter="high"]');
        highChip?.click();
        await new Promise((resolve) => setTimeout(resolve, 120));
        const filteredVisible = document.querySelectorAll('.jhy_v2_result-card').length > 0 && (highChip?.textContent || '').includes('(');
        document.querySelector('[data-search-filter="all"]')?.click();
        await new Promise((resolve) => setTimeout(resolve, 150));
        const restored = document.querySelectorAll('.jhy_v2_result-card').length > 0;
        sortToggle.click();
        await new Promise((resolve) => setTimeout(resolve, 50));
        document.querySelector('[data-search-sort="recommended"]')?.click();
        await new Promise((resolve) => setTimeout(resolve, 100));
        document.querySelector('#searchShareBtn')?.click();
        await new Promise((resolve) => setTimeout(resolve, 180));
        const toast = document.querySelector('#toast');
        if (toast) {
          toast.classList.remove('jhy_v2_isvisible', 'jhy_is-visible');
          toast.hidden = true;
        }
        window.scrollTo(0, 0);
        return sortOpened && sortLabel === '价格从低到高' && mapOpened && highlighted && filteredVisible && restored;
      })()`);
    }
    if (name === 'hotel') {
      metrics.atourInteractions = await evaluate(`(async () => {
        const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
        const photo = document.querySelector('[data-gallery-index="0"]');
        const lightbox = document.querySelector('#atourLightbox');
        photo?.click();
        await wait(80);
        const lightboxOpened = lightbox?.hidden === false;
        document.querySelector('#atourLightboxNext')?.click();
        const lightboxCount = document.querySelector('#atourLightboxCount')?.textContent.trim() || '';
        document.querySelector('#atourLightboxClose')?.click();
        const lightboxClosed = lightbox?.hidden === true;
        const feature = document.querySelector('.jhy_atour_feature');
        feature?.click();
        const featureActive = feature?.classList.contains('jhy_is-active') || false;
        document.querySelector('#atourGuestToggle')?.click();
        await wait(60);
        const guestOpened = document.querySelector('#atourGuestSheet')?.hidden === false;
        document.querySelector('#atourGuestClose')?.click();
        const guestClosed = document.querySelector('#atourGuestSheet')?.hidden === true;
        const toast = document.querySelector('#toast');
        if (toast) {
          toast.classList.remove('jhy_is-visible');
          toast.hidden = true;
        }
        window.scrollTo(0, 0);
        return lightboxOpened && lightboxCount === '2 / 5' && lightboxClosed && featureActive && guestOpened && guestClosed;
      })()`);
      metrics.reviewFormToggle = await evaluate(`(() => {
        const button = document.querySelector('#toggleReviewForm');
        const form = document.querySelector('#hotelReviewForm');
        if (!button || !form || button.hidden) return false;
        button.click();
        const opened = !form.hidden;
        button.click();
        return opened && form.hidden;
      })()`);
    }
    if (name === 'help') {
      metrics.faqToggle = await evaluate(`(() => {
        const button = document.querySelector('.jhy_faq-question');
        if (!button) return false;
        button.click();
        return button.getAttribute('aria-expanded') === 'true';
      })()`);
    }
    if (name === 'admin') {
      metrics.adminCrudUi = await evaluate(`(() => {
        document.querySelector('#adminCreate').click();
        const modal = document.querySelector('#adminModal');
        const fields = document.querySelectorAll('#adminFormFields input, #adminFormFields select, #adminFormFields textarea').length;
        const opened = !modal.hidden && fields >= 5;
        document.querySelector('#adminModalClose').click();
        return opened && modal.hidden;
      })()`);
    }

    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    writeFileSync(join(screenshots, `${name}-390x844.png`), Buffer.from(shot.data, 'base64'));
    if (['home', 'search', 'saved', 'trips', 'account'].includes(name)) {
      const layout = await send('Page.getLayoutMetrics');
      const contentSize = layout.cssContentSize || layout.contentSize;
      await evaluate(`(() => {
        document.querySelectorAll('.jhy_v2_tabbar').forEach((bar) => { bar.style.visibility = 'hidden'; });
        return true;
      })()`);
      const fullShot = await send('Page.captureScreenshot', {
        format: 'png',
        captureBeyondViewport: true,
        clip: {
          x: 0,
          y: 0,
          width: 390,
          height: Math.min(4000, Math.ceil(contentSize.height)),
          scale: 1
        }
      });
      await evaluate(`(() => {
        document.querySelectorAll('.jhy_v2_tabbar').forEach((bar) => { bar.style.visibility = ''; });
        return true;
      })()`);
      writeFileSync(join(screenshots, `${name}-full-390.png`), Buffer.from(fullShot.data, 'base64'));
    }
    results.push({
      name,
      path,
      ...metrics,
      dataJSONRequests: [...dataJSONRequests],
      consoleErrors: [...consoleErrors],
      networkErrors: [...networkErrors]
    });
  }

  consoleErrors = [];
  networkErrors = [];
  await send('Page.navigate', { url: baseUrl + '/index.html' });
  await delay(900);
  await evaluate(`(() => {
    const card = document.querySelector('[data-inspiration-city="东京"]');
    if (!card) return false;
    card.click();
    return true;
  })()`);
  await delay(900);
  const inspirationFlow = await evaluate(`(() => ({
    pathname: location.pathname,
    destination: new URLSearchParams(location.search).get('destination') || '',
    title: document.querySelector('#searchTopTitle')?.textContent.trim() || ''
  }))()`);
  results.push({
    name: 'inspiration-card-flow',
    ...inspirationFlow,
    consoleErrors: [...consoleErrors],
    networkErrors: [...networkErrors]
  });

  consoleErrors = [];
  networkErrors = [];
  await send('Page.navigate', { url: baseUrl + '/search.html?destination=%E4%B8%8A%E6%B5%B7' });
  await delay(900);
  await evaluate(`(() => {
    document.querySelector('#searchCriteriaToggle')?.click();
    return true;
  })()`);
  await delay(260);
  const criteriaShot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  writeFileSync(join(screenshots, 'search-criteria-390x844.png'), Buffer.from(criteriaShot.data, 'base64'));
  await evaluate(`(() => {
    const input = document.querySelector('#searchCriteriaDestination');
    if (input) input.value = '首尔';
    document.querySelector('#searchCriteriaForm')?.requestSubmit();
    return true;
  })()`);
  await delay(1100);
  const searchCriteriaFlow = await evaluate(`(() => ({
    pathname: location.pathname,
    destination: new URLSearchParams(location.search).get('destination') || '',
    title: document.querySelector('#searchTopTitle')?.textContent.trim() || '',
    cardTitle: document.querySelector('.jhy_v2_result-copy h2')?.textContent.trim() || '',
    sheetClosed: document.querySelector('#searchCriteriaSheet')?.hidden ?? false
  }))()`);
  results.push({
    name: 'search-criteria-flow',
    ...searchCriteriaFlow,
    consoleErrors: [...consoleErrors],
    networkErrors: [...networkErrors]
  });

  consoleErrors = [];
  networkErrors = [];
  await send('Page.navigate', { url: baseUrl + '/index.html' });
  await delay(900);
  await evaluate(`(() => {
    document.querySelector('[data-promo-claim="early2027"]')?.click();
    return true;
  })()`);
  await delay(1050);
  const promoFlow = await evaluate(`(() => ({
    pathname: location.pathname,
    promo: new URLSearchParams(location.search).get('promo') || '',
    offerVisible: document.querySelector('#searchActiveOffer')?.hidden === false,
    offerText: document.querySelector('#searchActiveOfferText')?.textContent.trim() || '',
    claimed: JSON.parse(localStorage.getItem('jhy_v2_claimed_promos') || '[]').includes('early2027')
  }))()`);
  results.push({
    name: 'promo-card-flow',
    ...promoFlow,
    consoleErrors: [...consoleErrors],
    networkErrors: [...networkErrors]
  });

  consoleErrors = [];
  networkErrors = [];
  await send('Page.navigate', { url: baseUrl + '/index.html' });
  await delay(900);
  await evaluate(`(() => {
    document.querySelector('.jhy_v2_benefit:not(.jhy_v2_benefit--filled)')?.click();
    return true;
  })()`);
  await delay(1000);
  const discountFlow = await evaluate(`(() => ({
    pathname: location.pathname,
    discount: new URLSearchParams(location.search).get('discount') || '',
    offerVisible: document.querySelector('#searchActiveOffer')?.hidden === false,
    offerText: document.querySelector('#searchActiveOfferText')?.textContent.trim() || ''
  }))()`);
  results.push({
    name: 'discount-benefit-flow',
    ...discountFlow,
    consoleErrors: [...consoleErrors],
    networkErrors: [...networkErrors]
  });

  await send('Page.navigate', { url: baseUrl + '/search.html?destination=%E4%B8%8A%E6%B5%B7' });
  await delay(850);
  await evaluate(`(() => {
    document.querySelector('#searchMapToggle')?.click();
    return true;
  })()`);
  await delay(260);
  const mapShot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  writeFileSync(join(screenshots, 'search-map-390x844.png'), Buffer.from(mapShot.data, 'base64'));
  await evaluate(`(() => {
    document.querySelector('#searchMapClose')?.click();
    return true;
  })()`);

  await send('Page.navigate', { url: baseUrl + '/index.html' });
  await delay(850);
  await evaluate(`(() => {
    document.querySelector('#personalizeToggle')?.click();
    return true;
  })()`);
  await delay(760);
  const personalizeShot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  writeFileSync(join(screenshots, 'home-personalization-390x844.png'), Buffer.from(personalizeShot.data, 'base64'));
  await evaluate(`(() => {
    document.querySelector('#personalizeToggle')?.click();
    return true;
  })()`);

  consoleErrors = [];
  networkErrors = [];
  await send('Page.navigate', {
    url: baseUrl + '/hotel-detail.html?id=atour-hongqiao&checkin=2026-12-11&checkout=2026-12-12&adults=2&children=0&rooms=1'
  });
  await delay(900);
  await evaluate(`(() => {
    document.querySelector('[data-atour-room-id="atour-king"]')?.click();
    return true;
  })()`);
  await delay(250);
  const atourRoomFlow = await evaluate(`(() => ({
    selectedRooms: document.querySelectorAll('.jhy_atour_room-card.jhy_is-selected').length,
    ctaText: document.querySelector('#atourSelectRoom')?.textContent.trim() || '',
    roomCount: document.querySelectorAll('.jhy_atour_room-card').length
  }))()`);
  results.push({
    name: 'atour-room-flow',
    ...atourRoomFlow,
    consoleErrors: [...consoleErrors],
    networkErrors: [...networkErrors]
  });

  consoleErrors = [];
  networkErrors = [];
  await send('Page.navigate', { url: baseUrl + '/login.html' });
  await delay(500);
  await evaluate(`(() => {
    localStorage.removeItem('jhy_booking_auth');
    sessionStorage.removeItem('jhy_booking_auth');
    document.querySelector('#demoLogin').click();
    document.querySelector('#loginForm').requestSubmit();
    return true;
  })()`);
  await delay(1000);
  const loginFlow = await evaluate(`(() => ({
    pathname: location.pathname,
    hasToken: Boolean(JSON.parse(localStorage.getItem('jhy_booking_auth') || 'null')?.token)
  }))()`);
  results.push({ name: 'login-flow', ...loginFlow, consoleErrors: [...consoleErrors], networkErrors: [...networkErrors] });

  await send('Emulation.setDeviceMetricsOverride', {
    width: 320,
    height: 700,
    deviceScaleFactor: 2,
    mobile: true
  });
  for (const [name, path] of pages) {
    consoleErrors = [];
    networkErrors = [];
    await send('Page.navigate', { url: baseUrl + path });
    await delay(550);
    const narrow = await evaluate(`(() => ({
      overflowX: document.documentElement.scrollWidth > innerWidth + 2,
      scrollWidth: document.documentElement.scrollWidth,
      viewportWidth: innerWidth
    }))()`);
    results.push({
      name: `${name}-320`,
      path,
      ...narrow,
      consoleErrors: [...consoleErrors],
      networkErrors: [...networkErrors]
    });
  }

  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true
  });
  consoleErrors = [];
  networkErrors = [];
  await send('Page.navigate', {
    url: baseUrl + '/booking.html?id=waitan-cloud&room=deluxe-river&checkin=2026-12-04&checkout=2026-12-06'
  });
  await delay(900);
  await evaluate(`(() => {
    document.querySelector('#guestName').value = 'JHY 测试用户';
    document.querySelector('#guestEmail').value = 'jhy@example.com';
    document.querySelector('#guestPhone').value = '13800138000';
    document.querySelector('#bookingTerms').checked = true;
    document.querySelector('#bookingForm').requestSubmit();
    return true;
  })()`);
  await delay(900);
  const flow = await evaluate(`(() => ({
    pathname: location.pathname,
    bookingNumber: document.querySelector('#bookingNumber')?.textContent || '',
    confirmedTotal: document.querySelector('#confirmedTotal')?.textContent || '',
    savedOrder: Boolean(new URLSearchParams(location.search).get('id'))
  }))()`);
  results.push({ name: 'booking-flow', ...flow, consoleErrors: [...consoleErrors], networkErrors: [...networkErrors] });

  writeFileSync(join(root, 'docs', 'mobile-test-report.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
} finally {
  socket?.close();
  spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
  await delay(900);
  try {
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  } catch {
    // Edge may keep a profile handle briefly after shutdown; the test result is already written.
  }
}
