/**
 * dsh-phone-sidebar-fix — host half（空壳）。
 *
 * 这个插件真正干的活全在 client.js：一条 CSS 覆盖。之所以还要一个 host 半边，
 * 是因为宿主按 `id` 认行，只有名字与裸包名一致的插槽才带 Client 模块；纯客户端
 * 也要有个可加载的入口，否则 profile 会因为找不到 apply 而报加载失败。
 *
 * 因此这里不倒腾任何服务、不注册任何工具，只留一个空的 apply。
 */

const NAME = 'dsh-phone-sidebar-fix'

function apply() {
  // 故意留空：服务端无事可做，真正的工作在浏览器侧。
}

export { apply, NAME as name }
export const inject = []
