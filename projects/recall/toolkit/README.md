# 拾知 Recall 1.8 开发工具包

[在线体验](https://huangsddd.github.io/pm-portfolio/projects/recall/demo/) · [本地运行包](https://github.com/huangsddd/pm-portfolio/releases/download/recall-v1.8/Recall-v1.8.zip) · [回到项目](../)

## 在本地构建

使用 Node.js 18 或更高版本。构建只依赖 Node.js 内置模块，无需安装 npm 依赖。

**克隆仓库后运行**

```sh
git clone --depth 1 https://github.com/huangsddd/pm-portfolio.git
cd pm-portfolio/projects/recall/toolkit
node build.cjs
```

**只下载了源码压缩包时**，请另行解压上方的本地运行包，将其中的 `拾知AI` 目录里的 `bge.js`、`clip.js`、`ocr.js` 复制到本工具包同名目录，在有 `build.cjs` 的目录运行 `node build.cjs`。

构建脚本优先校验已有模型。缺少模型时，它从仓库的 [网页模型分片](../demo/models/) 解压，核对 SHA-256 后生成本地文件，再合并源码。执行构建会重新生成同目录的 `拾知 Recall.html`。用桌面 Chrome 打开该文件，保留原文件名与相邻的模型目录。可选扩展的安装与权限说明见 [使用说明](使用说明.txt)。

## 按功能读代码

| 任务 | 入口 |
| --- | --- |
| 数据导入与列表 | [app.js](源码/app.js) · [import.js](源码/import.js) |
| 查询与排序 | [fast.js](源码/fast.js) · [semantic.js](源码/semantic.js) · [fusion.js](源码/fusion.js) |
| 文本、图像和封面识字 | [encoder.js](源码/encoder.js) · [vision-worker.js](源码/vision-worker.js) · [ocr-worker.js](源码/ocr-worker.js) |
| 一键整理与手工纠错 | [cascade.js](源码/cascade.js) · [review.js](源码/review.js) · [drag.js](源码/drag.js) |
| 浏览器扩展 | [权限声明](拾知采集器/manifest.json) · [采集入口](拾知采集器/popup.js) · [原帖处理](拾知采集器/post.js) |

## 复测

完成构建后，在本目录运行以下脚本。默认使用 Windows 常见位置的 Chrome，其他环境请将 `CHROME_PATH` 设为 Chrome 可执行文件路径。脚本创建独立临时浏览器配置，使用构造样例，部分网络结果由测试模拟。临时配置和截图会保留在系统临时目录。

```sh
node 测试/library18.cjs
node 测试/night17.cjs
node 测试/flow16.cjs
node 测试/batch16.cjs
node 测试/check.cjs
```

[复测说明](测试/复测说明.md) · [模型来源](拾知AI/来源.txt) · [模型许可](../demo/models/NOTICE.txt) · [图标许可](源码/LICENSE-lucide.txt)

本目录构建的是本地发行版。网页演示使用独立的浏览器存储标识，按需加载模型分片。[线上页面源码](../demo/index.html)中包含相应的加载逻辑。源码里的模型打包脚本供研究原始权重处理流程，需要另行准备原始资源，日常构建直接使用预打包模型。
