# Contributing to Eavilo UI

## Local checks

Use Node.js 24 or newer. Install the pinned dependencies with `npm ci`, then run `npm run dev`. The catalog is served on [127.0.0.1:4315](http://127.0.0.1:4315/). The demos need no accounts, tokens, network APIs or hardware.

- Keep components in `src/components` and export public components from `src/index.ts`. Let the application own geometry, hardware access and storage.
- Register bilingual names, prop descriptions, usage notes and the stylesheet list in `site/catalog`. Write a working example in `site/examples` using only the public package, React and Lucide.
- Put additional states in `site/variants` and register them in `site/catalog/variants.ts`. Keep the source shown by the catalog runnable as copied.
- Run `npm run docs` to refresh both Markdown references. Run `npm test` and `npm run build` before opening a pull request.

## Browser behavior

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

Maintainers update the package version and both README install links together, rebuild the reference guides and verify a clean installation. Attach the tarball produced by `npm pack ./dist` and `portable/Eavilo-UI.html` to the corresponding GitHub Release. Keep earlier versions installable.

## 简体中文

使用 Node.js 24 或更新版本。依次执行 `npm ci` 和 `npm run dev` 启动组件站。新增组件时，在 `src/components` 编写实现，从 `src/index.ts` 导出，在 `site/catalog` 登记中英文用法、参数与所需样式。基础示例放在 `site/examples`，其他状态放在 `site/variants`。执行 `npm run docs`、`npm test` 和 `npm run build` 同步手册并检查结果。

界面改动请说明使用场景，附上改动前后的截图，检查中英文、键盘、触屏、窄屏与减少动态效果设置。演示数据不包含个人信息或真实设备凭证。
