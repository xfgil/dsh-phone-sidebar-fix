# dsh-phone-sidebar-fix

修手机窄屏下侧边栏「发暗、点不动、滑动穿透到正文」的问题。

## 现象

手机竖屏（CSS 宽度 ≤ 768）打开 DSH，点左上角展开侧边栏：

- 侧边栏整块变暗，像盖了一层半透明黑；
- 侧边栏里的按钮点不动；
- 手指在侧边栏上上下滑，右边的会话正文跟着滚。

## 原因

宿主在窄屏把侧边栏做成抽屉。抽屉的遮罩层是：

```css
.drawerMask { z-index: 70 }
.frame[data-sidebar-drawer]:not([data-sidebar-collapsed]) .drawerMask {
  opacity: 1;
  pointer-events: auto;   /* 点击和滚动都归它 */
}
```

宿主同时给侧边栏在抽屉态设了 `z-index: 71`，本来正好压在遮罩之上。但 maid-atelier 皮肤里有一条写死的规则把它压了下来：

```css
body[data-dsh-maid-atelier] [id=root]>div[data-slot=root]>div[class*=frame]
  :not([data-sidebar-collapsed]) [class*=sidebarCol] { z-index: 60 !important }
```

60 小于 70，侧边栏沉到遮罩下面。于是：

- 视觉上，那层 `background: var(--dsw-alias-bg-mask-1)` + `backdrop-filter` 把它压暗；
- 交互上，手指全落在遮罩上，遮罩自己不滚，滚动链继续传到正文容器。

两件事同一个原因。

DSH 从 0.2.0 升到 0.2.2-rc.1 之后才出现——皮肤没变，宿主遮罩的层级跨过了 60。

## 做法

只加一条 CSS，把侧边栏抬到 72：

```css
html body[data-dsh-maid-atelier] [id=root]>div[data-slot=root]>div[class*=frame]
  :not([data-sidebar-collapsed]) [class*=sidebarCol] { z-index: 72 !important }
```

比皮肤那条多一个 `html` 元素，特异性 (0,6,5) 对 (0,6,4)，同为 `!important` 时压得过去。只动 `z-index`，不碰宽度、定位、溢出，抽屉的形态和动画照旧。

## 为什么不改皮肤

皮肤装在 `node_modules`，升级会抹掉。做成插件，皮肤怎么升都不受影响。

## 安装

```bash
dsh plugin --profile desktop add link:D:/Plugins/dsh-phone-sidebar-fix
```

装完刷新页面。手机上那个抽屉再点开，应当不再发暗、可以点、滑动不再穿透。

## 卸载

```bash
dsh plugin --profile desktop remove dsh-phone-sidebar-fix
```

## 注意

- 只对 maid-atelier 皮肤、只在窄屏抽屉态生效，桌面和横屏不受影响。
- 如果日后宿主调整了遮罩层级、问题重新出现，改 `client.js` 里的 `72` 即可。
- 不适用其他皮肤：别的皮肤如果也把 `sidebarCol` 的 `z-index` 写死得比 70 低，同样会中招，把 CSS 里 `[data-dsh-maid-atelier]` 换成对应属性即可。

## 装

```bash
pnpm add git+https://github.com/xfgil/dsh-phone-sidebar-fix.git
```

然后在 profile 的 `dsh.profile.bundles` 里加一条，重启生效。

## 环境要求

- DSH `>=0.2.0-rc.2`
- Node `>=22`

## 免责声明

自用工具，按「原样」提供，不附带任何担保。作者不对使用后果承担责任。

## License

MIT