# Contributing to Eavilo UI

## Local checks

Use Node.js 24 or newer. Install the pinned dependencies with `npm ci`, then run `npm run dev`. The catalog is served on [127.0.0.1:4315](http://127.0.0.1:4315/). The demos need no accounts, tokens, network APIs or hardware.

- Keep components in `src/components` and export public components from `src/index.ts`. Let the application own geometry, hardware access and storage.
- Give each public component one catalog entry. Use `kind: 'basic'` for reusable controls, layout and feedback primitives, or `kind: 'composite'` for controls combined into a task or device interaction. Set `wide: true` when the example needs the full preview width. This entry determines the preview page, filters, sidebar, breadcrumb and handbook index.
- Register bilingual names, prop descriptions, usage notes and the stylesheet list in `site/catalog`. Write a working example in `site/examples` using only the public package, React and Lucide.
- Put additional states in `site/variants` and register them in `site/catalog/variants.ts`. Keep the source shown by the catalog runnable as copied.
- Run `npm run docs` to refresh both Markdown references. Run `npm run build` to check the public exports, both catalogs and generated references. Run `npm run e2e` to verify the live previews and navigation.

## Interface copy

Read each label in context. Describe what the person can do and what will happen. Use everyday words in Chinese and English. Keep the visible label, tooltip and accessible name consistent. Put technical values in optional controls when people only need them for precision. Let applications supply domain terms, permissions and consequences. Check both languages with real values, error states and narrow layouts.

## Browser behavior

When an icon action appears beside the control that reveals it, use [LiquidSplit](docs/Components.md#liquid-split). Keep one accessible button mounted, reserve its space and pass the adjacent control's ref as `anchor`. Use the shared droplet shape, timing and rebound. Keep the animation and reduced-motion behavior in the component so applications only toggle `visible`.

Check keyboard and touch interaction, focus restoration, reduced motion and narrow screens in both languages. The default browser is Google Chrome. To run the WebKit tests, install the Playwright WebKit browser first.

```sh
npm run e2e
npm run verify:package
npm run verify:portable
npx playwright install webkit
EAVILO_WEBKIT=1 npm run e2e
```

Run `npm run format` to format source files. Explain the user-visible change and include before-and-after screenshots when changing appearance. Use invented data in examples and reports.

## Publication

The Pages workflow checks the source on pushes to `main` and deploys the contents of `site-dist/`. The custom domain is managed in the repository's GitHub Pages settings. The source tree has no deploy credentials.

The workspace stays private. Publish only the built `@eavilo/ui` package from a clean checkout of the release commit. Use the same version on npm and the corresponding GitHub tag.

1. Bump the version in `package.json` and `package-lock.json`. Run `npm run docs` to refresh the pinned example in both references.
2. Run `npm ci`, `npm run build`, `npm test`, `npm run e2e`, `npm run verify:package` and `npm run verify:portable`.
3. Run `npm pack ./dist` and inspect the resulting files with `npm publish ./eavilo-ui-<version>.tgz --access public --dry-run`. Replace `<version>` with the version from the manifest.
4. Publish that tarball with `npm publish ./eavilo-ui-<version>.tgz --access public`. Run `npm run verify:registry` with no credentials to check the public install.
5. Attach the same tarball and `portable/Eavilo-UI.html` to the matching GitHub Release. Keep earlier versions installable.

## 简体中文

使用 Node.js 24 或更新版本。依次执行 `npm ci` 和 `npm run dev` 启动组件站。新增组件时，在 `src/components` 编写实现，从 `src/index.ts` 导出，在 `site/catalog` 登记一次中英文用法、参数与所需样式。通用控件、布局和基础反馈选择 `kind: 'basic'`。把多个控件组合成具体操作或设备交互时选择 `kind: 'composite'`。示例需要填满可用宽度时，设置 `wide: true`。目录自动生成所属页面、筛选项、侧栏、面包屑和手册索引。基础示例放在 `site/examples`，其他状态放在 `site/variants`。执行 `npm run docs`、`npm test` 和 `npm run build` 同步手册并检查结果。

界面改动请说明使用场景，附上改动前后的截图，检查中英文、键盘、触屏、窄屏与减少动态效果设置。演示数据不包含个人信息或真实设备凭证。

在主控件旁按需显示一个图标按钮时，统一使用[水滴分合](docs/组件用法.md#liquid-split)。保留一个带无障碍名称的按钮和它的位置，把相邻主控件的引用传给 `anchor`。水滴轮廓、分合节奏、回弹和减少动态效果的处理由组件统一维护。业务端只切换 `visible`，不单独调整动效参数。

发布时先更新组件库版本与锁文件，再执行 `npm run docs` 同步手册中的固定版本命令。构建和验证通过后，仅发布 `npm pack ./dist` 生成的压缩包。npm 与 GitHub Release 使用相同版本、相同压缩包。发布后执行 `npm run verify:registry`，验证外部项目可以直接从 npm 安装。
