# 拾知 Recall · AI 收藏夹管理与检索工具

**[打开网页体验](https://huangsddd.github.io/pm-portfolio/projects/recall/demo/)**　·　**[版本迭代记录](https://huangsddd.github.io/pm-portfolio/projects/recall/changelog/)**　·　[下载本地版及采集插件](https://github.com/huangsddd/pm-portfolio/releases/download/recall-v1.8/Recall-v1.8.zip)　·　[浏览源码与测试](toolkit/)　·　[下载源码工具包](https://github.com/huangsddd/pm-portfolio/releases/download/recall-v1.8/Recall-toolkit-v1.8.zip)

只记得“旅行相册”，想不起收藏时的标题？拾知把不同来源的收藏放在一起，结合关键词、主题和语义线索，帮你找回想看的内容。

## 用 18 条示例试一遍

1. 打开网页，搜索 **用户访谈**，查看标题直接命中的结果。
2. 换成 **旅行相册**，找到标题为“把旅行照片变成一本会翻页的相册”的卡片。
3. 清空搜索，点 **试用整理** 查看分类建议。正式整理时可核对建议、拖动改类、撤销操作。

![拾知收藏整理与检索演示](images/demo.gif)

## 选择使用方式

| 入口 | 适合的场景 |
| --- | --- |
| [在线体验](https://huangsddd.github.io/pm-portfolio/projects/recall/demo/) | 无需登录或安装，直接试用示例，也可手动导入。AI 功能会按需下载模型。 |
| [本地运行包](https://github.com/huangsddd/pm-portfolio/releases/download/recall-v1.8/Recall-v1.8.zip) | 解压后打开 `拾知 Recall.html`。内含本地模型和可选的 Chrome 采集器 1.6.0。 |
| [开发工具包](toolkit/) | 查阅网页模块、扩展源码、模型校验值和回归测试，用 Node.js 重建本地版。 |

收藏保存在当前浏览器。网页版与本地版分别存储，使用自己的数据前请留意备份。网页演示不会自动读取私人收藏。采集器在用户操作后读取已加载的列表，原帖联动只用于本地版，需要对应权限。加载网络封面和访问原帖需要联网。请只处理有权访问的内容。

[采集器安装和使用](toolkit/使用说明.txt) · [扩展源码](toolkit/拾知采集器/) · [网页源码](demo/index.html) · [模型来源和许可](demo/models/NOTICE.txt) · [返回作品集](../../)
