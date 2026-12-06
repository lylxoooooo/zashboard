# zashboard

An independently maintained fork of [Zephyruso/zashboard](https://github.com/Zephyruso/zashboard), a dashboard using the Clash API.

基于原版 Zashboard 3.30.0 的独立维护分支。以稳定、兼容、最小改动为原则，延续原有界面与交互体验。

[![Build and Deploy](https://github.com/lylxoooooo/zashboard/actions/workflows/deploy.yml/badge.svg)](https://github.com/lylxoooooo/zashboard/actions/workflows/deploy.yml) [![Release](https://img.shields.io/github/v/release/lylxoooooo/zashboard)](https://github.com/lylxoooooo/zashboard/releases) [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

<p align="center">
  <img src="./readme/pc.png" height="300" alt="Desktop dashboard">
  <img src="./readme/mobile.png" height="300" alt="Mobile dashboard">
</p>

## Maintenance / 维护方向

- Preserve the original design, interactions, and Mihomo API behavior.
- Prefer native subscription metadata; support compatible File Provider traffic and expiry snapshots.
- Display subscription expiry dates on individual traffic overview cards.
- Independently build and publish all seven existing font variants.
- Use this fork for dashboard update checks, with the core still controlling the actual download URL.

保留原作者的优秀设计与操作习惯，优先解决实际使用中的兼容性问题。文件订阅支持流量及套餐到期时间识别，首页各机场卡片新增到期时间，并使用本仓库独立构建、发布和检查更新。

See [CHANGELOG](./CHANGELOG.md) for version history.

## Requirements / 使用要求

Browser support inherited from upstream:

- Chrome 111 or later (March 2023)
- Firefox 128 or later (July 2024)
- Safari 16.4 or later (March 2023)
- Not supported on iOS 16.4 jailbroken version.

> [!WARNING]
> Support for sing-box has been removed upstream. [Learn more](./docs/sing-box-deprecation.md).

## Download / 下载

This fork publishes static builds to its own branches. No separately hosted online dashboard or prebuilt Docker image is provided at present.

| Variant / 字体版本 | Published ZIP / 下载 |
| --- | --- |
| All fonts / 完整字体 | [gh-pages.zip](https://github.com/lylxoooooo/zashboard/archive/refs/heads/gh-pages.zip) |
| No fonts / 系统字体 | [gh-pages-no-fonts.zip](https://github.com/lylxoooooo/zashboard/archive/refs/heads/gh-pages-no-fonts.zip) |
| CDN fonts / CDN 字体 | [gh-pages-cdn-fonts.zip](https://github.com/lylxoooooo/zashboard/archive/refs/heads/gh-pages-cdn-fonts.zip) |
| Fira Sans | [gh-pages-firasans-only.zip](https://github.com/lylxoooooo/zashboard/archive/refs/heads/gh-pages-firasans-only.zip) |
| MiSans | [gh-pages-misans-only.zip](https://github.com/lylxoooooo/zashboard/archive/refs/heads/gh-pages-misans-only.zip) |
| PingFang / 苹方 | [gh-pages-pingfang-only.zip](https://github.com/lylxoooooo/zashboard/archive/refs/heads/gh-pages-pingfang-only.zip) |
| Sarasa / 更纱黑体 | [gh-pages-sarasa-only.zip](https://github.com/lylxoooooo/zashboard/archive/refs/heads/gh-pages-sarasa-only.zip) |

CDN fonts are loaded from unpkg.com; use a bundled-font or system-font variant if that service is slow or unavailable. Versioned release archives, when available, are listed on the [Releases page](https://github.com/lylxoooooo/zashboard/releases).

## Mihomo installation / 安装与更新

Set the core's dashboard download URL to the chosen branch archive. For the complete font variant:

```yaml
external-ui: ui
external-ui-name: zashboard
external-ui-url: "https://github.com/lylxoooooo/zashboard/archive/refs/heads/gh-pages.zip"
```

Apply the core configuration before updating the dashboard. Keep your existing controller address, secret and local UI path as appropriate for your installation.

- **Manual update:** the dashboard asks Mihomo to download from the configured `external-ui-url`.
- **Update check:** the dashboard checks the published build manifest in this fork for its installed font variant.
- **Automatic update:** if enabled, detection invokes the same core update API. Use a matching font variant in the core URL.
- **Migration:** after changing the URL from upstream, manually update once to install this fork's update-check logic.

手动更新与自动更新的实际下载均由 Mihomo 的 `external-ui-url` 决定。首次迁移需要手动更新一次，并保持所选字体版本一致。

## File Provider subscription information / 本地订阅信息

Native `subscriptionInfo` takes priority. If a File Provider has no valid native information, the dashboard accepts a complete, unambiguous pair of metadata node names such as:

```text
Traffic: 12.5 GB | 100 GB
Expire: 2030-12-15

当前流量：25.75G / 200.00G
到期时间：2030-12-20
```

Supported names may also have an `F-` or `I-` prefix. Keep these metadata nodes in the Provider API output; your routing groups may exclude them. Values are snapshots from the local subscription file, not real-time usage. The original traffic display uses binary units; upload and download cannot be recovered separately from a combined usage value. Unsupported or incomplete formats are left unchanged.

本地文件中的流量及日期为下载时的快照，不会自动向机场查询实时流量；更新本地订阅文件并重新载入后才会刷新。

## Build from source / 源码构建

Use Node.js 24 and the pnpm version specified in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm run type-check
node --test test/dashboard-update.test.mjs test/file-subscription-info.test.mjs
pnpm run build
```

Build output is in `dist/`. The inherited Dockerfile is available for local builds, but this fork does not currently publish container images.

## Tips

1. The connection table can be dragged with the left mouse button, and right-clicking can copy cell content.
2. Right-clicking on a node / node group card will perform a speedtest for the node / node group.
3. The proxy group sorting is based on the node order in the GLOBAL group, which follows the configuration file order. If you need custom ordering, you can specify the order by overriding the GLOBAL group.
4. The dashboard supports PWA (Progressive Web App), which can provide a native app-like experience on mobile devices through "Add to Home Screen".
5. The dashboard's upgrade button and auto-upgrade functionality require proper configuration of the core's UI download path ([mihomo](https://wiki.metacubex.one/config/general/#_9)), otherwise clicking update may result in updating to the core's default panel.

## 提示

1. 连接表格可被鼠标左键拖动，右键可复制单元格内容。
2. 右键点击节点/节点组卡片可对节点/节点组进行测速。
3. 面板的节点组排序是根据GLOBAL组中的节点顺序排序的，即按配置文件的顺序，如果你需要自定义顺序，可通过覆盖GLOBAL组指定顺序
4. 面板支持PWA（Progressive Web App），可以在移动设备上通过"添加到主屏幕"获得类原生app的体验
5. 面板的更新按钮和自动更新功能需要正确的配置核心的ui下载路径 ([mihomo](https://wiki.metacubex.one/config/general/#_9)), 否则可能会在点击更新后更新为核心默认面板

## URL params format

#### basic example

http://host:port/#/setup?hostname=ipordomain&port=9090&secret=123456

1. **`protocol`**
   - Determines the protocol, `http` or `https`.
   - Default: current page protocol
   - The legacy `http` / `https` flag params (e.g. `?http=1`) are still supported for backward compatibility, but `protocol` takes precedence when both are present.

2. **`hostname`**
   - The Clash API's IP or domain.

3. **`port`**
   - The Clash API port.

4. **`secondaryPath`**
   - Optional path appended to the base URL.
   - Default: An empty string.

5. **`secret`**
   - Password for authentication.

6. **`disableUpgradeCore`**
   - Set '1' to hide upgrade core button

7. **`disableTunMode`**
   - Set '1' to hide tun switch

#### Automatic backend connection

When no backends have been saved and `hostname` is not specified in the URL query, zashboard tries to connect to the Clash API at the page's origin (the same protocol, hostname, and port). This applies to pages served over HTTP or HTTPS. The `protocol` and `port` URL parameters do not change this address. URL parameters such as `secret`, `label`, `type`, `disableUpgradeCore`, and `disableTunMode` also apply to the detected backend.

For example, with this mihomo configuration on remote server `192.168.1.1`:

```yaml
external-ui: ui
external-ui-url: https://github.com/lylxoooooo/zashboard/archive/refs/heads/gh-pages.zip
external-controller: 0.0.0.0:9090
secret: 'replace-with-a-strong-secret'
```

Opening `http://192.168.1.1:9090/ui` starts same-origin backend detection. Enter the configured secret in the setup form if authentication is required. Restrict the controller to trusted clients with your firewall; do not expose it to the public Internet.

`http://127.0.0.1:9090` with an empty secret is probed at the same time as a fallback, and the same-origin backend takes priority. If a candidate rejects the secret, the form keeps that address so you only need to enter the secret. If no candidate responds, the form shows `http://127.0.0.1:9090` for manual configuration. Editing or submitting the form during detection cancels automatic connection.

Saved backends and explicit URL backend parameters retain their existing behavior. Automatic same-origin detection does not override them.

## License and credits / 许可证与致谢

Originally created by [Zephyruso](https://github.com/Zephyruso). This fork preserves the upstream commit history, attribution and [MIT license](./LICENSE). See the [original project](https://github.com/Zephyruso/zashboard) for upstream history.

感谢原作者及所有贡献者。此仓库是独立维护的 Fork，并非原作者的官方继任项目。

The original author's donation suggestion: consider supporting [UNICEF](https://www.unicef.org/).
