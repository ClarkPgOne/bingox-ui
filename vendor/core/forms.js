import { formTickets, revokeFormSave } from "./draft-context.js";
import { preedit } from "./preedit.js";
import { effect, element, flushSync, signal, onCleanup, untrack } from "./index.js";
function read(binding) {
  return Array.isArray(binding) ? binding[0]() : binding.value;
}
function write(binding, value) {
  if (Array.isArray(binding))
    binding[1](value);
  else
    binding.value = value;
}
function listen(node, event, callback) {
  onCleanup(() => node.removeEventListener(event, callback, true));
  node.addEventListener(event, callback, true);
}
function committed(node, binding) {
  const phase = preedit(node);
  let composing = phase === "abandoned" ? void 0 : phase;
  let interrupted;
  function restore() {
    node.value = read(binding);
  }
  function commit() {
    if (read(binding) !== node.value)
      write(binding, node.value);
    notify(node);
  }
  function reset() {
    if (composing)
      interrupted = {};
    composing = void 0;
    trackDraft(node);
    restore();
  }
  edits.set(node, {
    pending: false,
    rejected: false,
    get composing() {
      return !!composing;
    },
    reset
  });
  if (composing)
    trackDraft(node);
  onCleanup(() => forgetEdit(node));
  listen(node, "compositionstart", () => {
    interrupted = void 0;
    composing = "explicit";
    notify(node);
  });
  listen(node, "compositionend", () => {
    if (interrupted) {
      interrupted.echo = node.value;
      restore();
      return;
    }
    composing = void 0;
    commit();
  });
  listen(node, "focus", () => {
    if (!composing)
      return;
    composing = void 0;
    restore();
    notify(node);
  });
  listen(node, "input", (event) => {
    if (interrupted && discardEcho(interrupted, node, event))
      return restore();
    interrupted = void 0;
    if (event.isComposing) {
      composing ??= "implicit";
      notify(node);
      return;
    }
    if (composing === "implicit")
      composing = void 0;
    if (!composing)
      commit();
  });
  effect(() => {
    const value = read(binding);
    if (typeof value !== "string")
      throw new TypeError("BingoX: bind:committed expects a string");
    if (!composing && node.value !== value)
      node.value = value;
  });
}
function values(binding) {
  const current = read(binding);
  if (!Array.isArray(current) || current.some((v) => typeof v !== "string"))
    throw new TypeError("BingoX: bind:values expects an array of strings");
  return new Set(current);
}
function multiple(node, binding, draft) {
  if (!node.multiple)
    throw new TypeError("BingoX: bind:values requires a multiple select");
  function commit(selected) {
    const previous = values(binding);
    const next = /* @__PURE__ */ new Set();
    for (const option2 of node.options) {
      const fixed = option2.disabled || option2.parentElement instanceof HTMLOptGroupElement && option2.parentElement.disabled;
      const include = fixed ? previous.has(option2.value) : selected ? selected.has(option2.value) : option2.selected;
      if (include)
        next.add(option2.value);
    }
    write(binding, [...next]);
  }
  if (draft)
    untrack(() => commit(draft));
  listen(node, "change", () => commit());
  function update() {
    const model = values(binding);
    for (const option2 of node.options) {
      const selected = model.has(option2.value);
      if (option2.selected !== selected)
        option2.selected = selected;
    }
  }
  effect(update);
  watchOptions(node, update);
}
function watchOptions(node, update) {
  const observer = new MutationObserver(update);
  observer.observe(node, {
    childList: true,
    subtree: true,
    characterData: true,
    attributeFilter: ["value"]
  });
  onCleanup(() => observer.disconnect());
}
function formElement(tag, props, children, draft) {
  const { "bind:values": choices, "bind:committed": text, "bind:smart": smart, ref, ...ordinary } = props;
  const node = element(tag, ordinary, children);
  if (choices && node instanceof HTMLSelectElement)
    multiple(node, choices, draft);
  else if (node instanceof HTMLSelectElement && ordinary["bind:value"]) {
    if (node.multiple)
      throw new TypeError("BingoX: use bind:values for multiple selects");
    const source = ordinary["bind:value"];
    watchOptions(node, () => {
      const value = String(read(source) ?? "");
      if (node.value !== value || value === "" && node.selectedIndex < 0)
        node.value = value;
    });
  } else if (text && (node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement))
    committed(node, text);
  else if (smart && (node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement)) {
    const attach = smart();
    attach(node);
  } else
    throw new TypeError("BingoX: incompatible form control");
  if (ref)
    untrack(ref(), node);
  return node;
}
function defineBinding(codec) {
  return codec;
}
let lastMoney;
function money(currency) {
  if (lastMoney?.currency === currency)
    return lastMoney.codec;
  const formatter = new Intl.NumberFormat("en-US", { style: "currency", currency });
  const places = formatter.resolvedOptions().maximumFractionDigits ?? 2;
  function decimal(value) {
    if (!Number.isSafeInteger(value))
      throw new TypeError("BingoX: bind:money expects integer minor units");
    const sign = value < 0 || Object.is(value, -0) ? "-" : "";
    const digits = String(Math.abs(value)).padStart(places + 1, "0");
    return sign + (places ? digits.slice(0, -places) + "." + digits.slice(-places) : digits);
  }
  const codec = {
    format(value) {
      const [whole, fraction] = decimal(value).split(".");
      return formatter.formatToParts(Number(whole)).map((part) => part.type === "fraction" ? fraction : part.value).join("");
    },
    edit: decimal,
    parse(text) {
      const match = /^([+-]?)(\d+)(?:\.(\d+))?$/.exec(text);
      if (!match || (match[3]?.length ?? 0) > places)
        return;
      const minor = Number(match[1] + match[2] + (match[3] ?? "").padEnd(places, "0"));
      return Number.isSafeInteger(minor) ? minor : void 0;
    }
  };
  lastMoney = { currency, codec };
  return codec;
}
const numeric = {
  format: String,
  parse(text) {
    if (!/^[+-]?(?:\d+|\d*\.\d+)$/.test(text))
      return;
    const value = Number(text);
    if (Number.isFinite(value) && (!Number.isInteger(value) || Number.isSafeInteger(value)))
      return value;
  }
};
function discardEcho(interrupted, node, event) {
  if (event.isComposing)
    return true;
  const echo = interrupted.echo;
  interrupted.echo = void 0;
  return node.value === echo;
}
const edits = /* @__PURE__ */ new WeakMap();
const drafts = /* @__PURE__ */ new Set();
function trackDraft(node) {
  const edit = edits.get(node);
  if (!edit)
    return;
  if (edit.composing || edit.pending || edit.rejected) {
    edit.draft ??= new WeakRef(node);
    drafts.add(edit.draft);
  } else if (edit.draft)
    drafts.delete(edit.draft);
}
function forgetEdit(node) {
  const draft = edits.get(node)?.draft;
  if (draft)
    drafts.delete(draft);
  edits.delete(node);
}
const changes = /* @__PURE__ */ new WeakMap();
const documents = /* @__PURE__ */ new WeakMap();
function fieldEdit(event) {
  const control = event.target;
  const owner = control.form;
  if (owner && (event.currentTarget === owner || event.currentTarget === owner.ownerDocument && !owner.contains(control))) {
    changes.get(owner)?.(control.name);
  }
}
function watchEdits(node) {
  listen(node, "input", fieldEdit);
  listen(node, "change", fieldEdit);
  const doc = node.ownerDocument;
  const count = documents.get(doc) ?? 0;
  if (!count) {
    doc.addEventListener("input", fieldEdit, true);
    doc.addEventListener("change", fieldEdit, true);
  }
  documents.set(doc, count + 1);
  onCleanup(() => {
    const remaining = documents.get(doc) - 1;
    if (remaining)
      documents.set(doc, remaining);
    else {
      documents.delete(doc);
      doc.removeEventListener("input", fieldEdit, true);
      doc.removeEventListener("change", fieldEdit, true);
    }
  });
}
function controlsOf(form) {
  return Object.getOwnPropertyDescriptor(window.HTMLFormElement.prototype, "elements").get.call(form);
}
const constraints = [
  "value",
  "selected",
  "size",
  "required",
  "disabled",
  "readonly",
  "pattern",
  "min",
  "max",
  "step",
  "minlength",
  "maxlength",
  "multiple",
  "type",
  "name",
  "form"
];
const membership = /* @__PURE__ */ new WeakMap();
const fieldsSelector = "input,select,textarea,option";
const externalSelector = "input[form],select[form],textarea[form],form[id]";
function changedAttribute(record) {
  return record.target.getAttribute(record.attributeName) !== record.oldValue;
}
function legendChange(record) {
  if (record.type !== "childList" || record.target.localName !== "fieldset")
    return false;
  for (const nodes of [record.addedNodes, record.removedNodes]) {
    for (const node of nodes)
      if (node.localName === "legend")
        return true;
  }
  return false;
}
function optionParent(record) {
  const node = record.type === "characterData" ? record.target.parentElement : record.target;
  return node?.localName === "option" ? node : null;
}
function affectsFields(record) {
  if (legendChange(record) || record.type !== "attributes" && optionParent(record))
    return true;
  if (record.type === "attributes") {
    const target = record.target;
    if (target.localName === "button" && record.attributeName === "disabled")
      return false;
    return changedAttribute(record);
  }
  for (const nodes of [record.addedNodes, record.removedNodes]) {
    for (const node of nodes) {
      if (node.nodeType !== 1)
        continue;
      const element2 = node;
      if (element2.matches(fieldsSelector) || element2.firstElementChild && element2.querySelector(fieldsSelector))
        return true;
    }
  }
  return false;
}
const associations = /* @__PURE__ */ new WeakMap();
function observeOwners(doc) {
  const observer = new window.MutationObserver((records) => {
    const updates = /* @__PURE__ */ new Set();
    function add(id) {
      const form = id && doc.getElementById(id);
      const update = form && membership.get(form);
      if (update)
        updates.add(update);
    }
    function inspect(element2) {
      add(element2.getAttribute(element2.localName === "form" ? "id" : "form"));
    }
    for (const record of records) {
      const option2 = optionParent(record);
      if (option2)
        add(option2.closest("select")?.getAttribute("form") ?? null);
      if (record.type === "characterData")
        continue;
      if (record.type === "attributes") {
        if (!changedAttribute(record))
          continue;
        if (record.attributeName === "form")
          add(record.oldValue);
        const target = record.target;
        add(target.getAttribute("form"));
        if (target.localName === "fieldset" && record.attributeName === "disabled")
          target.querySelectorAll(externalSelector).forEach(inspect);
      } else {
        const target = record.target;
        if (legendChange(record))
          target.querySelectorAll(externalSelector).forEach(inspect);
        if (target.localName === "select" || target.localName === "optgroup")
          add(target.closest("select")?.getAttribute("form") ?? null);
        for (const nodes of [record.addedNodes, record.removedNodes]) {
          for (const node of nodes) {
            if (node.nodeType !== 1)
              continue;
            const element2 = node;
            if (element2.matches(externalSelector))
              inspect(element2);
            if (element2.firstElementChild)
              element2.querySelectorAll(externalSelector).forEach(inspect);
          }
        }
      }
    }
    let changed = false;
    for (const update of updates)
      if (update())
        changed = true;
    if (changed)
      flushSync();
  });
  observer.observe(doc, {
    childList: true,
    subtree: true,
    characterData: true,
    attributeOldValue: true,
    attributeFilter: constraints
  });
  return { count: 0, observer };
}
function watchFields(node, refresh, version) {
  const doc = node.ownerDocument;
  let named = false;
  function register(next) {
    if (next === named)
      return;
    named = next;
    const entry = associations.get(doc) ?? observeOwners(doc);
    if (named) {
      entry.count++;
      associations.set(doc, entry);
    } else if (!--entry.count) {
      entry.observer.disconnect();
      associations.delete(doc);
    }
  }
  let last;
  let seen = -1;
  function update() {
    const affected = [];
    for (const field of controlsOf(node)) {
      const edit = edits.get(field);
      const control = field;
      const error = control.willValidate && !control.validity.valid;
      if (error || edit?.composing || edit?.pending || edit?.rejected) {
        affected.push([
          control.name,
          error && control.validationMessage,
          edit?.composing,
          edit?.pending,
          edit?.rejected
        ]);
      }
    }
    const signature = JSON.stringify(affected);
    if (seen === version() && last === signature)
      return false;
    last = signature;
    refresh();
    seen = version();
    return true;
  }
  membership.set(node, update);
  register(!!node.id);
  const observer = new window.MutationObserver((records) => {
    register(!!node.id);
    if (records.some(affectsFields) && update())
      flushSync();
  });
  observer.observe(node, {
    childList: true,
    subtree: true,
    characterData: true,
    attributeOldValue: true,
    attributeFilter: [...constraints, "id"]
  });
  onCleanup(() => {
    observer.disconnect();
    membership.delete(node);
    register(false);
  });
}
function notify(node) {
  trackDraft(node);
  const form = node.form;
  if (form)
    changes.get(form)?.();
}
function settle(form, event) {
  flushSync();
  const controls = Array.from(controlsOf(form));
  if (controls.some((field) => edits.get(field)?.composing))
    return false;
  for (const field of controls) {
    const edit = edits.get(field);
    if (edit?.pending)
      edit.flush?.();
  }
  flushSync();
  const submitter = event?.submitter;
  const draft = !!event && (window.Element.prototype.hasAttribute.call(form, "novalidate") || !!submitter?.hasAttribute("formnovalidate"));
  for (const field of controlsOf(form)) {
    const edit = edits.get(field);
    if (edit?.pending || edit?.composing || draft && edit?.rejected)
      return false;
  }
  return draft || window.HTMLFormElement.prototype.checkValidity.call(form);
}
function guardSubmit(event, validate) {
  let allowed = false;
  try {
    allowed = validate();
  } finally {
    if (!allowed) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }
}
function option(value) {
  return typeof value === "function" ? value() : value;
}
function smartInput(props, name, custom, server) {
  const { ["bind:" + name]: source, debounce, currency, ...ordinary } = props;
  const revision = queryRevision.get(source);
  function current() {
    if (typeof source === "function") {
      const [record, key] = source();
      return { record, key, value: record[key] };
    }
    return {
      record: void 0,
      key: revision?.(),
      value: read(source)
    };
  }
  const delay = Number(option(debounce) ?? 0);
  if (!Number.isFinite(delay) || delay < 0 || delay > 2147483647)
    throw new RangeError("BingoX: invalid debounce delay");
  const isNumber = name === "number" || name === "value" && typeof untrack(current).value === "number";
  const codec = custom ?? (name === "money" ? money(String(option(currency) ?? "USD")) : isNumber ? numeric : { format: String, parse: (text) => text });
  if (server)
    return { ...ordinary, value: codec.format(untrack(current).value) };
  const limits = ["min", "max", "step"].filter((key) => typeof ordinary[key] === "function");
  for (const key of limits)
    delete ordinary[key];
  function attach(node) {
    let timer;
    let pending;
    let rejected;
    let disposed = false;
    let submitRoot;
    let submitOwner = null;
    let composing;
    let blurred = false;
    let interrupted;
    let echo;
    let editing = node.ownerDocument.activeElement === node;
    let previous = untrack(current);
    function cancel() {
      if (timer !== void 0)
        clearTimeout(timer);
      timer = void 0;
      pending = void 0;
      submitRoot?.removeEventListener("submit", submit, true);
      submitRoot = void 0;
      submitOwner?.removeEventListener("submit", submit, true);
      submitOwner = null;
      notify(node);
    }
    function display(value) {
      const text = editing && codec.edit ? codec.edit(value) : codec.format(value);
      if (node.value !== text)
        node.value = text;
      rejected = void 0;
      if (typeof value === "number")
        valid(value);
      else {
        node.setCustomValidity("");
        notify(node);
      }
    }
    function sync() {
      const next = current();
      if (composing)
        return false;
      if (next.record === previous.record && Object.is(next.key, previous.key) && Object.is(next.value, previous.value))
        return false;
      cancel();
      previous = next;
      echo = void 0;
      display(next.value);
      return true;
    }
    function valid(value) {
      let ok = value !== void 0;
      if (typeof value === "number") {
        const min = node.getAttribute("min");
        const max = node.getAttribute("max");
        const step = Number(node.getAttribute("step"));
        const units = (value - Number(min)) / step;
        ok = Number.isFinite(value) && (codec !== numeric || !Number.isInteger(value) || Number.isSafeInteger(value)) && !(min !== null && value < Number(min)) && !(max !== null && value > Number(max)) && !(step > 0 && Math.abs(units - Math.round(units)) > 1e-9);
      }
      node.setCustomValidity(ok ? "" : "Enter a valid value.");
      notify(node);
      return ok;
    }
    function assign(value) {
      if (Object.is(value, previous.value))
        return;
      if (previous.record)
        previous.record[previous.key] = value;
      else {
        write(source, value);
        previous.key = revision?.();
      }
      previous.value = value;
    }
    function flush() {
      const draft = pending;
      cancel();
      if (draft && !sync() && draft.text === node.value)
        accept(draft.text, draft.value, true);
    }
    function submit(event) {
      const form = node.form;
      if (form && event.target === form)
        guardSubmit(event, () => settle(form, event));
    }
    function watchSubmit() {
      submitRoot = node.getRootNode();
      submitRoot.addEventListener("submit", submit, true);
      submitOwner = node.form;
      submitOwner?.addEventListener("submit", submit, true);
      notify(node);
    }
    function input(immediate = false) {
      cancel();
      if (sync())
        return;
      const text = node.value;
      let value;
      try {
        value = codec.parse(text);
      } catch {
        value = void 0;
      }
      if (!disposed)
        accept(text, value, immediate);
    }
    function accept(text, value, immediate) {
      if (!valid(value)) {
        rejected = { text, value };
        trackDraft(node);
        return;
      }
      rejected = void 0;
      if (!delay || immediate) {
        trackDraft(node);
        return assign(value);
      }
      pending = { text, value };
      timer = setTimeout(flush, delay);
      watchSubmit();
    }
    function revalidate() {
      if (disposed || composing || sync())
        return;
      if (pending) {
        valid(pending.value);
      } else if (rejected) {
        if (rejected.text !== node.value || typeof rejected.value !== "number")
          return;
        accept(rejected.text, rejected.value, !editing);
        if (!editing && !node.validity.customError)
          display(current().value);
      } else if (typeof previous.value === "number")
        valid(previous.value);
    }
    function start(mode) {
      cancel();
      interrupted = void 0;
      composing = mode;
      echo = void 0;
      watchSubmit();
    }
    function finish() {
      if (interrupted) {
        interrupted.echo = node.value;
        display(current().value);
        return;
      }
      if (!composing)
        return;
      composing = void 0;
      input(blurred);
      if (blurred && !node.validity.customError)
        display(current().value);
      blurred = false;
      echo = node.value;
    }
    listen(node, "compositionstart", () => start("explicit"));
    listen(node, "compositionend", finish);
    listen(node, "input", (event) => {
      if (interrupted && discardEcho(interrupted, node, event))
        return display(current().value);
      interrupted = void 0;
      if (event.isComposing) {
        if (!composing)
          start("implicit");
      } else if (composing === "implicit")
        finish();
      else if (!composing) {
        const duplicate = echo === node.value;
        echo = void 0;
        if (!duplicate)
          input();
      }
    });
    listen(node, "focus", () => {
      editing = true;
      if (blurred && composing) {
        composing = void 0;
        cancel();
        previous = untrack(current);
        display(previous.value);
      }
      blurred = false;
      if (codec.edit && !pending && !composing && !rejected) {
        display(current().value);
        node.select();
      }
    });
    listen(node, "blur", () => {
      editing = false;
      if (composing) {
        blurred = true;
        return;
      }
      if (pending)
        flush();
      if (!node.validity.customError) {
        display(current().value);
        if (echo !== void 0)
          echo = node.value;
      }
    });
    edits.set(node, {
      get pending() {
        return !!pending;
      },
      get rejected() {
        return !!rejected;
      },
      get composing() {
        return !!composing;
      },
      flush,
      reset() {
        if (composing)
          interrupted = {};
        composing = void 0;
        echo = void 0;
        blurred = false;
        cancel();
        previous = untrack(current);
        display(previous.value);
      }
    });
    onCleanup(() => {
      forgetEdit(node);
      disposed = true;
      cancel();
    });
    if (limits.length) {
      let initialized = false;
      effect(() => {
        for (const key of limits) {
          const value = option(props[key]);
          if (value == null || value === false)
            node.removeAttribute(key);
          else
            node.setAttribute(key, value === true ? "" : String(value));
        }
        if (initialized)
          untrack(revalidate);
        initialized = true;
      });
    }
    const phase = preedit(node);
    if (phase === "abandoned")
      display(previous.value);
    else if (phase) {
      start(phase);
      blurred = !editing;
    } else if (node.value !== node.defaultValue)
      input(true);
    else
      display(previous.value);
    effect(() => {
      sync();
    });
  }
  return { ...ordinary, "bind:smart": () => attach };
}
function createForm(read2, restore, initial) {
  let form;
  const original = { ...initial ?? untrack(read2) };
  const baseline = signal(original);
  let savedKeys = Object.keys(original);
  const messages = /* @__PURE__ */ new Map();
  const revision = signal(0);
  let serial = 0;
  function refresh() {
    revision.value = ++serial;
  }
  function fields() {
    void revision.value;
    return form ? controlsOf(form) : [];
  }
  function* active() {
    void revision.value;
    if (!form)
      return;
    for (const ref of drafts) {
      const node = ref.deref();
      if (!node)
        drafts.delete(ref);
      else if (node.form === form && node.type !== "image") {
        const edit = edits.get(node);
        if (edit && (edit.composing || edit.pending || edit.rejected))
          yield node;
      }
    }
  }
  function edited(first = false) {
    const values2 = read2();
    const saved = baseline.value;
    let pending;
    for (const node of active())
      (pending ??= /* @__PURE__ */ new Set()).add(node.name);
    const result = [];
    const keys = Object.keys(values2);
    let shared = keys.length;
    for (const key of keys) {
      const value = values2[key];
      const changed = !Object.is(value, saved[key]);
      const added = (changed || value === void 0) && !Object.hasOwn(saved, key);
      if (added)
        shared--;
      if (added || pending?.has(key) || changed) {
        result.push(key);
        if (first)
          return result;
      }
    }
    if (shared < savedKeys.length) {
      for (const key of savedKeys) {
        if (Object.hasOwn(values2, key))
          continue;
        result.push(key);
        if (first)
          break;
      }
    }
    return result;
  }
  function valid() {
    for (const node of fields()) {
      if (edits.get(node)?.composing)
        return false;
      const control = node;
      if (control.willValidate && !control.validity.valid)
        return false;
    }
    return !messages.size;
  }
  function validate() {
    return !!form && settle(form) && !messages.size;
  }
  const tickets = /* @__PURE__ */ new WeakMap();
  let issued = 0;
  let accepted = 0;
  function reset() {
    accepted = ++issued;
    revokeFormSave(state);
    messages.clear();
    restore({ ...baseline.value });
    for (const node of Array.from(fields()))
      edits.get(node)?.reset();
    refresh();
    flushSync();
  }
  const state = {
    ref(node) {
      if (form || changes.has(node))
        throw new Error("BingoX: form state already attached");
      form = node;
      changes.set(node, (name) => {
        if (name !== void 0)
          messages.delete(name);
        refresh();
      });
      watchEdits(node);
      effect(() => {
        read2();
        refresh();
      });
      watchFields(node, refresh, () => serial);
      listen(node, "submit", (event) => guardSubmit(event, () => settle(node, event) && !messages.size));
      listen(node, "reset", (event) => {
        event.preventDefault();
        reset();
      });
      onCleanup(() => {
        form = void 0;
        changes.delete(node);
        messages.clear();
        accepted = ++issued;
        revokeFormSave(state);
      });
    },
    get dirty() {
      return edited(true).length > 0;
    },
    get edited() {
      return edited();
    },
    get pending() {
      for (const node of active()) {
        const edit = edits.get(node);
        if (edit.composing || edit.pending)
          return true;
      }
      return false;
    },
    get valid() {
      return valid();
    },
    get errors() {
      const errors = /* @__PURE__ */ Object.create(null);
      for (const node of fields()) {
        if (!("willValidate" in node))
          continue;
        const control = node;
        if (control.name && control.willValidate && !control.validity.valid)
          errors[control.name] = control.validationMessage;
      }
      for (const [key, value] of messages)
        errors[key] = value;
      return errors;
    },
    setError(key, message) {
      if (message)
        messages.set(key, message);
      else
        messages.delete(key);
      refresh();
    },
    validate,
    snapshot() {
      const values2 = Object.freeze({ ...read2() });
      tickets.set(values2, ++issued);
      return values2;
    },
    markSaved(values2) {
      const ticket = tickets.get(values2);
      if (!ticket)
        throw new TypeError("BingoX: markSaved expects a snapshot from this form");
      if (ticket <= accepted)
        return;
      accepted = ticket;
      revokeFormSave(state);
      savedKeys = Object.keys(values2);
      baseline.value = { ...values2 };
    },
    reset
  };
  formTickets.set(state, (snapshot) => (tickets.get(snapshot) ?? 0) > accepted);
  return state;
}
const queryRevision = /* @__PURE__ */ new WeakMap();
function queryParam(_name, _initial, _options) {
  throw new Error("BingoX: use let field = queryParam(name, initial) in JSX");
}
function queryCell(name, initial, options = {}) {
  if (typeof window === "undefined")
    return signal(initial);
  const hash = options.mode ? options.mode === "hash" : location.hash.startsWith("#/");
  function params() {
    return new URLSearchParams(hash ? location.hash.split("?").slice(1).join("?") : location.search);
  }
  function current() {
    const text = params().get(name);
    if (text === null)
      return initial;
    if (typeof initial === "number")
      return text.trim() && Number.isFinite(Number(text)) ? Number(text) : initial;
    if (typeof initial === "boolean")
      return text === "true" ? true : text === "false" ? false : initial;
    return text;
  }
  const state = signal(current());
  const route = () => hash ? location.hash.split("?")[0] || "#/" : location.pathname;
  let path = route();
  let revision = 0;
  const changed = signal(0);
  let editingAt;
  const sync = (event) => {
    if ((event?.type === "hashchange" || event?.type === "popstate") && editingAt === location.href)
      return;
    editingAt = void 0;
    const next = route();
    if (path !== next || event?.type === "popstate") {
      path = next;
      changed.value = ++revision;
    }
    state.value = current();
  };
  const events = ["popstate", "hashchange", "bingox:query", "bingox:location"];
  for (const event of events)
    window.addEventListener(event, sync);
  let active = true;
  onCleanup(() => {
    active = false;
    for (const event of events)
      window.removeEventListener(event, sync);
  });
  const field = {
    get value() {
      return state.value;
    },
    set value(next) {
      if (!active || typeof next === "number" && !Number.isFinite(next))
        return;
      const query = params();
      if (Object.is(state.value, next) && !(Object.is(initial, next) && query.has(name)))
        return;
      if (Object.is(initial, next))
        query.delete(name);
      else
        query.set(name, String(next));
      const url = new URL(location.href);
      if (hash)
        url.hash = route() + (query.size ? "?" + query : "");
      else
        url.search = query.toString();
      const intent = new CustomEvent("bingox:query-intent", {
        detail: {
          mode: hash ? "hash" : "history",
          name,
          value: query.get(name),
          push: options.push === true
        },
        cancelable: true
      });
      state.value = next;
      if (hash)
        editingAt = location.href;
      if (!window.dispatchEvent(intent))
        return;
      const original = location.href;
      try {
        history.replaceState(history.state, "", url);
      } catch (error) {
        sync();
        throw error;
      }
      sync();
      const edit = new CustomEvent("bingox:query", {
        detail: hash ? "hash" : "history",
        cancelable: options.push === true
      });
      if (window.dispatchEvent(edit) && edit.cancelable && location.href === url.href) {
        history.replaceState(history.state, "", original);
        history.pushState(history.state, "", url);
      }
    }
  };
  queryRevision.set(field, () => route() === path ? changed.value : revision + 1);
  return field;
}
queryParam.cell = queryCell;
export {
  createForm,
  defineBinding,
  formElement,
  queryParam,
  smartInput
};
