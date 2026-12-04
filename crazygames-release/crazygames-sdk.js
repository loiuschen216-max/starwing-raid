'use strict';
/*
 * CrazyGames SDK V3 桥接层（HTML5）
 * ---------------------------------------------------------------
 * 职责：
 *  1. 检测 CrazyGames 运行环境（crazygames / local / disabled）。
 *  2. 异步初始化 SDK，任何失败都不阻塞游戏运行。
 *  3. 上报 gameplayStart / gameplayStop / loadingStart / loadingStop。
 *  4. Data 模块与 localStorage 双写（本地与平台账号进度一致）。
 *  5. 预留 midgame / rewarded / banner 广告接口（Basic Launch 默认关闭）。
 *
 * 使用约定：
 *  - 游戏加载阶段调用 CrazyBridge.loadingStart()，资源就绪后 loadingStop()。
 *  - 进入/恢复玩法调用 gameplayStart()，进入菜单/暂停/结算调用 gameplayStop()。
 *  - 存档统一走 CrazyBridge.save() / CrazyBridge.load()（内部优先 Data 模块，
 *    不可用时回退 localStorage）。
 */
const CrazyBridge = (() => {
  const READY = Symbol('ready');
  const BUILD = 'basic';            // 'basic' 或 'full'；由构建配置决定广告是否启用

  // ===== 环境与 SDK 引用 =====
  let sdk = null;                   // window.CrazyGames.SDK
  let inited = false;
  let initError = null;
  let environment = 'disabled';     // crazygames | local | disabled
  const pendingInit = [];

  function detect() {
    try {
      if (typeof window !== 'undefined' && window.CrazyGames && window.CrazyGames.SDK) {
        sdk = window.CrazyGames.SDK;
        environment = sdk.environment || 'disabled';
      }
    } catch (_) { sdk = null; environment = 'disabled'; }
    return sdk;
  }

  function isCrazy() { return environment === 'crazygames'; }
  function isLocal() { return environment === 'local'; }
  function isAvailable() { return !!(sdk && (environment === 'crazygames' || environment === 'local')); }
  function isAdsEnabled() { return BUILD === 'full' && isCrazy(); }

  // ===== SDK 初始化（异步，幂等） =====
  function init() {
    detect();
    if (inited) return Promise.resolve(sdk);
    inited = true;
    if (!sdk) { initError = 'SDK not present'; return Promise.resolve(null); }
    return sdk.init().then(() => {
      return sdk;
    }).catch(e => {
      initError = e && e.message ? e.message : String(e);
      console.warn('[CrazyBridge] SDK init failed:', initError);
      return null; // 初始化失败不阻塞游戏
    });
  }

  // ===== 安全调用：仅在 SDK 可用时执行，异常吞掉 =====
  function safe(fn) {
    try { if (isAvailable()) { const r = fn(sdk); return r instanceof Promise ? r : Promise.resolve(r); } }
    catch (e) { /* 忽略 */ }
    return Promise.resolve(null);
  }

  // ===== 加载事件 =====
  function loadingStart() { return safe(s => s.game.loadingStart()); }
  function loadingStop()  { return safe(s => s.game.loadingStop()); }

  // ===== 玩法事件 =====
  function gameplayStart() { return safe(s => s.game.gameplayStart()); }
  function gameplayStop()  { return safe(s => s.game.gameplayStop()); }

  // 庆祝时刻（击败 Boss / 破纪录等，少量使用）
  function happytime() { return safe(s => s.game.happytime()); }

  // ===== 数据存储：优先 Data 模块，回退 localStorage =====
  // 注意：Data 模块仅面向登录用户；guest 数据由 SDK 内部落到 localStorage。
  const LS_PREFIX = 'starwing:';

  function save(key, value) {
    const v = JSON.stringify(value);
    // 始终写 localStorage（本地调试 + guest 兜底）
    try { localStorage.setItem(LS_PREFIX + key, v); } catch (_) {}
    // 平台环境下再写 Data 模块（跨设备同步）
    return safe(s => s.data.setItem(key, v));
  }

  function load(key, fallback) {
    // 平台环境优先读 Data 模块
    if (isAvailable()) {
      return safe(s => {
        const raw = s.data.getItem(key);
        if (raw != null) {
          try { return JSON.parse(raw); } catch (_) { return fallback; }
        }
        return fallback;
      }).catch(() => fallback);
    }
    // 本地环境读 localStorage
    try {
      const raw = localStorage.getItem(LS_PREFIX + key);
      return Promise.resolve(raw != null ? JSON.parse(raw) : fallback);
    } catch (_) { return Promise.resolve(fallback); }
  }

  // ===== 广告：midgame / rewarded / banner =====
  // 说明：广告仅在 Full Launch + CrazyGames 环境启用；Basic Launch 下返回“不可用”。
  // 所有回调均为官方回调（adStarted/adFinished/adError），不伪造播放成功。

  function requestMidgame(callbacks) {
    if (!isAdsEnabled()) {
      if (callbacks && callbacks.adError) callbacks.adError({ code: 'adsDisabled', message: 'Ads disabled (Basic Launch / non-CrazyGames environment)' });
      return Promise.resolve(false);
    }
    return safe(s => s.ad.requestAd('midgame', {
      adStarted: () => { callbacks && callbacks.adStarted && callbacks.adStarted(); },
      adFinished: () => { callbacks && callbacks.adFinished && callbacks.adFinished(); },
      adError: (e) => { callbacks && callbacks.adError && callbacks.adError(e); }
    })).then(() => true);
  }

  function requestRewarded(callbacks) {
    if (!isAdsEnabled()) {
      if (callbacks && callbacks.adError) callbacks.adError({ code: 'adsDisabled', message: 'Ads disabled (Basic Launch / non-CrazyGames environment)' });
      return Promise.resolve(false);
    }
    return safe(s => s.ad.requestAd('rewarded', {
      adStarted: () => { callbacks && callbacks.adStarted && callbacks.adStarted(); },
      adFinished: () => { callbacks && callbacks.adFinished && callbacks.adFinished(); },
      adError: (e) => { callbacks && callbacks.adError && callbacks.adError(e); }
    })).then(() => true);
  }

  function requestBanner(containerId, width, height) {
    if (!isAdsEnabled()) return Promise.resolve(false);
    return safe(s => s.banner.requestBanner({ id: containerId, width, height })).then(() => true).catch(() => false);
  }

  function clearBanner(containerId) {
    if (!isAdsEnabled()) return Promise.resolve(false);
    return safe(s => s.banner.clearBanner(containerId)).then(() => true).catch(() => false);
  }

  return {
    init, environment: () => environment, isCrazy, isLocal, isAvailable, isAdsEnabled,
    loadingStart, loadingStop, gameplayStart, gameplayStop, happytime,
    save, load, requestMidgame, requestRewarded, requestBanner, clearBanner,
    get ready() { return inited; }, get error() { return initError; }
  };
})();
