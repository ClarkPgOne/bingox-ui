# BingoX UI

[BingoX UI](https://ui.bingox.tech/) · [Framework documentation](https://bingox.tech/docs/) · [Playground](https://play.bingox.tech/)

The project domains are assigned. Public launch is pending.

BingoX UI is a standalone component library and documentation site built with BingoX 1.7.0, TypeScript, and Vite. The browser runtime uses no other UI framework.

The **0.5.2-dev.0.6 local preview** includes 119 components, 1,032 runnable examples, and 60 application blocks. Each component has 8 to 20 examples. The English and Simplified Chinese versions of the examples and blocks provide 2,184 independently compilable TSX samples.

Browse the [component and example index](COMPONENT-GAPS.md) and the [application block guide](BLOCKS.md).

## Run the documentation site

Use Node.js 22.18 or later. Run these commands from the repository root. Skip `npm ci` if the dependencies are already installed.

```sh
npm ci
npm run dev
```

Open <http://127.0.0.1:5186/>. Press `Cmd+K` or `Ctrl+K` to search for a component, category, or example. Try `Table inline editing`. Use the arrow keys to choose a result and Enter to open it.

Component pages show every example. Each one has independent controls to view and copy source, reset its state, change the theme, and enlarge the preview. Select an example heading or a table of contents entry and copy the URL to share that example. The browser remembers your language, colors, corner radius, density, and view preferences.

## Use the library in a BingoX app

Download the package from the site's guide or copy `public/bingox-ui-0.5.2-dev.0.6.tgz` next to your application's `package.json`. Run `npm install ./bingox-ui-0.5.2-dev.0.6.tgz` from the application root. The component modules are precompiled. The host application supplies the BingoX runtime.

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

## Upgrading to 0.5.2-dev.0.6

An edit made before hydration is delivered only if its original binding is still current. Switching between records with identical text cancels the pending edit. Subsequent input goes to the current record.

This preview accepts stable BingoX releases in the `^1.7.0` range, `1.9.0-dev.0` through `1.9.0-dev.2`, and `1.9.0-rc.1` through `1.9.0-rc.3` for local trials. Other prereleases require separate verification. Install the new UI archive before upgrading the runtime. Keep the matching Vite plugin, router and store from the same starter. Run `npm ls bingox --all` to verify the dependency tree after installation.

- `InputNumber` reports the editable text, parsed value and state through `onDraftChange`. The state is `valid`, `empty`, or `invalid`. Only valid changes reach `onUpdateValue`. Blur keeps incomplete input available for correction.
- A single `Select` displays an explicit empty-string option such as All. Without that option, an empty string still shows the placeholder.
- `ResponsiveTable` preserves focus and selection when the same control moves between layouts. `Toast` accepts a reactive `formatMessage` callback for localized notifications.
- Build each changed package under a fresh version. Increment the development suffix for previews and the patch number for fixes to a release. The packer refuses to replace a different archive at the same path. Run `npm run test:sites` after synchronizing consumers. It checks each site's pinned version, archive integrity and installed files. Released sites can keep their verified package while Admin evaluates a preview.

## Account and access components

Import these components from `@bingox/ui` alongside the catalog controls and load `@bingox/ui/style.css` once.

- Attach `const form = createForm()` with `<Form controller={form}>`. Use `form.sync()` before a custom action to reconcile silent fills. `getValue(name)` returns the first successful entry or null. `getValues()` supports repeated names and nested paths. Both read the form after synchronization. Submission and verification requests synchronize automatically.
- Use `await form.getSettledValues()` for the snapshot after pending resets and rendering. `await form.validate()` checks native constraints and current rules without submitting. `setErrors({email: message})` keeps an error until that field is edited or the form resets. `setValues({name: value})` applies named inputs via their normal edit handlers. For a custom model pass a `write` callback to `createForm`.
- To reuse a scalar model from `bingox/forms`, pass its state to `createForm({state})` and attach only the UI controller. Then `isDirty()` compares against the saved model and `reset()` restores its baseline. Without a model, dirty tracks edits since the last reset. Externally controlled props remain authoritative.
- `PasswordInput` combines a labeled field, a reveal button, current or new password autocomplete, and an optional `strength` meter. Use `PasswordStrength` independently with a custom `score` from 1 to 3. Password policy belongs to the application.
- `VerificationCode` accepts `onSend(signal)`, a recipient and purpose `scope`, a countdown in seconds (`cooldown`, default 60), and `onClear`. Return false or reject on failure. Changing scope clears the entry, aborts pending work and resets the timer. Dispose application-owned previews on unmount.
- `LoginForm` includes username or email and current password. Enable `allowCode` to display the email method and supply the challenge as children. `RegisterForm` accepts a custom `profile`, an `extra` slot for invitations, and a `resetPassword` mode. Both call `onSubmit(FormData)`. RegisterForm checks both password entries and accepts a localized `confirmMessage`. The application verifies credentials.
- `PermissionTree` takes groups with stable keys, labels and action options. Each parent toggles only editable children. `RolePicker` accepts a string array and either a select or checkbox display. Both modes enforce `minCount` and `maxCount` and announce the limit. `UserPicker` supports an all-users option, search, multiple selection and async options. These controls only edit selections. Apply authorization in the service.
- Use `Segmented` with `block equalWidth wrap={false} overflow="truncate"` or `overflow="scroll"` for narrow layouts. `ResponsiveTable` accepts strings or objects with `title`, `minWidth`, `width` and trailing `fixed: 'right'`. Object columns enable automatic layout unless you set a numeric breakpoint. Use `responsive="auto"` to measure text and use the breakpoint as a minimum. Set a minimum width for composite cells. Plain strings keep the original breakpoint behavior.
- Automatic tables measure the first 30 visible-page rows. Specify `actions: true` for button groups. After reducing cell padding, the table collapses optional columns by ascending `priority`. Unmarked and fixed columns stay visible. Cards restore optional fields unless hidden by the user or marked with `hideInCards`. Set `minWidth` for wrapping action groups. On a sized `Table`, `fitColumns` keeps sticky columns in place and scales the other columns when the container shrinks. `onLayoutChange(mode, hidden)` reports table, compact or cards mode and the effective hidden indexes.

## Features in the 0.5 series

- Browse [application blocks](http://127.0.0.1:4186/#/blocks) for administration, accounts and teams, forms and approvals, collaboration, analytics, commerce, subscriptions and finance, content and files, permissions and system settings, and marketing and support. Filter by feature or component, open a direct link, reset a preview, or switch the code language. Sample submissions and transactions stay on the page.
- Each component loads its own examples and source. Open the interactive controls to change direction, dark mode, density, and available properties, then generate TSX. The panel lists optional boolean and enum properties that the basic example has not already bound. The right-hand contents list links to individual examples.
- The [theme editor](http://127.0.0.1:4186/#/theme) supports brand colors, a 12-step palette, primary button text contrast, enhanced contrast, reduced motion, and overlay shadows. Export JSON to transfer editor settings or CSS to style an app. Set `data-bx-motion="reduced"` on a container to reduce motion locally.
- New components include InputGroup, Toggle, ToggleGroup, Toolbar, Toast, NavigationMenu, FormList, TimeRangePicker, EditableText, OverflowList, Marquee, InfiniteScroll, VisuallyHidden, ImagePreviewGroup, AspectRatioGallery, and Chart.
- **Table** still accepts two-dimensional arrays. For records, pass `dataSource`, `rowKey`, and field columns to enable filters, cross-page selection, tree rows, details, summaries, and column preferences. Use `onEdit` to write changes back. `summary` receives the full filtered record set. Use `requestPage` with array rows.
- **Form** still submits `FormData`. Use `onValues` for nested fields and repeated values. `members[]` always produces an array. Use FormList to add and remove rows. DatePicker's `picker` can return a year, month, ISO week, or quarter. For multiple dates, use `dates` and `onDatesChange`.
- Update the archive and dependency path together in each consumer. Reinstall and commit the lockfile. Both Motion sites install from `public/`, and Admin installs from `vendor/`. The main site serves the UI and Motion builds from `public/ui` and `public/motion`. After building all sites, run `npm run test:sites` to check package contents, versions, and lockfiles. After an API or example change, refresh the indexes with `npm run build && npm run docs:index`.

## Maintain application blocks

Edit categories, routes, bilingual examples, and integration notes in `src/site/block-catalog.json`. Export `NameBlockExample` from the appropriate `src/site/demos/blocks-<category>.tsx` file. Earlier shared examples live in `src/site/demos/blocks.tsx`. Keep state, data, and callbacks inside the function. Use `t(chineseText, englishText)` for translated strings.

Run `npm run build && npm run docs:index` to generate category modules, the `public/blocks.json` search index, and `BLOCKS.md`. Run `npm run test:package` to compile both language versions against the downloadable package. Run `npm test` for previews, interactions, and routes. When syncing the main site, refresh `public/ui` and rebuild its search index.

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

- **Button** supports `primary`, `default`, `soft`, `outline`, `dashed`, `ghost`, `text`, `link`, and `danger`. The `solid` variant aliases `primary`. Combine size, shape, and icons in the component playground.
- **Typography** uses `lines` to limit text until expanded. **Grid** adjusts column count using `minWidth` and sets row spacing with `rowGap`. **Flex** uses `vertical` to select its main axis.
- **Slider** accepts `vertical` and `reverse` independently. **Progress** passes the percentage to `format` and exposes the returned string to assistive technology. **CodeBlock** uses one-based line numbers for `highlightLines`.
- **Carousel** disables `autoplay` by default and measures `interval` in milliseconds. Autoplay pauses on hover, focus, hidden tabs, and reduced motion preferences. Provide a visible control to stop playback.

### Inputs and forms

- **Textarea** with `autoSize` grows to 210 px and then scrolls internally. **PinInput** accepts pasted digits separated by spaces or hyphens. It calls `onComplete` only when a new full code is accepted.
- **TagInput** accepts Enter and ASCII or full-width commas. Enter in an empty input can submit the form. A named field with an unconfirmed tag prompts for confirmation first. With `splitOnPaste`, pasted text splits on newlines and both comma forms. The component removes duplicates before applying `max`.
- **Cascader** supports hierarchical search with `searchable`. Clearing a level with `clearable` retains its ancestors.
- **Select** defaults to one value. For `multiple`, bind a string array and read submissions with `FormData.getAll(name)`. Combine `searchable` and `clearable`. Arrow keys, Enter, and Escape control navigation. Backspace removes selections in multiple mode.
- **Select** and **Mentions** accept `loadOptions(query, signal)` returning `Promise<Option[]>`. Pass the signal to `fetch` to cancel stale requests. Documentation examples simulate latency with local data.
- **Form** can run field-specific `rules` on submit, blur, or input. Synchronous or asynchronous rules receive the field value, complete `FormData`, and an `AbortSignal`. Return an error message or an empty string. Required, email, and format messages follow the component language unless overridden by `validationMessage`. Removing an invalid field or choosing another option in its group clears the native warning.
- If values change during asynchronous validation, **Form** discards the result. Submit again to validate the new data. Adding, removing, or reordering **FormList** rows and adding or removing **TagInput** tags notify `onValuesChange` after the fields update. Use `FormData.getAll(name)` for repeated names.
- A native form reset restores the original defaults of uncontrolled fields. Controlled fields keep the latest parent value. Cancelling the reset preserves both the edits and the dirty state. When you call `form.reset()` followed by `form.requestSubmit()`, **Form** waits for repeated fields to render before reading the submission.
- **InputNumber** submits the accepted numeric value as a string even when a formatter displays a currency or unit. **TimePicker** and **TimeRangePicker** submit the same precision they display. Enable `seconds` for `HH:mm:ss`.
- **Form** reads composite controls after dependent fields update. Typing in a search box or editing an **EditableText** draft does not change the committed form data.
- **Field** associates a label, description, and error. With `orientation="responsive"`, fields stack when the container is narrower than 390 px.
- **Upload** reports picks, drops, and removals through `onFiles`. While `beforeUpload` is pending, the last accepted files stay in the form and submission is blocked. If every proposed file is rejected, the previous selection remains. Reset discards pending results and restores a controlled `fileList`. Enable `preview` for local images. Use `request(file, progress, signal)` to report percentages and abort transfers on cancellation. Examples simulate progress, failures, and retries locally.

### Dates and time

**Calendar** supports weekly and monthly views. **DatePicker** and Calendar use local `YYYY-MM-DD` dates. **DateRangePicker** accepts `[]` or `[startDate, endDate]`. The `maxDays` limit includes both endpoints. With `needConfirm`, preset ranges also require confirmation. Read submitted dates with `FormData.getAll(name)`.

**DateTimePicker** returns a local timestamp without a time zone, such as `2026-06-08T09:30`. Use `minTime` and `maxTime` to restrict daily selection times.

### Tables, lists, and trees

- **Pagination** starts at page 1. Long ranges preserve both endpoints and use clickable ellipses to skip pages. Options include `variant`, `shape`, `size`, `showText`, `simple`, and `showQuickJumper`. Pass `total` and `pageSizes` for a built-in page size selector, or use Select alongside Table.
- **Table** takes an array of sortable column indexes in `sortable`. Headers cycle through ascending, descending, and original order. Use `sortValue` for custom sort keys. Loading and empty states are supported. Manage columns with `fixedColumns`, `hiddenColumns`, `widths`, and `resizable`. For server paging, `requestPage(page, size, signal)` returns `{ rows, total }` with one-based page numbers. Sorting applies to loaded rows.
- **VirtualList**, Table, and Select share fixed-height virtualization by default. Enable it on Table and Select with `virtual`. VirtualList can calculate heights by index with `itemHeight` and remember the scroll position with `storageKey`. Set `scrollAlign` for target alignment and append data with `onEndReached`.
- **Tree** and **TreeSelect** use `value` as the unique key and fall back to `label`. Checkbox selection returns selected leaf keys by default. Use `checkStrictly` for independent parent selection and `maxCount` to limit selections. Reorder siblings by dragging or pressing Alt with Up or Down. Enable `crossLevel` to move nodes between parents.

Changing `selectedKeys` in **Table** controls which rows stay checked. A declined edit leaves the previous selection intact. In a record table, the sort indicator follows its field when columns move. Replacing the `nodes` array in **Tree** cancels outstanding child requests and discards the previous local tree.

### Navigation and overlays

- **Dialog** and **Drawer** accept `closeOnBackdrop={false}` to prevent accidental dismissal while keeping Escape available. Native dialog closure also requests `onUpdateOpen(false)`. A parent that keeps `open` true keeps the dialog visible.
- **Dropdown**, **Menu**, and **Tabs** skip `disabledItems` during keyboard navigation. Menu arrows move focus. Enter or Space selects an item. Tabs arrows switch tabs. With `onRemove`, Delete closes the active tab. **Command** accepts search aliases through `keywords`. If a refreshed result set no longer contains the active index, Enter selects the first available result.
- **Anchor** and **BackTop** take a scroll container ID in `target`. Anchor reserves top space with `offset` and reports section changes through `onChange`.
- **ContextMenu** and **Menubar** share `children` for submenus and `checked` for selection. Use `radio` for a radio marker. Arrow keys enter and leave submenus. **Tour** can save progress with `onStepChange` and resume with `startIndex`.

**Segmented** follows the accepted parent value. In **Tabs**, removing or disabling the selected tab displays the first enabled tab. **ImagePreviewGroup** calls `onSelect` for the image actually opened. Rejecting an image change preserves the current preview and zoom.

### QR codes

**QRCode** loads the MIT-licensed qrcode-generator 1.5.2 on first use and encodes UTF-8 in the browser. The package includes `lib/QR-LICENSE.txt`. Set `downloadName` for SVG downloads. A center icon selects error correction level H. The caller controls `status`. The example simulates expiry and scanning without a login service.

## Architecture and project layout

The library uses BingoX native state, compile-time dependency analysis, and targeted updates. The documentation and library share runnable examples built on public APIs. Both work independently of the framework and Motion checkouts.

Customize styles with CSS variables and import named ESM exports. Each size measurement uses esbuild to tree-shake and minify a single export, then gzip the result. The measurement excludes shared styles and the runtime.

| Path | Contents |
| --- | --- |
| `src/ui` | 119 components across fundamentals, layout, forms, data display, feedback, and navigation, plus theme styles |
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
