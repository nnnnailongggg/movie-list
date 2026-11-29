# 银幕手记

这是当前影单的静态网站源文件。基线为 120 部作品、6 个分类，默认四列、每页 16 部，共 8 页。部署无需安装依赖或执行构建命令。

## 部署到 GitHub Pages

1. 解压 ZIP，将解压出来的文件及 `img/` 目录放在自己仓库的根目录。确认仓库文件列表直接显示 `index.html`，并保留空文件 `.nojekyll`。使用 GitHub 免费账户时可使用公开仓库。
2. 在仓库的 **Settings → Pages** 页面，将 Source 设为 **Deploy from a branch**，选择 **main** 和 **/ (root)**，保存。
3. 等部署完成后，从同一页面打开 GitHub 给出的网址，再用未登录窗口确认首页可访问。普通项目仓库的默认地址通常为 `https://用户名.github.io/仓库名/`。

官方说明见 [GitHub Pages 发布源配置](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

## 文件

| 文件 | 用途 |
| --- | --- |
| `index.html` | 网站入口、导航和详情弹窗 |
| `style.css` | 原有排版、四列海报网格及手机样式 |
| `app.js` | 搜索、分类、排序、翻页、精选轮播、影片详情与想看收藏 |
| `catalog.json` | 作品资料、简介、推荐分、分类及观影手记 |
| `img/` | 本地封面与精选展示所用图片 |
| `MAINTENANCE.md` | 后续更新、核验与回滚步骤 |

在电脑本地预览时，进入解压目录运行 `python -m http.server 8000`，再打开 `http://localhost:8000/`。通过 HTTP 加载能让浏览器正常读取片单数据文件。
