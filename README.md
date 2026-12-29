# BingoX UI

[BingoX UI](https://ui.bingox.tech/) · [Framework documentation](https://bingox.tech/docs/) · [Playground](https://play.bingox.tech/)

The project domains are assigned. Public launch is pending.

BingoX UI is a standalone component library and documentation site built with BingoX 1.7.0, TypeScript, and Vite. The browser runtime uses no other UI framework.

The **0.1.0 local preview** includes 95 components with 8 to 12 runnable examples each. The first 80 components have 660 examples, and the next 15 have 138. The 798 examples are available in English and Simplified Chinese, giving you 1,596 independently compilable TSX samples.

Browse the [component and example index](COMPONENT-GAPS.md).

## Run the documentation site

Use Node.js 22.18 or later. Run these commands from the repository root. Skip `npm ci` if the dependencies are already installed.

```sh
npm ci
npm run dev
```

Open <http://127.0.0.1:5186/>. Press `Cmd+K` or `Ctrl+K` to search for a component, category, or example. Try `Table inline editing`. Use the arrow keys to choose a result and Enter to open it.

Component pages show every example. Each one has independent controls to view and copy source, reset its state, change the theme, and enlarge the preview. Select an example heading or a table of contents entry and copy the URL to share that example. The browser remembers your language, colors, corner radius, density, and view preferences.

## Use the library in a BingoX app

Download the package from the site's guide or copy `public/bingox-ui-0.1.0.tgz` next to your application's `package.json`. Run `npm install ./bingox-ui-0.1.0.tgz` from the application root. The component modules are precompiled. The host application supplies the BingoX runtime.

```tsx
import { mount } from 'bingox'
import { Button, Input, Space } from '@bingox/ui'
import '@bingox/ui/style.css'

function App() {
  let name = ''
  return (
    <Space>
      <Input bind:value={name} placeholder="Enter your name" />
      <Button disabled={!name} onClick={() => (name = '')}>Clear</Button>
    </Space>
  )
}

mount(App, '#app')
```

The package provides a browser DOM entry point. It is distributed locally and has no public npm release, server rendering entry point, or hydration entry point.

## Build and test

| Command | Purpose |
| --- | --- |
| `npm run build:lib` | Generate component modules, type declarations, styles, metadata, and the local package archive |
| `npm run build` | Build the library, type-check the site, and generate the static site |
| `npm run preview` | Serve `dist/` locally on port 4186 |
| `npm run test:package` | Install the generated archive in an empty directory and compile every example in both languages |
| `npm test` | Run Playwright regression tests against the build in Chromium |
| `ALL_BROWSERS=1 npm test` | Run the suite in Chromium, Firefox, and WebKit |

Run `npm run build` before testing. If needed, install the browser engines with `npx playwright install chromium firefox webkit`. Serve the entire `dist/` directory over HTTP. Hash routing requires no server rewrites.

## Themes and previews

Preview actions such as confirming an order, editing, publishing, and inviting people only change local state. Downloads generate text files in the browser. Share copies the current URL. The reset button next to an example title restores its initial state. Demos require no backend or remote assets.

The default cobalt primary color is `#1D5ECB` in light mode and `#8BB8FF` in dark mode. Set `data-bx-theme="dark"` on the page or a container. Export CSS variables for each theme separately. When changing the primary color, also adjust hover, pressed, selection background, border, focus ring, and contrasting text colors.

Standard controls are 38 px tall and compact controls are 32 px tall. Default corner radii are 6 px for controls, 8 px for menus, and 12 px for dialogs.

**ConfigProvider** sets local language, direction, theme, density, primary color, and radius. Applications supply business text and option labels. Overlays stay within the trigger's theme subtree. With a three- or six-digit hex `primary`, solid buttons choose black or white text based on background brightness.

Earlier documentation sites saved vermilion automatically. The first upgrade maps old vermilion and ultramarine preferences to cobalt. Later manual choices of vermilion persist. This migration applies only to the documentation site.

## Component reference

### Layout and display

- **Button** supports `primary`, `default`, `soft`, `outline`, `dashed`, `ghost`, `text`, `link`, and `danger`. Combine size, shape, and icons in the component playground.
- **Typography** uses `lines` to limit text until expanded. **Grid** adjusts column count using `minWidth` and sets row spacing with `rowGap`. **Flex** uses `vertical` to select its main axis.
- **Slider** accepts `vertical` and `reverse` independently. **Progress** passes the percentage to `format` and exposes the returned string to assistive technology. **CodeBlock** uses one-based line numbers for `highlightLines`.
- **Carousel** disables `autoplay` by default and measures `interval` in milliseconds. Autoplay pauses on hover, focus, hidden tabs, and reduced motion preferences. Provide a visible control to stop playback.

### Inputs and forms

- **Textarea** with `autoSize` grows to 210 px and then scrolls internally. **PinInput** accepts pasted digits separated by spaces or hyphens.
- **TagInput** accepts Enter and ASCII or full-width commas. Enter in an empty input can submit the form. A named field with an unconfirmed tag prompts for confirmation first. With `splitOnPaste`, pasted text splits on newlines and both comma forms. The component removes duplicates before applying `max`.
- **Cascader** supports hierarchical search with `searchable`. Clearing a level with `clearable` retains its ancestors.
- **Select** defaults to one value. For `multiple`, bind a string array and read submissions with `FormData.getAll(name)`. Combine `searchable` and `clearable`. Arrow keys, Enter, and Escape control navigation. Backspace removes selections in multiple mode.
- **Select** and **Mentions** accept `loadOptions(query, signal)` returning `Promise<Option[]>`. Pass the signal to `fetch` to cancel stale requests. Documentation examples simulate latency with local data.
- **Form** can run field-specific `rules` on submit, blur, or input. Synchronous or asynchronous rules receive the field value, complete `FormData`, and an `AbortSignal`. Return an error message or an empty string. Required, email, and format messages follow the component language unless overridden by `validationMessage`. Removing an invalid field or choosing another option in its group clears the native warning.
- **Field** associates a label, description, and error. With `orientation="responsive"`, fields stack when the container is narrower than 390 px.
- **Upload** reports picks, drops, and removals through `onFiles`. Enable `preview` for local images. Use `request(file, progress, signal)` to report percentages and abort transfers on cancellation. Examples simulate progress, failures, and retries locally.

### Dates and time

**Calendar** supports weekly and monthly views. **DatePicker** and Calendar use local `YYYY-MM-DD` dates. **DateRangePicker** accepts `[]` or `[startDate, endDate]`. The `maxDays` limit includes both endpoints. With `needConfirm`, preset ranges also require confirmation. Read submitted dates with `FormData.getAll(name)`.

**DateTimePicker** returns a local timestamp without a time zone, such as `2026-06-08T09:30`. Use `minTime` and `maxTime` to restrict daily selection times.

### Tables, lists, and trees

- **Pagination** starts at page 1. Long ranges preserve both endpoints and use clickable ellipses to skip pages. Options include `variant`, `shape`, `size`, `showText`, `simple`, and `showQuickJumper`. The paged data example uses Select for page size and Table for the current page.
- **Table** takes an array of sortable column indexes in `sortable`. Headers cycle through ascending, descending, and original order. Use `sortValue` for custom sort keys. Loading and empty states are supported. Manage columns with `fixedColumns`, `hiddenColumns`, `widths`, and `resizable`. For server paging, `requestPage(page, size, signal)` returns `{ rows, total }` with one-based page numbers. Sorting applies to loaded rows.
- **VirtualList**, Table, and Select share fixed-height virtualization by default. Enable it on Table and Select with `virtual`. Set `scrollAlign` for target alignment and append data with `onEndReached`.
- **Tree** and **TreeSelect** use `value` as the unique key and fall back to `label`. Checkbox selection returns selected leaf keys by default. Use `checkStrictly` for independent parent selection and `maxCount` to limit selections. Reorder siblings by dragging or pressing Alt with Up or Down.

### Navigation and overlays

- **Dialog** and **Drawer** accept `closeOnBackdrop={false}` to prevent accidental dismissal while keeping Escape available.
- **Dropdown**, **Menu**, and **Tabs** skip `disabledItems` during keyboard navigation. Menu arrows move focus. Enter or Space selects an item. Tabs arrows switch tabs. With `onRemove`, Delete closes the active tab. **Command** accepts search aliases through `keywords`.
- **Anchor** and **BackTop** take a scroll container ID in `target`. Anchor reserves top space with `offset` and reports section changes through `onChange`.
- **ContextMenu** and **Menubar** share `children` for submenus and `checked` for selection. Use `radio` for a radio marker. Arrow keys enter and leave submenus. **Tour** can save progress with `onStepChange` and resume with `startIndex`.

### QR codes

**QRCode** loads the MIT-licensed qrcode-generator 1.5.2 on first use and encodes UTF-8 in the browser. The package includes `lib/QR-LICENSE.txt`. Set `downloadName` for SVG downloads. A center icon selects error correction level H. The caller controls `status`. The example simulates expiry and scanning without a login service.

## Architecture and project layout

The library uses BingoX native state, compile-time dependency analysis, and targeted updates. The documentation and library share runnable examples built on public APIs. Both work independently of the framework and Motion checkouts.

Customize styles with CSS variables and import named ESM exports. Each size measurement uses esbuild to tree-shake and minify a single export, then gzip the result. The measurement excludes shared styles and the runtime.

| Path | Contents |
| --- | --- |
| `src/ui` | 95 components across fundamentals, layout, forms, data display, feedback, and navigation, plus theme styles |
| `src/site` | Overview, quick search, guide, design guidelines, theme editor, bilingual documentation, and demos |
| `src/site/previews` | Bilingual card summaries and interactive previews. Export `ComponentNamePreview` to override the default basic example. |
| `scripts/catalog.mjs` | Reads TypeScript props and example source to generate `components.json`, `generated/catalog.json`, and `generated/sources.json` |
| `vendor` | Core runtime and Vite plugin from create-bingox 1.7.0 with their original licenses |
| `lib`, `dist` | Generated package and documentation site |

## Add a component or example

1. Export the component from `src/ui/index.ts`. Add its category and descriptions in both languages to `src/site/entries.json`.
2. Add a matching `ComponentNameExample` function to the category TSX file under `src/site/demos/`. Update the overview order and expected test counts. Register new demo files in both `scripts/catalog.mjs` and `src/site/showcase.ts`.
3. Register function suffixes and bilingual titles in `src/site/variants.json`. Add bilingual notes to `src/site/example-notes.json`.
4. Run `npm run build` after changing APIs or examples to refresh generated content, then run the checks above.

The original basic examples live in `src/site/examples.tsx`. Extra examples for the first 80 components are grouped by category in `src/site/demos/more-*.tsx`. For the next 15 components, the first three examples are in `src/site/demos/advanced.tsx`. Further examples are grouped in `patterns-inputs.tsx`, `patterns-actions.tsx`, and `patterns-views.tsx`.
