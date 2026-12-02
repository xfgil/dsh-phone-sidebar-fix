/**
 * dsh-phone-sidebar-fix — browser half.
 *
 * 它只管一件事：把手机窄屏下侧边栏的层级抬回宿主抽屉遮罩之上。
 *
 * 起因（2026-11-17）：手机上点开侧边栏，整块发暗、点不动，而且手指在侧边栏
 * 上滑动，滚动会透过它落到右边的会话正文上。
 *
 * 根因：宿主 AppFrame 在窄屏（视口 < 768）把侧边栏做成抽屉，遮罩那一层是
 *
 *   .drawerMask{ z-index: 70 }
 *   .frame[data-sidebar-drawer]:not([data-sidebar-collapsed]) .drawerMask{
 *     opacity: 1; pointer-events: auto;
 *   }
 *
 * 展开时点击和滚动都归它。宿主同时给 sidebarCol 在抽屉态设了 z-index: 71，
 * 本来正好压在遮罩上面。可是 maid-atelier 皮肤里有一条写死的
 *
 *   body[data-dsh-maid-atelier] [id=root]>div[data-slot=root]>div[class*=frame]
 *     :not([data-sidebar-collapsed]) [class*=sidebarCol]{ z-index: 60 !important }
 *
 * 60 比 70 小，于是侧栏沉到遮罩底下：视觉上被那层半透明黑加背景模糊压暗，
 * 交互上手指全落在遮罩上——遮罩自己不滚，滚动链就继续往上跑到正文容器，
 * 也就是「滑动透过侧栏」。两件事是同一个原因，不是两个毛病。
 *
 * 「低版本没这问题」是佐证：皮肤还是 10-18 那版，一个字没改；DSH 从 0.2.0
 * 升到 0.2.2-rc.1，遮罩的层级跨过了 60。
 *
 * 为什么不在皮肤里改：皮肤装在 node_modules，升级会抹掉。这里用一条特异性
 * 更高的规则压回去，皮肤怎么升都不影响。
 *
 * 特异性算账（两边都带 !important，比的就是特异性）：
 *   皮肤那条：元素 body + div + div = 3，类/属性 6 个 —— (0, 6, 3)
 *   本插件　：再在前面加一个 html 元素，其余一模一样 —— (0, 6, 4)  → 赢
 *
 * 只改 z-index，不碰 width / position / overflow 那些——抽屉的形态和动画
 * 全部保持皮肤原样。取值 72 而不是 71，是给宿主以后可能再把遮罩挪高一格
 * 留点余量；真挪过 72 就再把这里加一。
 *
 * topbar / rail 两种导航方式不走抽屉，本来就没事；这条规则在那两个模式下
 * 同样会命中 sidebarCol，但只是把层级抬高，不改变布局，所以不额外排除。
 */

window.__ModuleLoader__.load({
  id: 'dsh-phone-sidebar-fix',
  factory(require) {
    const module = { exports: {} }
    const exports = module.exports

    const NAME = 'dsh-phone-sidebar-fix'
    const STYLE_ID = 'dsh-phone-sidebar-fix-style'

    const CSS = [
      'html body[data-dsh-maid-atelier] [id=root]>div[data-slot=root]>div[class*=frame]:not([data-sidebar-collapsed]) [class*=sidebarCol] {',
      '  z-index: 72 !important;',
      '}',
    ].join('\n')

    function installStyle() {
      if (typeof document === 'undefined') return
      if (document.getElementById(STYLE_ID) !== null) return
      const host = document.head ?? document.documentElement
      if (host === null || host === undefined) return
      const el = document.createElement('style')
      el.id = STYLE_ID
      el.textContent = CSS
      host.appendChild(el)
    }

    function apply() {
      // head 一般已经在了；万一还没有，等 DOM 就绪再挂。
      if (typeof document === 'undefined') return
      if (document.head !== null && document.head !== undefined) installStyle()
      else document.addEventListener('DOMContentLoaded', installStyle, { once: true })
    }

    exports.apply = apply
    exports.inject = []
    exports.name = NAME
    return module.exports
  },
})
