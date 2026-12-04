#!/usr/bin/env node
'use strict';
/*
 * 打包脚本：生成 CrazyGames 的 build-basic 与 build-full 两个构建包。
 * - build-basic：BUILD='basic'，广告关闭（Basic Launch）
 * - build-full ：BUILD='full'，广告启用（Full Launch）
 * 入口统一为 index.html（由 starwing.html 复制而来）。
 * 只打包游戏运行所需文件，排除开发资料、测试截图、xlsx、.ref、备份等。
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..'); // project root (the folder containing crazygames-release/)
const RELEASE = path.join(ROOT, 'crazygames-release');

// 需要打包的路径（相对项目根目录）
const ASSET_DIRS = ['audio', 'space_assets_v3', 'ui_assets'];
const JS_FILES = ['assets-v3.js', 'balance.js', 'combat.js', 'crazygames-sdk.js',
                  'emp-vfx.js', 'growth.js', 'meta.js', 'runtime.js', 'trial-v2.js'];
// 打包时排除的开发文档（不进入游戏包）
const EXCLUDE = new Set(['readme_cn.md', 'workbuddy_素材接入提示词.txt', '.ds_store', 'thumbs.db']);

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else if (EXCLUDE.has(entry.name.toLowerCase())) continue; // 排除开发文档
    else fs.copyFileSync(s, d);
  }
}

function build(name, buildFlag) {
  const out = path.join(RELEASE, name);
  // 不删除旧目录（避免中文路径下安全删除机制拦截），直接覆盖写入
  fs.mkdirSync(out, { recursive: true });

  // 1. 入口 index.html（复制 starwing.html）
  fs.copyFileSync(path.join(ROOT, 'starwing.html'), path.join(out, 'index.html'));

  // 2. JS 文件
  for (const f of JS_FILES) {
    let content = fs.readFileSync(path.join(ROOT, f), 'utf8');
    if (f === 'crazygames-sdk.js') {
      // 注入构建配置
      content = content.replace(/const BUILD = 'basic';/, `const BUILD = '${buildFlag}';`);
    }
    fs.writeFileSync(path.join(out, f), content);
  }

  // 3. 资源目录
  for (const d of ASSET_DIRS) copyDir(path.join(ROOT, d), path.join(out, d));

  console.log(`[${name}] 构建完成 -> ${out}`);
  return out;
}

function zip(name, dir) {
  const zipPath = path.join(RELEASE, name);
  const dirAbs = path.join(RELEASE, dir);
  try {
    // 使用 PowerShell 的 Compress-Archive（Windows 自带，无需额外依赖）
    const ps = `Compress-Archive -Path '${dirAbs}\\*' -DestinationPath '${zipPath}' -Force`;
    execSync(`powershell -NoProfile -Command "${ps}"`, { stdio: 'inherit' });
    console.log(`[zip] ${name} 已生成`);
  } catch (e) {
    console.error(`[zip] ${name} 打包失败:`, e.message);
  }
}

// 执行
const basic = build('build-basic', 'basic');
const full = build('build-full', 'full');

zip('game-basic.zip', 'build-basic');
zip('game-full.zip', 'build-full');

// 统计包体
function dirSize(d) {
  let total = 0;
  for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, entry.name);
    if (entry.isDirectory()) total += dirSize(p);
    else total += fs.statSync(p).size;
  }
  return total;
}
function fileCount(d) {
  let c = 0;
  for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
    if (entry.isDirectory()) c += fileCount(path.join(d, entry.name));
    else c++;
  }
  return c;
}
for (const d of ['build-basic', 'build-full']) {
  const p = path.join(RELEASE, d);
  console.log(`[${d}] 大小: ${(dirSize(p) / 1048576).toFixed(2)}MB, 文件数: ${fileCount(p)}`);
}

console.log('\n打包完成。');
