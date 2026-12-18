# 毕业出二手

纯静态网页（原生 HTML/CSS/JS，无构建、无依赖），展示 `items.json` 中的全部闲置，页头附微信二维码。

- **汽车区**：`cat` 为 `"汽车"` 的条目单独显示在页头下方的「汽车」区块（桌面左图右信息的大卡片），不参与分类筛选和排序。
- **其他闲置区**：其余条目放在「其他闲置」网格，带分类筛选与排序（默认价格从高到低）。
- **页头统计**：三个统计块（件数 / 售价合计 / 参考原价合计）直接读取 `items.json` 的 `summary`，它应是**不含汽车**的其他闲置合计，改动条目时需手动同步。

## 文件

| 文件 | 作用 |
|---|---|
| `index.html` | 页面骨架与灯箱 |
| `styles.css` | 样式（暖纸清单风） |
| `app.js` | 渲染统计块、汽车区与其他闲置卡片、分类筛选、排序、缩略图切换、灯箱 |
| `data.js` | 由 `items.json` 原样生成的数据（`window.SALE_DATA`） |
| `photos/` | 网页用图 |
| `media/` | 视频及封面（`videos` 字段引用，只在灯箱里加载 mp4） |
| `assets/` | 页头微信二维码 `wechat-qr.jpg` |

## 本地预览

直接双击 `index.html`（file:// 可用），或：

```sh
python3 -m http.server 8000   # 然后打开 http://localhost:8000/
```

## 修改数据

只改 `items.json`，然后重新生成 `data.js`：

```sh
python3 -c 'import json; d=json.load(open("items.json",encoding="utf-8")); open("data.js","w",encoding="utf-8").write("// 由 items.json 原样生成，请勿手改；修改 items.json 后按 README 重新生成。\nwindow.SALE_DATA = "+json.dumps(d,ensure_ascii=False,indent=2)+";\n")'
```

## 部署到 GitHub Pages

1. 把 `index.html`、`styles.css`、`app.js`、`data.js`、`photos/`、`media/`、`assets/` 放到仓库根目录并推送（`photos-orig/`、`design/` 不需要发布）。
2. 仓库 Settings → Pages → Source 选 “Deploy from a branch”，分支选 `main`、目录 `/ (root)`。
3. 访问 `https://<用户名>.github.io/<仓库名>/`。所有资源都是相对路径，子路径下可直接使用。
