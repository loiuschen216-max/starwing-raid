# STARWING RAID

一款太空主题的街机射击 H5 小游戏。玩家操控战机在星空中穿梭，击败敌机与 Boss，收集道具升级成长。

## 游戏预览

![STARWING RAID 封面](screenshots/cover.png)

|  |  |
|--|--|
| ![游戏截图 1](screenshots/screenshot_1.png) | ![游戏截图 2](screenshots/screenshot_2.png) |
| ![游戏截图 3](screenshots/screenshot_3.png) | ![游戏截图 4](screenshots/screenshot_4.png) |

## 技术栈

- 原生 HTML5 + Canvas + JavaScript
- 无外部框架依赖，纯静态资源，可直接部署到任意静态托管

## 目录结构

```
starwing-raid/
├── starwing.html        # 游戏主入口
├── runtime.js           # 核心运行循环
├── combat.js            # 战斗系统
├── growth.js            # 成长/升级系统
├── balance.js           # 数值平衡
├── meta.js              # 元数据与配置
├── assets-v3.js         # 资源清单
├── emp-vfx.js           # 特效
├── crazygames-sdk.js    # CrazyGames 平台桥接
├── audio/               # 音频资源
├── space_assets_v3/     # 游戏美术素材
└── ui_assets/           # UI 素材
```

## 运行方式

直接用浏览器打开 `starwing.html`，或将整个目录部署到任意静态服务器即可运行。

## 平台

- itch.io
- CrazyGames（准备中）
