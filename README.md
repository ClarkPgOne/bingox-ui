# BingoX UI

[BingoX UI](https://ui.bingox.tech/) · [Framework documentation](https://bingox.tech/docs/) · [Playground](https://play.bingox.tech/)

The project domains are assigned. Public launch is pending.

BingoX UI is a standalone component library and documentation site built with BingoX 1.7.0, TypeScript, and Vite. The browser runtime uses no other UI framework.

The **0.5.2-dev.8.9 local preview** includes 119 components, 1,032 runnable examples, and 60 application blocks. Each component has 8 to 20 examples. The English and Simplified Chinese versions of the examples and blocks provide 2,184 independently compilable TSX samples.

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

Download the package from the site's guide or copy `public/bingox-ui-0.5.2-dev.8.9.tgz` next to your application's `package.json`. Run `npm install ./bingox-ui-0.5.2-dev.8.9.tgz` from the application root. The component modules are precompiled. The host application supplies the BingoX runtime.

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

## Icon library

[Browse 1,054 icons](http://127.0.0.1:4186/#/components/icon) across 30 categories. Search in English or Chinese, or select **New only** to narrow any category to the latest 500 additions. Try `refund`, `parcelLocker`, `chartFunnel`, or `microscope`. Click an icon to copy its individual import and JSX, or switch to JSX by name or just the name.

### Import individual icons

Every icon has a dedicated ES module and TypeScript declarations. Direct imports load one SVG path and a shared BingoX renderer. They do not need the registry, the search catalog, a plugin or a second request for the SVG. With a tree-shaking bundler, named imports from `@bingox/ui/icons` work as well.

```tsx
import ShoppingCartIcon from '@bingox/ui/icons/shoppingCart'
import { SearchIcon, PackageCheckIcon } from '@bingox/ui/icons'

export function OrderTools() {
  return (
    <div>
      <SearchIcon size={16} label="Search" />
      <ShoppingCartIcon size={20} label="Cart" />
      <PackageCheckIcon label="Delivered" />
    </div>
  )
}
```

The subpath uses the exact camelCase key. The component uses the same key with its first letter capitalized and an `Icon` suffix. All icons inherit the current text color and support the same reactive `size` and `label` props. A namespace indexed by an arbitrary string can retain every export, so prefer static imports for known names.

The [basic example](http://127.0.0.1:4186/#/components/icon?example=basic) and [status example](http://127.0.0.1:4186/#/components/icon?example=status) use named imports. Sizes and labels, Inherited color and [Live icon scaling](http://127.0.0.1:4186/#/components/icon?example=live-icon-scaling) each import one icon directly. Changing a size, color or label does not require a dynamic icon name.

### Icons in components and application blocks

Pass the imported component reference to `icon`, `Button.loadingIcon`, menu entries and other fields typed as `IconSource`. The control sets the size. Use JSX directly when you control the layout. Keep the imports when copying a block. The [orders block](http://127.0.0.1:4186/#/blocks/orders) has a fixed search icon. The [articles block](http://127.0.0.1:4186/#/blocks/articles) combines fixed search and star icons with a state-dependent chevron.

```tsx
import { Button, Input, Menu, Space } from '@bingox/ui'
import { FileIcon, HomeIcon, PlusIcon, SearchIcon, UploadIcon } from '@bingox/ui/icons'
import '@bingox/ui/style.css'

export function ProjectTools(p: { saving: boolean }) {
  return (
    <Space vertical>
      <Menu items={['Home', 'Files']} icons={[HomeIcon, FileIcon]} />
      <Input icon={SearchIcon} label="Search projects" />
      <Button icon={PlusIcon} loading={p.saving} loadingIcon={UploadIcon}>Create</Button>
    </Space>
  )
}
```

`IconSource` accepts either an `IconComponent` or an `IconName`. A menu, timeline or action list can mix both. A button with only an icon still needs a label. `QRCode.icon` keeps its own four supported names for the embedded SVG.

### Switch icons without extra configuration

`Button`, `Input`, menus and other controls accept a reactive icon component or a name by default. No icon plugin is required. Switch between imported components to render a known set synchronously. Pass a string when the name comes from data. The input keeps its state across both kinds of switch.

```tsx
import { Button, Input, Space } from '@bingox/ui'
import { CheckIcon, ResetIcon } from '@bingox/ui/icons'
import '@bingox/ui/style.css'

export function OrderStatus() {
  let done = false
  return (
    <Space>
      <Input
        icon={done ? 'packageCheck' : 'shoppingCart'}
        label={'Order number'}
        defaultValue="BX-2026"
      />
      <Button icon={done ? ResetIcon : CheckIcon} onClick={() => (done = !done)}>
        {done ? 'Reset' : 'Confirm order'}
      </Button>
    </Space>
  )
}
```

### Component subpaths in development

Vite can prebundle every root export in development, including the synchronous `paths` table. To keep the development entry small as well, use the component's exact exported name in its path and the icon's camelCase key in its own path. Every documented component has a subpath. The default and named exports point to the same component, so context and the icon cache are shared across import styles.

```tsx
import Button from '@bingox/ui/components/Button'
import Input from '@bingox/ui/components/Input'
import SearchIcon from '@bingox/ui/icons/search'
import '@bingox/ui/style.css'

export function SearchTools() {
  return (
    <div>
      <Input label="Search projects" icon={SearchIcon} />
      <Button icon={SearchIcon}>Search</Button>
    </div>
  )
}
```

### Dynamic names

[Icon actions](http://127.0.0.1:4186/#/components/icon?example=icon-actions), Favorite state and [Find an icon](http://127.0.0.1:4186/#/components/icon?example=find-an-icon) use the `name` prop because the displayed icon depends on user interaction or search results.

In a standard Vite production build, a fixed icon reference adds its own drawing and the control's built-in actions. A control with no string icon never requests a name chunk. All 1,054 names remain available. The first use of a string name loads a small group of paths asynchronously. Concurrent lookups share the request, later switches reuse the result, and a late response cannot overwrite the current selection. The SVG keeps its dimensions while loading. Built-in names and extended names are grouped separately.

```tsx
import { Icon, Button, iconCategories, searchIcons } from '@bingox/ui'
import '@bingox/ui/style.css'

const matches = searchIcons('shopping-cart', 'commerce')
const categories = iconCategories.map(({ id, en }) => ({ value: id, label: en }))

export function CartAction(p: { saved: boolean }) {
  return <Button icon={p.saved ? 'check' : 'shoppingCart'}>Cart</Button>
}

export function OrderIcon(p: { delivered: boolean }) {
  return (
    <Icon
      name={p.delivered ? 'packageCheck' : 'clock'}
      label={p.delivered ? 'Delivered' : 'In transit'}
      size={24}
    />
  )
}
```

`searchIcons(query, categoryId?)` returns objects with `name`, `zh` and `category`. Leave out the category to search all groups. Use `IconName` to type dynamic selections. Decorative icons are hidden from assistive technology by default.

The public `paths` export is the complete synchronous lookup. Import it only when you need every drawing, for example in an icon browser. `searchIcons` and `iconCategories` use the separate search catalog. To preserve lazy loading, use an ESM build with dynamic imports and code splitting and deploy its generated chunks with the entry. Development prebundling and single-file builds may include additional data.

### Optional synchronous allowlist in Vite

Use `bingoxIcons()` only when you want a restricted, synchronous registry. It replaces the default lazy name loader with the 54 built-in icons plus any extra names you list. Declare every possible string value. An omitted extension will not render by name or appear in search. Unknown configuration keys fail the build. Individual icon components work independently of the list.

```ts
import { defineConfig } from 'vite'
import bingox from '@bingox/vite-plugin'
import { bingoxIcons } from '@bingox/ui/vite'

export default defineConfig({
  plugins: [bingox(), bingoxIcons(['shoppingCart', 'packageCheck'])],
})
```

The plugin applies in development and production. `paths`, `searchIcons` and `iconCategories` reflect the selected set. Restart the dev server after changing the list. The documentation site deliberately uses the full registry for browsing.

The library includes 104 original BingoX drawings and 950 icons adapted from Lucide 1.72.0 on a shared 24-unit grid. The package includes the Lucide and Feather notices in `lib/lucide-LICENSE.txt`. The site serves the same [license](public/lucide-LICENSE.txt). Rendering uses BingoX and inline SVG with no additional runtime dependency.

## Upgrading to 0.5.2-dev.8.9

- `Transfer` and `ToggleGroup` support required fields and whole selections via `form.setValues()`. Their submitted keys follow the available options. A disabled permission cannot satisfy a required `PermissionTree`.
- `Slider` displays the stepped value sent by the browser. A read-only `Rate` submits its current score, while a disabled rating submits nothing.
- `TagInput` emits form changes for committed tags. Errors supplied through `setErrors()` stay associated with the submitted values that produced them, including repeated fields.
- `Cascader` resolves a saved path from the root and blocks submission during a lookup or after a failed lookup. Retry the lookup or select another branch.
- `Calendar` moves by one week with Page Up and Page Down in weekly view. The board keeps focus on a moved card and the comment editor switches between independent drafts.

### Earlier picker changes

- Role counts and local virtual selections now follow the current options. `form.setValues()` can replace a full role selection or select a virtual option that has no mounted row. Disabled and unavailable targets leave the previous selection intact.
- A remote single-user picker with `all` offers the empty selection when its search is blank. Open menus follow their triggers when validation messages move the form.
- Disabling a picker closes its panel without committing draft dates. Disabling a parent menu closes its submenu.

All 554 previous icon names and paths are unchanged. The 500 new icons work with individual imports, named exports, and dynamic string props. No extra plugin configuration is required.

An edit made before hydration is delivered only if its original binding is still current. Switching between records with identical text cancels the pending edit. A sibling edit can replace a single record signal without dropping the proposal when the record keeps its own scalar `id`, field value and receiver. Ambiguous changes still cancel the proposal. Subsequent input goes to the current record.

Remove `bingoxIcons()` and its import to use lazy loading for string props. Keep an existing plugin configuration to preserve synchronous lookup for its selected names. Code that reads an SVG path immediately after rendering should use an imported icon component or wait for the name to resolve.

This preview accepts stable BingoX releases in the `^1.7.0` range, `1.9.0-dev.0` through `1.9.0-dev.2`, `1.9.0-rc.1` through `1.9.0-rc.3`, and the exact `2.0.0-dev.0` build for local trials. Other prereleases require separate verification. Install the new UI archive before upgrading the runtime. Keep the matching Vite plugin, router and store from the same starter. Run `npm ls bingox --all` to verify the dependency tree after installation.

- `Table` supports controlled pagination for record data through `page` and `onUpdatePage`. The orders example resets the page when the query changes and preserves the selected sort.
- `Chart` accepts a zero-based `activeIndex` so its highlighted point can follow an external selection. Use `onSelect` to handle chart clicks.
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
- `UserPicker` and `RolePicker` fill a normal form column and use a 200px preferred width in auto-sized filter rows. A parent can set a narrower width. Option labels wrap in the popup, while selected tags stay compact. Virtual lists keep their fixed row height.
- Use `Segmented` with `block equalWidth wrap={false} overflow="truncate"` or `overflow="scroll"` for narrow layouts. `ResponsiveTable` accepts strings or objects with `title`, `minWidth`, `width` and trailing `fixed: 'right'`. Object columns enable automatic layout unless you set a numeric breakpoint. Use `responsive="auto"` to measure text and use the breakpoint as a minimum. Set a minimum width for composite cells. Plain strings keep the original breakpoint behavior.
- Automatic tables measure the first 30 visible-page rows. Specify `actions: true` for button groups. After reducing cell padding, the table collapses optional columns by ascending `priority`. Unmarked and fixed columns stay visible. Cards restore optional fields unless hidden by the user or marked with `hideInCards`. Set `minWidth` for wrapping action groups. On a sized `Table`, `fitColumns` keeps sticky columns in place and scales the other columns when the container shrinks. `onLayoutChange(mode, hidden)` reports table, compact or cards mode and the effective hidden indexes.

## Features in the 0.5 series

- Browse [application blocks](https://ui.bingox.tech/#/blocks) for administration, accounts and teams, forms and approvals, collaboration, analytics, commerce, subscriptions and finance, content and files, permissions and system settings, and marketing and support. Filter by feature or component, open a direct link, reset a preview, or switch the code language. Sample submissions and transactions stay on the page.
- Each component loads its own examples and source. Open the interactive controls to change direction, dark mode, density, and available properties, then generate TSX. The panel lists optional boolean and enum properties that the basic example has not already bound. The right-hand contents list links to individual examples.
- The [theme editor](https://ui.bingox.tech/#/theme) supports brand colors, a 12-step palette, primary button text contrast, enhanced contrast, reduced motion, and overlay shadows. Export JSON to transfer editor settings or CSS to style an app. Set `data-bx-motion="reduced"` on a container to reduce motion locally.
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

The standard suite checks live prop changes, cancelled asynchronous updates, focus, native form values, and callbacks. It exercises all 60 application blocks and checks that edits and resets leave neighboring previews unchanged.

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
- **Upload** applies `accept` to file selection, drop and paste. In a mixed batch it reports the accepted list through `onFiles` before invoking `onReject` for each skipped file. Disabling the field cancels pending checks. While `beforeUpload` is pending, the last accepted files stay in the form and submission is blocked. If every proposed file is rejected, the previous selection remains. Reset discards pending results and restores a controlled `fileList`. Enable `preview` for local images. Use `request(file, progress, signal)` to report percentages and abort transfers on cancellation. Examples simulate progress, failures, and retries locally.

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
