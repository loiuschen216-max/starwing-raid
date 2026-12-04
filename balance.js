'use strict';
const VBalance = (() => {
  function createPool(cap) {
    if (!Number.isSafeInteger(cap) || cap < 1) throw new RangeError('Pool capacity must be a positive integer');
    const free = [], used = new Set(), present = new Set();
    function acquire() {
      if (used.size === cap) return null;
      const item = free.pop() || {};
      used.add(item);
      return item;
    }
    function release(item) {
      if (!used.delete(item)) return;
      for (const key of Object.keys(item)) delete item[key];
      free.push(item);
    }
    // 宿主可直接过滤或替换数组；只在下一次更新边界回收，不改宿主数组。
    function sync(active) {
      present.clear();
      for (const item of active) present.add(item);
      for (const item of used) if (!present.has(item)) release(item);
      present.clear();
    }
    return Object.freeze({acquire, release, sync, get size() { return used.size + free.length; }});
  }
  return Object.freeze({bossTime:90, enemyBulletCap:180, shotCap:160, particleCap:220,
    enemyCap:32, wallFirst:6, wallPeriod:7, createPool});
})();
