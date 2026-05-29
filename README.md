# 全球新闻雷达

Chrome / Edge Manifest V3 浏览器插件，用侧边栏聚合全球、经济、财经、科技、科学新闻，支持 RSS/API 优先、受控 HTML 解析、热度排序、本地收藏和用户自填 OpenAI / DeepL 密钥生成中文摘要。

## 开发

```bash
npm install
npm test
npm run build
```

构建产物在 `dist/`。在 Chrome 或 Edge 的扩展管理页开启开发者模式后，加载 `dist/` 即可试用。

## 使用

- 点击插件图标打开轻量弹窗，再进入侧边栏。
- 设置页可配置 OpenAI API Key、DeepL API Key、刷新间隔、通知阈值和新闻源。
- 默认每 30 分钟刷新一次；也可以在弹窗或侧边栏手动刷新。
- 自定义新闻源会请求对应站点的运行时访问权限。
