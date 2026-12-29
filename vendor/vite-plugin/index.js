// packages/vite-plugin/dist/index.js
import { hash } from "node:crypto";
import { posix, win32 } from "node:path";

// packages/compiler/dist/index.js
import { transformSync } from "@babel/core";
import * as t12 from "@babel/types";

// packages/compiler/dist/features.js
import * as t4 from "@babel/types";

// packages/compiler/dist/automatic.js
import * as t3 from "@babel/types";

// packages/compiler/dist/destructure.js
import * as t2 from "@babel/types";

// packages/compiler/dist/component.js
import * as t from "@babel/types";
function isComponentFunction(fn) {
  if (!fn.isFunction())
    return false;
  const id = (fn.isFunctionDeclaration() || fn.isFunctionExpression()) && fn.node.id ? fn.node.id : fn.parentPath.isVariableDeclarator() ? fn.parentPath.node.id : void 0;
  return fn.parentPath.isExportDefaultDeclaration() || t.isIdentifier(id) && /^[A-Z]/.test(id.name);
}
function outerExpression(path) {
  while (path.parentPath?.isTSNonNullExpression() || path.parentPath?.isTSAsExpression() || path.parentPath?.isTSSatisfiesExpression() || path.parentPath?.isTSTypeAssertion() || path.parentPath?.isTSInstantiationExpression() || path.parentPath?.isParenthesizedExpression())
    path = path.parentPath;
  return path;
}
function unboundRead(path, read) {
  const outer = outerExpression(path);
  return outer.key === "callee" || outer.key === "tag" ? t.sequenceExpression([t.numericLiteral(0), read]) : read;
}
function tagRoot(name) {
  while (t.isJSXMemberExpression(name))
    name = name.object;
  return name;
}

// packages/compiler/dist/diagnostics.js
var rules = {
  BINGO_ACTION: [
    "invalid or competing button action",
    "Pass an action handle in braces without onClick or aria-busy."
  ],
  BINGO_PASSWORD_STATE: [
    "password inputs cannot bind to remember or queryParam state",
    "Bind the password to a separate local let and keep it out of storage and URLs."
  ],
  BINGO_STATE_MACRO: [
    "invalid state declaration",
    "Use let for remember and queryParam, and const for aggregates with an array and selector."
  ],
  BINGO_DERIVED_WRITE: [
    "derived values are read-only",
    "Update the source state used in the calculation."
  ],
  BINGO_DESTRUCTURE: [
    "assign reactive variables individually",
    "Destructure into temporary names, then assign each reactive variable separately."
  ],
  BINGO_TAG: [
    "invalid tag name",
    "Use an HTML tag or a component name such as Panel instead of a namespaced JSX tag."
  ],
  BINGO_SPREAD: [
    "use explicit JSX attributes instead of spreads",
    "Replace {...props} with individual attributes such as title={props.title}."
  ],
  BINGO_ATTRIBUTE: [
    "missing attribute expression",
    "Supply a non-empty JSX expression such as title={name}, or omit the attribute."
  ],
  BINGO_EVENT: [
    "pass a function using onClick={handler} or another camelCase event",
    "Use a camelCase event name and pass a function in braces, such as onClick={save}."
  ],
  BINGO_REF: [
    "ref expects a callback",
    "Pass a callback in braces, for example ref={node => node.focus()}."
  ],
  BINGO_BINDING: [
    "bind:value / bind:checked requires a component let or a writable signal.value",
    "Use bind:value or bind:checked with a component-level let or a writable property."
  ],
  BINGO_COMPONENT_BINDING: [
    "a component binding requires a writable target and an unambiguous prop pair",
    "Use bind:value={state} with a component let, signal.value or writable field. Omit competing value and onUpdateValue props. Use a lower camel case prop name."
  ],
  BINGO_FORM_BINDING: [
    "incompatible form control or competing value bindings",
    "Use bind:values on <select multiple> or bind:committed on a text input or textarea. Use one binding without a separate value or checked attribute."
  ],
  BINGO_CONTEXT_READ: [
    "context consumers are read-only",
    "Use const value = Token.use() in component setup. To request a change, capture Token.useSetter() from a provider with an update callback."
  ],
  BINGO_COMMUNICATION: [
    "component macros need a component and a valid argument",
    "Use emit(event, ...args) or expose(handle) inside a component. Use a plain props parameter for complex destructuring or nonliteral defaults."
  ],
  BINGO_EXPOSE: [
    "expose needs a single top-level call",
    "Call expose(handle) once during component setup, outside callbacks and branches."
  ],
  BINGO_PROP_BINDING: [
    "component props are read-only",
    "Pass an update callback or bind to local writable state instead."
  ],
  BINGO_DERIVED_BINDING: [
    "cannot bind to a derived value",
    "Bind the input to writable source state, or use value={total} for a one-way display."
  ],
  BINGO_CHILD: [
    "unsupported JSX child",
    "Put the child expression in braces, for example {items} instead of {...items}."
  ]
};
var rule = /* @__PURE__ */ Symbol("BingoX compiler rule");
function compilerError(path, code) {
  const error = path.buildCodeFrameError("BingoX: " + rules[code][0]);
  error[rule] = code;
  const start = path.node.loc?.start;
  if (start)
    error.loc = { line: start.line, column: start.column };
  return error;
}
function toDiagnostic(error, filename) {
  const failure = error;
  if (failure?.diagnostic) {
    return { ...failure.diagnostic, ...filename === void 0 ? {} : { filename } };
  }
  const parse = failure?.code === "BABEL_PARSE_ERROR";
  const key = failure?.[rule] ?? (parse && failure?.reasonCode === "AttributeIsEmpty" ? "BINGO_ATTRIBUTE" : void 0);
  const loc = failure?.loc;
  const file = filename ?? failure?.diagnostic?.filename ?? "Component.tsx";
  const header = typeof failure?.message === "string" ? failure.message.split(/\r?\n/, 1)[0] : "Compilation failed";
  const [message, hint] = key ? rules[key] : parse ? [
    header.replace(/^.*?: /, "").replace(/ \(\d+:\d+\)$/, ""),
    /jsx|closingtag/i.test(failure?.reasonCode ?? "") ? "Check the opening and closing JSX tags and the braces around child expressions." : "Check the reported token and the preceding expression for missing delimiters or values."
  ] : [
    header,
    "Inspect the original compiler error and check the input and plugin configuration."
  ];
  return {
    code: key ?? (parse ? "BINGO_SYNTAX" : "BINGO_COMPILE"),
    message,
    hint,
    filename: file,
    ...loc && Number.isInteger(loc.line) && Number.isInteger(loc.column) ? { line: loc.line, column: loc.column } : {}
  };
}
function withDiagnostic(error, filename) {
  const diagnostic = toDiagnostic(error, filename);
  if (error && typeof error === "object" && Object.isExtensible(error))
    return Object.assign(error, { diagnostic });
  return Object.assign(new Error(diagnostic.message, { cause: error }), { diagnostic });
}

// packages/compiler/dist/destructure.js
function fields(path) {
  const fn = path.getFunctionParent();
  if (!fn || fn.node.params.length !== 1 || fn.node.generator)
    return;
  if (!isComponentFunction(fn))
    return;
  const param = fn.node.params[0];
  const pattern = path.isVariableDeclarator() ? path.node.id : path.node;
  if (!t2.isObjectPattern(pattern))
    return;
  if (pattern !== param) {
    const decl = path.parentPath;
    if (!path.isVariableDeclarator() || !decl?.isVariableDeclaration({ kind: "const" }) || decl.node.declarations.length !== 1 || decl.parentPath.node !== fn.node.body || !t2.isIdentifier(param) || !t2.isIdentifier(path.node.init, { name: param.name }) || !fn.scope.getBinding(param.name)?.constant)
      return;
  }
  const out = [];
  for (const field of pattern.properties) {
    if (!t2.isObjectProperty(field) || field.computed || !t2.isIdentifier(field.key))
      return;
    const value2 = field.value;
    const local = t2.isAssignmentPattern(value2) ? value2.left : value2;
    const fallback = t2.isAssignmentPattern(value2) ? value2.right : void 0;
    if (!t2.isIdentifier(local))
      return;
    if (fallback && !t2.isStringLiteral(fallback) && !t2.isBooleanLiteral(fallback) && !t2.isNumericLiteral(fallback) && !t2.isNullLiteral(fallback) && !t2.isBigIntLiteral(fallback) && !(t2.isUnaryExpression(fallback, { operator: "-" }) && t2.isNumericLiteral(fallback.argument)))
      return;
    const binding = fn.scope.getBinding(local.name);
    if (!binding?.constant)
      return;
    out.push({ key: field.key, local, fallback });
  }
  return out.length ? out : void 0;
}
function isDestructuredProp(path) {
  return (path.isObjectPattern() || path.isVariableDeclarator() && t2.isObjectPattern(path.node.id)) && !path.scope.getProgramParent().hasGlobal("eval") && !!fields(path);
}
function readProp({ source, key, fallback }, path) {
  const read = t2.memberExpression(t2.cloneNode(source), t2.cloneNode(key));
  if (fallback) {
    const value2 = t2.identifier("value");
    return t2.callExpression(t2.arrowFunctionExpression([t2.assignmentPattern(value2, t2.cloneNode(fallback))], t2.cloneNode(value2)), [read]);
  }
  return unboundRead(path, read);
}
function transformDestructuredProps(program, specialized) {
  const tags = /* @__PURE__ */ new WeakMap();
  const reads = /* @__PURE__ */ new Map();
  const patterns = [];
  program.traverse({
    ObjectPattern(path) {
      const fn = path.getFunctionParent();
      if (!fn || specialized?.has(fn.node))
        return;
      const props = fields(path.parentPath.isVariableDeclarator() ? path.parentPath : path);
      if (!props)
        return;
      const source = fn.scope.generateUidIdentifier("props");
      for (const field of props)
        reads.set(field.local, { ...field, source });
      patterns.push([path, source]);
    }
  });
  if (!reads.size)
    return;
  program.traverse({
    JSXOpeningElement(path) {
      if (t2.isJSXNamespacedName(path.node.name))
        return;
      const root = tagRoot(path.node.name);
      const binding = path.scope.getBinding(root.name);
      const field = binding && reads.get(binding.identifier);
      if (field)
        tags.set(root, readProp(field, path));
    },
    ReferencedIdentifier(path) {
      if (!path.isIdentifier() || path.parentPath.isTSType())
        return;
      const binding = path.scope.getBinding(path.node.name);
      const field = binding && reads.get(binding.identifier);
      if (!field)
        return;
      const parent = path.parentPath;
      if (parent.isJSXExpressionContainer() && parent.parentPath.isJSXAttribute()) {
        const attr = parent.parentPath.node.name;
        if (t2.isJSXNamespacedName(attr) && attr.namespace.name === "bind")
          throw compilerError(path, "BINGO_PROP_BINDING");
      }
      if (parent.isObjectProperty() && parent.node.shorthand)
        parent.node.shorthand = false;
      path.replaceWith(readProp(field, path));
      path.skip();
    }
  });
  for (const [pattern, source] of patterns) {
    source.typeAnnotation = pattern.node.typeAnnotation;
    pattern.replaceWith(source);
  }
  return tags;
}

// packages/compiler/dist/automatic.js
function isAutomaticDirective(directive) {
  const name = directive.value.value;
  return name === "use bingox" || name === "use bingo";
}
function optedIn(block) {
  return block.directives.some(isAutomaticDirective);
}
function automaticMode(program, all) {
  if (all || optedIn(program.node))
    return () => true;
  return (path) => !!path.findParent((p) => p.isFunction() && t3.isBlockStatement(p.node.body) && optedIn(p.node.body));
}
function unwrap(node) {
  while (t3.isTSAsExpression(node) || t3.isTSSatisfiesExpression(node) || t3.isTSNonNullExpression(node) || t3.isTSTypeAssertion(node) || t3.isParenthesizedExpression(node))
    node = node.expression;
  return node;
}
function collection(node) {
  const value2 = unwrap(node);
  return t3.isArrayExpression(value2) || t3.isObjectExpression(value2) ? value2 : void 0;
}
function simplePatternNames(pattern) {
  if (t3.isIdentifier(pattern))
    return [pattern.name];
  if (t3.isObjectPattern(pattern)) {
    const names = [];
    for (const property of pattern.properties) {
      if (!t3.isObjectProperty(property) || property.computed)
        return;
      const nested = simplePatternNames(property.value);
      if (!nested)
        return;
      names.push(...nested);
    }
    return names;
  }
  if (t3.isArrayPattern(pattern)) {
    const names = [];
    for (const element of pattern.elements) {
      if (!element)
        continue;
      const nested = simplePatternNames(element);
      if (!nested)
        return;
      names.push(...nested);
    }
    return names;
  }
  return;
}
function methodWrite(ref, method2) {
  const member = ref.parentPath;
  if (ref.key !== "object" || !member?.isMemberExpression())
    return false;
  const { property, computed } = member.node;
  if (computed ? t3.isNumericLiteral(property) || t3.isStringLiteral(property) && property.value !== method2 : !t3.isIdentifier(property, { name: method2 }))
    return false;
  const use = member.parentPath;
  return use.isAssignmentExpression() && member.key === "left" || use.isUpdateExpression() || use.isUnaryExpression({ operator: "delete" });
}
function reactiveFactory(path, fn) {
  let spec;
  let name;
  if (t3.isIdentifier(fn)) {
    spec = path.scope.getBinding(fn.name)?.path;
    if (!spec?.isImportSpecifier() || !t3.isIdentifier(spec.node.imported))
      return;
    name = spec.node.imported.name;
  } else {
    if (!t3.isMemberExpression(fn) || fn.computed || !t3.isIdentifier(fn.object) || !t3.isIdentifier(fn.property))
      return;
    spec = path.scope.getBinding(fn.object.name)?.path;
    if (!spec?.isImportNamespaceSpecifier())
      return;
    name = fn.property.name;
  }
  if (!spec.parentPath.isImportDeclaration())
    return;
  const source = spec.parentPath.node.source.value;
  if (source === "bingox" || source === "bingox/debug") {
    if (name === "signal" || name === "computed")
      return "handle";
  } else if (source === "@bingox/store" || source === "@bingox/store/debug") {
    if (name === "deepSignal")
      return "handle";
    if (name === "reactive" || name === "mutable" || name === "createStore")
      return "store";
  }
}
function signalHandle(path, fn) {
  return reactiveFactory(path, fn) === "handle";
}
function reactiveOrigin(path, sources) {
  const seen = /* @__PURE__ */ new Set();
  while (path.isVariableDeclarator() && t3.isIdentifier(path.node.id) && path.node.init) {
    const { id, init } = path.node;
    if (sources?.has(id))
      return "local";
    if (!sources && !path.scope.getBinding(id.name)?.constant)
      break;
    if (seen.has(id))
      break;
    seen.add(id);
    const value2 = unwrap(init);
    if (t3.isCallExpression(value2))
      return reactiveFactory(path, unwrap(value2.callee));
    if (!t3.isIdentifier(value2))
      break;
    const target = path.scope.getBinding(value2.name);
    if (!target?.constant)
      break;
    path = target.path;
  }
}
function inferCalculation(path, expression, sources, reactiveProps) {
  if (t3.isIdentifier(unwrap(expression)))
    return false;
  let reactive = false;
  function read(input, params) {
    const node = unwrap(input);
    if (t3.isIdentifier(node)) {
      if (params.has(node.name))
        return true;
      const binding = path.scope.getBinding(node.name);
      if (!binding)
        return node.name === "undefined";
      if (sources.get(binding.identifier) === "handle")
        return false;
      if (sources.has(binding.identifier) || reactiveProps && (binding.path.node.end ?? Infinity) < (path.node.start ?? 0) && isDestructuredProp(binding.path)) {
        reactive = true;
        return true;
      }
      return binding.kind === "const" && binding.constant && binding.path.isVariableDeclarator() && (binding.path.node.end ?? Infinity) < (path.node.start ?? 0) && t3.isLiteral(binding.path.node.init) && !t3.isTemplateLiteral(binding.path.node.init);
    }
    if (t3.isTemplateLiteral(node))
      return node.expressions.every((e) => read(e, params));
    if (t3.isLiteral(node))
      return true;
    if (t3.isUnaryExpression(node))
      return node.operator !== "delete" && read(node.argument, params);
    if (t3.isBinaryExpression(node) || t3.isLogicalExpression(node))
      return read(node.left, params) && read(node.right, params);
    if (t3.isConditionalExpression(node))
      return read(node.test, params) && read(node.consequent, params) && read(node.alternate, params);
    if (t3.isMemberExpression(node) || t3.isOptionalMemberExpression(node)) {
      if (!node.computed && t3.isIdentifier(node.property, { name: "value" }) && t3.isIdentifier(node.object) && !params.has(node.object.name)) {
        const binding = path.scope.getBinding(node.object.name);
        if (binding && sources.get(binding.identifier) === "handle") {
          reactive = true;
          return true;
        }
      }
      return read(node.object, params) && (node.computed ? read(node.property, params) : t3.isIdentifier(node.property));
    }
    return arrayRead(node, params, false);
  }
  let arrayResult = false;
  function arrayRead(node, params, needsArray) {
    if (!t3.isCallExpression(node) || !t3.isMemberExpression(node.callee) || node.callee.computed || !t3.isIdentifier(node.callee.property))
      return false;
    const method2 = node.callee.property.name;
    const returnsArray = /^(map|filter|slice)$/.test(method2);
    if (needsArray && !returnsArray)
      return false;
    const receiver = unwrap(node.callee.object);
    if (t3.isIdentifier(receiver) && !params.has(receiver.name)) {
      const binding = path.scope.getBinding(receiver.name);
      if (!binding)
        return false;
      const source = sources.get(binding.identifier);
      if (source !== "array" && (source === "handle" || !t3.isArrayExpression(source)))
        return false;
      if (binding.referencePaths.some((ref) => methodWrite(ref, method2)))
        return false;
      reactive = true;
    } else if (!arrayRead(receiver, params, true))
      return false;
    if (node === unwrap(expression))
      arrayResult = returnsArray;
    const args = node.arguments;
    if (/^(at|slice|includes|indexOf|lastIndexOf|join)$/.test(method2)) {
      const min = method2 === "slice" || method2 === "join" ? 0 : 1;
      const max = method2 === "at" || method2 === "join" ? 1 : 2;
      return args.length >= min && args.length <= max && args.every((arg) => read(arg, params));
    }
    const reduce = method2 === "reduce" || method2 === "reduceRight";
    if (!reduce && !/^(map|filter|some|every|find|findIndex|findLast|findLastIndex)$/.test(method2))
      return false;
    if (args.length !== (reduce ? 2 : 1))
      return false;
    const [fn, initial] = args;
    if (!t3.isArrowFunctionExpression(fn) || fn.async || t3.isBlockStatement(fn.body))
      return false;
    const shadowed = new Set(params);
    for (const p of fn.params) {
      const names = simplePatternNames(p);
      if (!names)
        return false;
      for (const name of names)
        shadowed.add(name);
    }
    return (!reduce || read(initial, params)) && read(fn.body, shadowed);
  }
  if (!read(expression, /* @__PURE__ */ new Set()) || !reactive)
    return false;
  return arrayResult ? "array" : "value";
}

// packages/compiler/dist/features.js
function named(path, name, module) {
  const spec = path.scope.getBinding(name)?.path;
  if (spec?.isImportSpecifier() && t4.isIdentifier(spec.node.imported) && spec.parentPath.isImportDeclaration() && spec.parentPath.node.source.value === module)
    return spec.node.imported.name;
}
function fieldKey(path, field, file) {
  const fn = path.getFunctionParent();
  const id = (fn.isFunctionDeclaration() || fn.isFunctionExpression()) && fn.node.id ? fn.node.id : fn.parentPath.isVariableDeclarator() ? fn.parentPath.node.id : void 0;
  const component = t4.isIdentifier(id) ? id.name : "default";
  if (!file)
    return component + ":" + field;
  const normalized = file.replaceAll("\\", "/");
  const absolute = /^(?:[a-z]:)?\//i.test(normalized);
  const start = absolute ? normalized.indexOf("/src/") : -1;
  const moduleName = start >= 0 ? normalized.slice(start + 1) : absolute ? normalized.split("/").slice(-3).join("/") : normalized;
  return [moduleName, component, field].join(":");
}
function passwordType(type, scope, seen = /* @__PURE__ */ new Set()) {
  if (seen.has(type))
    return false;
  seen.add(type);
  if (t4.isConditionalExpression(type))
    return passwordType(type.consequent, scope, seen) || passwordType(type.alternate, scope, seen);
  if (t4.isTSAsExpression(type) || t4.isTSSatisfiesExpression(type) || t4.isTSNonNullExpression(type))
    return passwordType(type.expression, scope, seen);
  if (t4.isIdentifier(type)) {
    const binding = scope.getBinding(type.name);
    if (binding?.constant && binding.path.isVariableDeclarator()) {
      const init = binding.path.node.init;
      if (t4.isExpression(init))
        return passwordType(init, binding.path.scope, seen);
    }
  }
  if (t4.isTemplateLiteral(type) && !type.expressions.length)
    return type.quasis[0].value.cooked?.toLowerCase() === "password";
  return t4.isStringLiteral(type) && type.value.toLowerCase() === "password";
}
function passwordBinding(path, name) {
  return path.scope.getBinding(name)?.referencePaths.some((ref) => {
    let target = ref;
    while (target.key === "object" && target.parentPath?.isMemberExpression())
      target = target.parentPath;
    const attr = target.parentPath?.isJSXExpressionContainer() && target.parentPath.parentPath;
    if (!attr || !attr.isJSXAttribute() || !attr.parentPath.isJSXOpeningElement())
      return false;
    const binding = attr.node.name;
    const input = attr.parentPath.node;
    if (!t4.isJSXNamespacedName(binding) || binding.namespace.name !== "bind" || !t4.isJSXIdentifier(input.name, { name: "input" }))
      return false;
    const type = attribute(input, "type");
    return type && passwordType(value(type), attr.scope);
  }) ?? false;
}
function stateMacro(path, kind, helper, server, filename, sensitive) {
  const { id, init } = path.node;
  if (!t4.isIdentifier(id) || !t4.isCallExpression(init) || !t4.isIdentifier(init.callee))
    return;
  const name = init.callee.name;
  const args = init.arguments;
  const first = args[0];
  if (named(path, name, "bingox/memory") === "remember") {
    if (kind !== "let" || !t4.isExpression(first) || args.length > 2)
      throw compilerError(path, "BINGO_STATE_MACRO");
    if (sensitive)
      throw compilerError(path, "BINGO_PASSWORD_STATE");
    const cell = t4.callExpression(helper(collection(first) ? "deepSignal" : "signal"), [first]);
    path.node.init = server ? cell : t4.callExpression(t4.memberExpression(init.callee, t4.identifier("cell")), [
      cell,
      t4.stringLiteral(fieldKey(path, id.name, filename)),
      ...args.slice(1)
    ]);
    return "signal";
  }
  if (named(path, name, "bingox/forms") === "queryParam") {
    if (kind !== "let" || !t4.isExpression(args[1]) || args.length > 3)
      throw compilerError(path, "BINGO_STATE_MACRO");
    if (sensitive)
      throw compilerError(path, "BINGO_PASSWORD_STATE");
    path.node.init = server ? t4.callExpression(helper("signal"), [args[1]]) : t4.callExpression(t4.memberExpression(init.callee, t4.identifier("cell")), args);
    return "signal";
  }
  const aggregate = named(path, name, "bingox/compute");
  if (aggregate && ["sumBy", "countBy", "avgBy", "groupBy"].includes(aggregate)) {
    if (kind !== "const" || !t4.isExpression(first) || args.length !== 2 || !t4.isExpression(args[1]))
      throw compilerError(path, "BINGO_STATE_MACRO");
    path.node.init = t4.callExpression(t4.memberExpression(init.callee, t4.identifier("track")), [
      t4.arrowFunctionExpression([], first),
      args[1]
    ]);
    return "computed";
  }
}
function attribute(node, key) {
  return node.attributes.find((attr) => t4.isJSXAttribute(attr) && t4.isJSXIdentifier(attr.name, { name: key }));
}
function value(attr) {
  const node = attr.value;
  if (t4.isJSXExpressionContainer(node) && t4.isExpression(node.expression))
    return node.expression;
  if (t4.isStringLiteral(node))
    return node;
  return t4.booleanLiteral(true);
}
function actionButton(path) {
  const node = path.node.openingElement;
  if (!t4.isJSXIdentifier(node.name, { name: "button" }))
    return;
  const action = attribute(node, "action");
  if (!action || !t4.isJSXExpressionContainer(action.value))
    return;
  const handle = value(action);
  if (t4.isStringLiteral(handle))
    return;
  const pending = attribute(node, "pending");
  const disabled = attribute(node, "disabled");
  if (!t4.isIdentifier(handle) && !t4.isMemberExpression(handle) || attribute(node, "onClick") || attribute(node, "aria-busy") || node.attributes.some((attr) => t4.isJSXAttribute(attr) && t4.isJSXIdentifier(attr.name) && ["action", "pending", "disabled"].includes(attr.name.name) && attr !== attribute(node, attr.name.name)))
    throw compilerError(path, "BINGO_ACTION");
  node.attributes = node.attributes.filter((a) => a !== action && a !== pending && a !== disabled);
  const busy = () => t4.memberExpression(t4.cloneNode(handle), t4.identifier("pending"));
  const add = (key, expr) => node.attributes.push(t4.jsxAttribute(t4.jsxIdentifier(key), t4.jsxExpressionContainer(expr)));
  const blocked = () => disabled ? t4.logicalExpression("||", t4.cloneNode(value(disabled)), busy()) : busy();
  add("disabled", blocked());
  add("aria-busy", busy());
  const event = path.scope.generateUidIdentifier("event");
  add("onClick", t4.arrowFunctionExpression([event], t4.conditionalExpression(blocked(), t4.callExpression(t4.memberExpression(t4.cloneNode(event), t4.identifier("preventDefault")), []), t4.callExpression(t4.cloneNode(handle), []))));
  if (!attribute(node, "type"))
    node.attributes.push(t4.jsxAttribute(t4.jsxIdentifier("type"), t4.stringLiteral("button")));
  if (pending) {
    const content = t4.jsxFragment(t4.jsxOpeningFragment(), t4.jsxClosingFragment(), path.node.children);
    path.node.children = [
      t4.jsxExpressionContainer(t4.conditionalExpression(busy(), value(pending), content))
    ];
  }
}
function smartControl(path, node, key) {
  const name = key.slice(5);
  const debounce = attribute(node, "debounce");
  if (name === "value" && !debounce)
    return;
  if (["values", "committed", "checked"].includes(name))
    return;
  let codec = t4.nullLiteral();
  if (!["money", "number", "value"].includes(name)) {
    const local = path.scope.getBinding(name)?.path;
    const init = local?.isVariableDeclarator() && local.node.init;
    if (!init || !t4.isCallExpression(init) || !t4.isIdentifier(init.callee) || named(local, init.callee.name, "bingox/forms") !== "defineBinding")
      throw compilerError(path, "BINGO_BINDING");
    codec = t4.identifier(name);
  }
  const tag = node.name;
  const type = attribute(node, "type")?.value;
  const text = !type || t4.isStringLiteral(type) && (name === "value" ? /^(text|search|tel|email|password|url)$/i : name === "number" ? /^(number|text)$/i : /^text$/i).test(type.value);
  if (!(t4.isJSXIdentifier(tag, { name: "input" }) && text || name === "value" && t4.isJSXIdentifier(tag, { name: "textarea" })) || attribute(node, "value") || attribute(node, "checked") || node.attributes.filter((a) => t4.isJSXAttribute(a) && t4.isJSXNamespacedName(a.name) && a.name.namespace.name === "bind").length !== 1)
    throw compilerError(path, "BINGO_FORM_BINDING");
  return { name, codec };
}

// packages/compiler/dist/communication.js
import * as t5 from "@babel/types";
function transformCommunication(program, server) {
  const macros = /* @__PURE__ */ new Map();
  for (const decl of program.node.body) {
    if (!t5.isImportDeclaration(decl) || decl.source.value !== "bingox/components")
      continue;
    for (const spec of decl.specifiers) {
      if (!t5.isImportSpecifier(spec) || !t5.isIdentifier(spec.imported))
        continue;
      const name = spec.imported.name;
      if (name === "emit" || name === "expose")
        macros.set(spec.local, name);
    }
  }
  if (!macros.size)
    return;
  const inputs = /* @__PURE__ */ new Map();
  const exposed = /* @__PURE__ */ new Set();
  program.traverse({
    CallExpression(path) {
      const callee = path.node.callee;
      if (!t5.isIdentifier(callee))
        return;
      const binding = path.scope.getBinding(callee.name);
      const name = binding && macros.get(binding.identifier);
      if (!name)
        return;
      const fn = path.findParent(isComponentFunction);
      if (!fn?.isFunction() || fn.node.params.length > 1 || !path.find((p) => p.parentPath === fn && p.key === "body"))
        throw compilerError(path, "BINGO_COMMUNICATION");
      if (name === "expose") {
        if (!path.parentPath.isExpressionStatement() || path.parentPath.parentPath.node !== fn.node.body || path.node.arguments.length !== 1 || exposed.has(fn.node))
          throw compilerError(path, "BINGO_EXPOSE");
        exposed.add(fn.node);
      } else if (!path.node.arguments.length)
        throw compilerError(path, "BINGO_COMMUNICATION");
      const first = fn.get("params")[0];
      if (first && !first.isIdentifier() && !isDestructuredProp(first) && !(first.isAssignmentPattern() && t5.isIdentifier(first.node.left)))
        throw compilerError(path, "BINGO_COMMUNICATION");
      if (server) {
        path.replaceWith(t5.unaryExpression("void", t5.numericLiteral(0)));
        return;
      }
      let input = inputs.get(fn.node);
      if (!input) {
        const param = fn.node.params[0];
        input = fn.scope.generateUidIdentifier("instanceProps");
        inputs.set(fn.node, input);
        if (!param)
          fn.node.params.push(t5.cloneNode(input));
      }
      path.node.arguments.unshift(t5.cloneNode(input));
    }
  });
  for (const [fn, id] of inputs) {
    const param = fn.params[0];
    const original = t5.isAssignmentPattern(param) ? param.left : param;
    if (t5.isIdentifier(original) && original.name === id.name)
      continue;
    if (!t5.isBlockStatement(fn.body))
      fn.body = t5.blockStatement([t5.returnStatement(fn.body)]);
    if (t5.isObjectPattern(original)) {
      fn.params[0] = t5.cloneNode(id);
      const unpack = t5.variableDeclarator(original, id);
      unpack.end = original.end;
      fn.body.body.unshift(t5.variableDeclaration("const", [unpack]));
    } else if (t5.isIdentifier(original)) {
      fn.body.body.unshift(t5.variableDeclaration("const", [t5.variableDeclarator(id, t5.identifier(original.name))]));
    }
  }
  if (inputs.size || server)
    program.scope.crawl();
}

// packages/compiler/dist/context.js
import * as t7 from "@babel/types";

// packages/compiler/dist/model.js
import * as t6 from "@babel/types";
function collectPropSources(fn, props) {
  const [param] = fn.node.params;
  if (!param || !isComponentFunction(fn))
    return;
  props.add(param);
  const input = t6.isAssignmentPattern(param) ? param.left : param;
  if (!t6.isIdentifier(input))
    return;
  const root = fn.scope.getBinding(input.name);
  if (!root?.constant)
    return;
  const pending = [root];
  while (pending.length) {
    for (const ref of pending.pop().referencePaths) {
      const value2 = outerExpression(ref);
      const alias = value2.parentPath;
      if (value2.key !== "init" || !alias?.isVariableDeclarator() || !alias.parentPath.isVariableDeclaration({ kind: "const" }) || !t6.isIdentifier(alias.node.id) || props.has(alias.node))
        continue;
      const binding = alias.scope.getBinding(alias.node.id.name);
      if (!binding?.constant)
        continue;
      props.add(alias.node);
      pending.push(binding);
    }
  }
}
function computedHandle(receiver, path) {
  const { callee } = receiver;
  let source;
  if (t6.isIdentifier(callee)) {
    source = path.scope.getBinding(callee.name)?.path;
    if (!source?.isImportSpecifier() || !t6.isIdentifier(source.node.imported, { name: "computed" }))
      return false;
  } else {
    if (!t6.isMemberExpression(callee) || callee.computed || !t6.isIdentifier(callee.object) || !t6.isIdentifier(callee.property, { name: "computed" }))
      return false;
    source = path.scope.getBinding(callee.object.name)?.path;
    if (!source?.isImportNamespaceSpecifier())
      return false;
  }
  return source.parentPath.isImportDeclaration() && source.parentPath.node.source.value === "bingox";
}
function aliasesSource(pattern, id, nested) {
  if (t6.isObjectPattern(pattern))
    return pattern.properties.some((item) => aliasesSource(t6.isObjectProperty(item) ? item.value : item, id, nested));
  if (t6.isArrayPattern(pattern))
    return pattern.elements.some((item) => item && aliasesSource(item, id, nested));
  if (t6.isRestElement(pattern))
    return nested && pattern.argument === id;
  return pattern === id;
}
function checkBinding(path, expr, tracked, { readonlySources, propSources }, native) {
  let receiver = unwrap(expr.object);
  let owner = path;
  let direct = true;
  const seen = /* @__PURE__ */ new Set();
  for (; ; ) {
    if (t6.isMemberExpression(receiver) || t6.isOptionalMemberExpression(receiver)) {
      receiver = unwrap(receiver.object);
      direct = false;
      continue;
    }
    if (!t6.isIdentifier(receiver))
      break;
    const binding = owner.scope.getBinding(receiver.name);
    if (!binding || seen.has(binding.identifier))
      return;
    if (direct && owner === path && propSources.has(binding.path.node) && (binding.path.isIdentifier() || binding.path.isVariableDeclarator() || binding.path.isAssignmentPattern() && t6.isIdentifier(binding.path.node.left)))
      throw compilerError(path, native ? "BINGO_PROP_BINDING" : "BINGO_COMPONENT_BINDING");
    if (direct && tracked.get(binding.identifier) === "computed")
      throw compilerError(path, "BINGO_DERIVED_BINDING");
    if (readonlySources.has(binding.identifier))
      throw compilerError(path, "BINGO_CONTEXT_READ");
    if (!binding.constant || binding.kind !== "const" || !binding.path.isVariableDeclarator() || !binding.path.node.init)
      return;
    const pattern = binding.path.node.id;
    if (!t6.isIdentifier(pattern)) {
      if (!aliasesSource(pattern, binding.identifier, !direct))
        return;
      direct = false;
    }
    seen.add(binding.identifier);
    owner = binding.path;
    receiver = unwrap(binding.path.node.init);
  }
  if (readonlySources.has(receiver))
    throw compilerError(path, "BINGO_CONTEXT_READ");
  if (direct && t6.isCallExpression(receiver) && computedHandle(receiver, owner))
    throw compilerError(path, "BINGO_DERIVED_BINDING");
}
function componentModel(path, name, expr, attrs) {
  const event = "onUpdate" + name.charAt(0).toUpperCase() + name.slice(1);
  if (!/^[a-z][a-zA-Z0-9_$]*$/.test(name) || /^(children|ref|key|constructor|prototype)$|^onUpdate[A-Z]/.test(name) || !t6.isMemberExpression(expr) || attrs.some((attr) => {
    if (attr === path.node || !t6.isJSXAttribute(attr))
      return false;
    const key = attr.name;
    return t6.isJSXIdentifier(key) ? key.name === name || key.name === event : key.namespace.name === "bind" && key.name.name === name;
  })) {
    throw compilerError(path, "BINGO_COMPONENT_BINDING");
  }
  const next = path.scope.generateUidIdentifier("next");
  return t6.objectProperty(t6.stringLiteral(event), t6.arrowFunctionExpression([next], t6.assignmentExpression("=", t6.cloneNode(expr), next)));
}

// packages/compiler/dist/context.js
function token(path, id) {
  const seen = /* @__PURE__ */ new Set();
  let binding = path.scope.getBinding(id.name);
  while (binding && (binding.constant || binding.kind === "module") && !seen.has(binding.identifier)) {
    seen.add(binding.identifier);
    const declaration2 = binding.path;
    if (declaration2.isImportSpecifier() || declaration2.isImportDefaultSpecifier())
      return { id, imported: binding.identifier };
    if (!declaration2.isVariableDeclarator() || !t7.isIdentifier(declaration2.node.id))
      return;
    const init = declaration2.node.init && unwrap(declaration2.node.init);
    if (t7.isIdentifier(init)) {
      binding = declaration2.scope.getBinding(init.name);
      continue;
    }
    if (!t7.isCallExpression(init))
      return;
    const callee = init.callee;
    let spec;
    if (t7.isIdentifier(callee)) {
      spec = declaration2.scope.getBinding(callee.name)?.path;
      if (!spec?.isImportSpecifier() || !t7.isIdentifier(spec.node.imported, { name: "createContext" }))
        return;
    } else if (t7.isMemberExpression(callee) && !callee.computed && t7.isIdentifier(callee.object) && t7.isIdentifier(callee.property, { name: "createContext" })) {
      spec = declaration2.scope.getBinding(callee.object.name)?.path;
      if (!spec?.isImportNamespaceSpecifier())
        return;
    } else
      return;
    if (spec.parentPath.isImportDeclaration() && spec.parentPath.node.source.value === "bingox/components")
      return { id };
    return;
  }
}
function method(token2, name, args, fallback) {
  const callee = t7.memberExpression(t7.cloneNode(token2.id), t7.identifier(name));
  if (!token2.imported)
    return t7.callExpression(callee, args);
  return t7.logicalExpression("??", t7.optionalCallExpression(callee, args, true), fallback);
}
function planContexts(program, reactiveProps) {
  const reads = /* @__PURE__ */ new Map();
  const propSources = /* @__PURE__ */ new WeakSet();
  const readonlySources = /* @__PURE__ */ new WeakSet();
  const providers = [];
  const deep = /* @__PURE__ */ new Map();
  program.traverse({
    Function(path) {
      collectPropSources(path, propSources);
    },
    CallExpression(path) {
      const { callee, arguments: args } = path.node;
      if (!t7.isMemberExpression(callee) || callee.computed || !t7.isIdentifier(callee.object) || !t7.isIdentifier(callee.property) || !["use", "provide"].includes(callee.property.name))
        return;
      const fn = path.getFunctionParent();
      if (!fn || !isComponentFunction(fn))
        return;
      const receiver = token(path, callee.object);
      if (!receiver)
        return;
      if (callee.property.name === "use") {
        if (args.length)
          return;
        if (!receiver.imported)
          readonlySources.add(path.node);
        const decl = outerExpression(path).parentPath;
        if (!decl?.isVariableDeclarator() || !t7.isIdentifier(decl.node.id) || !decl.parentPath.isVariableDeclaration() || decl.parentPath.parentPath.node !== fn.node.body)
          return;
        if (decl.parentPath.node.kind !== "const") {
          if (!receiver.imported)
            throw compilerError(path, "BINGO_CONTEXT_READ");
          return;
        }
        if (!receiver.imported)
          readonlySources.add(decl.node.id);
        reads.set(decl.node.id, receiver);
        return;
      }
      if (!t7.isExpression(args[0]))
        return;
      const first = unwrap(args[0]);
      if (t7.isMemberExpression(first) && !first.computed) {
        const object = unwrap(first.object);
        if (!t7.isIdentifier(object))
          return;
        const receiverBinding = path.scope.getBinding(object.name)?.path;
        if (!receiverBinding)
          return;
        if (propSources.has(receiverBinding.node) || t7.isIdentifier(first.property, { name: "value" }) && reactiveOrigin(receiverBinding) === "handle")
          providers.push({ ...receiver, call: path.node });
        return;
      }
      if (!t7.isIdentifier(first))
        return;
      const source = path.scope.getBinding(first.name);
      if (!source)
        return;
      if (reactiveProps && isDestructuredProp(source.path)) {
        providers.push({ ...receiver, call: path.node });
        return;
      }
      if (!source.path.isVariableDeclarator())
        return;
      providers.push({ ...receiver, call: path.node, source: source.identifier });
      const init = source.path.node.init;
      if (!init || !collection(init) || source.path.getFunctionParent() !== fn)
        return;
      if (receiver.imported && source.path.scope.getBinding(receiver.imported.name)?.identifier !== receiver.imported)
        return;
      const list = deep.get(source.identifier) ?? [];
      list.push(receiver);
      deep.set(source.identifier, list);
    }
  });
  return {
    reads,
    deep,
    readonlySources,
    propSources,
    read(receiver, init) {
      return method(receiver, "__bingoxRead", [], t7.objectExpression([t7.objectProperty(t7.identifier("value"), init)]));
    },
    // Do not proxy a literal merely because some other library has a method named provide.
    guard(tokens, wrapped, original) {
      if (tokens.some((item) => !item.imported))
        return wrapped;
      const condition = tokens.map((item) => t7.memberExpression(t7.cloneNode(item.imported), t7.identifier("__bingoxLive"))).reduce((a, b) => t7.logicalExpression("||", a, b));
      return t7.conditionalExpression(condition, wrapped, t7.cloneNode(original, true));
    },
    link(tracked) {
      for (const provider of providers) {
        if (provider.source && !tracked.has(provider.source))
          continue;
        const input = provider.call.arguments[0];
        provider.call.arguments[0] = method(provider, "__bingoxLive", [t7.arrowFunctionExpression([], t7.cloneNode(input))], input);
      }
    }
  };
}

// packages/compiler/dist/inline.js
import * as t8 from "@babel/types";
var unsafeName = /^(ref$|on|children$|__proto__$|constructor$|prototype$|is$)/i;
var excluded = /^(svg|math|foreignObject|script|style|template|form|input|textarea|select|option|iframe|object|video|audio|img|link)$/;
var literal = (node) => t8.isStringLiteral(node) || t8.isNumericLiteral(node);
function inspect(fn) {
  const { body, directives } = fn.body;
  if (fn.async || fn.generator || directives.length || body.length !== 1 || fn.params.length > 1)
    return;
  const param = fn.params[0];
  if (param && !t8.isIdentifier(param))
    return;
  const propName = param?.name;
  const statement = body[0];
  if (!t8.isReturnStatement(statement) || !t8.isJSXElement(statement.argument))
    return;
  const fields2 = /* @__PURE__ */ new Set();
  let budget = 64;
  function safe(node) {
    const { name, attributes } = node.openingElement;
    if (--budget < 0 || !t8.isJSXIdentifier(name) || !/^[a-z][a-z0-9]*$/.test(name.name) || excluded.test(name.name))
      return false;
    for (const attr of attributes) {
      if (--budget < 0 || !t8.isJSXAttribute(attr) || !t8.isJSXIdentifier(attr.name) || unsafeName.test(attr.name.name) || /^(value|selected|checked)$/i.test(attr.name.name) || attr.value && !t8.isStringLiteral(attr.value))
        return false;
    }
    for (const child of node.children) {
      if (t8.isJSXElement(child)) {
        if (!safe(child))
          return false;
      } else if (--budget < 0)
        return false;
      else if (t8.isJSXText(child))
        continue;
      else if (t8.isJSXExpressionContainer(child)) {
        const expr = child.expression;
        if (t8.isJSXEmptyExpression(expr) || literal(expr))
          continue;
        if (!propName || !t8.isMemberExpression(expr) || expr.computed || !t8.isIdentifier(expr.object, { name: propName }) || !t8.isIdentifier(expr.property) || unsafeName.test(expr.property.name))
          return false;
        fields2.add(expr.property.name);
      } else
        return false;
    }
    return true;
  }
  const tree = statement.argument;
  if (safe(tree))
    return { tree, fields: fields2 };
}
function safeRead(value2, path) {
  if (literal(value2))
    return true;
  let base = value2;
  while (t8.isMemberExpression(base) && !base.computed && t8.isIdentifier(base.property))
    base = base.object;
  if (!t8.isIdentifier(base))
    return false;
  const binding = path.scope.getBinding(base.name);
  if (!binding || !["param", "const", "let"].includes(binding.kind))
    return false;
  if (binding.path.isVariableDeclarator() && t8.isFunction(binding.path.node.init))
    return false;
  return binding.path.node.end != null && path.node.start != null && binding.path.node.end < path.node.start;
}
function expand(view, path) {
  if (path.node.children.length)
    return;
  const args = /* @__PURE__ */ new Map();
  for (const attr of path.node.openingElement.attributes) {
    if (!t8.isJSXAttribute(attr) || !t8.isJSXIdentifier(attr.name))
      return;
    const name = attr.name.name;
    const value2 = t8.isJSXExpressionContainer(attr.value) ? attr.value.expression : attr.value;
    if (!view.fields.has(name) || args.has(name) || !t8.isExpression(value2) || !safeRead(value2, path))
      return;
    args.set(name, value2);
  }
  if (args.size !== view.fields.size)
    return;
  const tree = t8.cloneNode(view.tree);
  t8.traverseFast(tree, (node) => {
    if (!t8.isJSXElement(node))
      return;
    node.children = node.children.map((child) => {
      if (!t8.isJSXExpressionContainer(child))
        return child;
      const expr = child.expression;
      const value2 = t8.isMemberExpression(expr) && t8.isIdentifier(expr.property) ? args.get(expr.property.name) : expr;
      if (!value2 || t8.isJSXEmptyExpression(value2))
        return child;
      if (literal(value2) && String(value2.value) && !/[\r\n\t]/.test(String(value2.value)))
        return t8.jsxText(String(value2.value));
      return t8.jsxExpressionContainer(t8.cloneNode(value2));
    });
  });
  path.replaceWith(tree);
  path.skip();
}
function inlineComponents(program) {
  const views = /* @__PURE__ */ new WeakMap();
  program.traverse({
    FunctionDeclaration: {
      exit(path) {
        const id = path.node.id;
        if (!id || !/^[A-Z]/.test(id.name))
          return;
        const view = inspect(path.node);
        if (view)
          views.set(path.node, view);
      }
    },
    JSXElement: {
      exit(path) {
        const tag = path.node.openingElement.name;
        if (!t8.isJSXIdentifier(tag) || !/^[A-Z]/.test(tag.name))
          return;
        const binding = path.scope.getBinding(tag.name);
        if (!binding?.constant)
          return;
        const view = views.get(binding.path.node);
        if (!view)
          return;
        if (path.findParent((p) => p.isJSXElement() && t8.isJSXIdentifier(p.node.openingElement.name) && excluded.test(p.node.openingElement.name.name)))
          return;
        expand(view, path);
      }
    }
  });
}

// packages/compiler/dist/props.js
import * as t9 from "@babel/types";
function staticAttribute(a) {
  return t9.isJSXAttribute(a) && t9.isJSXIdentifier(a.name) && !/^(ref$|on|value$|selected$|checked$|is$|__proto__$)/i.test(a.name.name) && (!a.value || t9.isStringLiteral(a.value));
}
function childExpression(result, patterns) {
  if (!t9.isReturnStatement(result) || !t9.isJSXElement(result.argument))
    return;
  const { openingElement: tag, children } = result.argument;
  if (!t9.isJSXIdentifier(tag.name) || !/^(div|span|section|article|strong|b|ul|ol|li|p)$/.test(tag.name.name) || tag.attributes.length && (!patterns || !tag.attributes.every(staticAttribute)))
    return;
  const slots = children.filter((child) => !t9.isJSXText(child) || child.value.trim());
  if (slots.length === 1 && t9.isJSXExpressionContainer(slots[0]))
    return slots[0].expression;
}
function returned(statement) {
  if (t9.isBlockStatement(statement) && statement.body.length === 1)
    statement = statement.body[0];
  return t9.isReturnStatement(statement) ? statement : void 0;
}
function oneProperty(pattern) {
  const [field] = pattern.properties;
  if (pattern.properties.length === 1 && t9.isObjectProperty(field) && !field.computed && t9.isIdentifier(field.key) && field.key.name !== "__proto__" && t9.isIdentifier(field.value))
    return { key: field.key.name, value: field.value };
}
function selfMap(fn, sites2, patterns) {
  if (sites2 instanceof Set && sites2.has(fn))
    return true;
  if (!t9.isArrowFunctionExpression(fn) && !(patterns && t9.isFunctionExpression(fn) && !fn.generator && !fn.id))
    return false;
  const child = fn.params[0];
  if (fn.async || fn.params.length !== 1 || !t9.isIdentifier(child))
    return false;
  const body = t9.isBlockStatement(fn.body) && patterns ? returned(fn.body)?.argument : fn.body;
  if (sites2 instanceof Set)
    return t9.isCallExpression(body) && sites2.has(body.callee) && body.arguments.length === 1 && t9.isIdentifier(body.arguments[0], { name: child.name });
  const site = sites2.find(([element]) => element === body);
  return t9.isIdentifier(site?.[1], { name: child.name });
}
function recursiveRenderer(host, view, sites2, direct, patterns, projectedKey) {
  const body = t9.isBlockStatement(view.body) ? view.body.body : [t9.returnStatement(view.body)];
  const param = view.params[0];
  const destructured = t9.isObjectPattern(param);
  const decl = body[0];
  const target = projectedKey !== void 0 || destructured || sites2 instanceof Set ? param : t9.isVariableDeclaration(decl) && decl.declarations.length === 1 && decl.declarations[0].id;
  if (!target)
    return;
  const local = t9.isObjectPattern(target) ? oneProperty(target)?.value : target;
  if (!local || !t9.isIdentifier(local))
    return;
  const nameOfInput = local.name;
  const snapshot = !destructured && projectedKey === void 0 && Array.isArray(sites2);
  let offset = snapshot ? 1 : 0;
  const selection = body[offset];
  let list;
  if (patterns && Array.isArray(sites2) && t9.isVariableDeclaration(selection, { kind: "const" })) {
    const [field] = selection.declarations;
    if (selection.declarations.length !== 1)
      return;
    if (t9.isObjectPattern(field.id)) {
      const entry = oneProperty(field.id);
      if (!entry || !t9.isIdentifier(field.init, { name: nameOfInput }) && !rootRead(field.init))
        return;
      list = entry.value.name;
    } else {
      if (!t9.isIdentifier(field.id) || !rootRead(field.init))
        return;
      list = field.id.name;
    }
    offset++;
  }
  const statements = body.slice(offset);
  const first = statements[0];
  let condition;
  let yes;
  let no;
  if (patterns && statements.length === 1 && t9.isReturnStatement(first) && t9.isConditionalExpression(first.argument)) {
    condition = first.argument.test;
    yes = t9.returnStatement(first.argument.consequent);
    no = t9.returnStatement(first.argument.alternate);
  } else if (t9.isIfStatement(first)) {
    if (first.alternate ? !patterns || statements.length !== 1 : statements.length !== 2)
      return;
    condition = first.test;
    yes = returned(first.consequent);
    no = returned(first.alternate ?? statements[1]);
  } else
    return;
  if (!yes || !no || !t9.isJSXElement(yes.argument) || !t9.isJSXElement(no.argument))
    return;
  let test = t9.isUnaryExpression(condition, { operator: "!" }) ? condition.argument : condition;
  if (patterns && t9.isBinaryExpression(test) && /^(===|!==|>|>=|<|<=)$/.test(test.operator) && (t9.isStringLiteral(test.right) || t9.isNumericLiteral(test.right) || t9.isBooleanLiteral(test.right) || t9.isNullLiteral(test.right)) && t9.isExpression(test.left))
    test = test.left;
  const branchFirst = patterns && t9.isCallExpression(childExpression(yes, patterns));
  const branch = branchFirst ? yes : no;
  const leafHost = branchFirst ? no : yes;
  const leaf = childExpression(leafHost, patterns);
  const map = childExpression(branch, patterns);
  function memberOf(expr) {
    let receiver = expr.object;
    if (projectedKey !== void 0) {
      if (!t9.isMemberExpression(receiver) || receiver.computed || !t9.isIdentifier(receiver.property, { name: projectedKey }))
        return false;
      receiver = receiver.object;
    }
    return t9.isIdentifier(receiver, { name: nameOfInput });
  }
  function rootRead(path) {
    while (t9.isMemberExpression(path) && !path.computed && t9.isIdentifier(path.property)) {
      if (memberOf(path))
        return path;
      if (!patterns)
        break;
      path = path.object;
    }
  }
  if (!t9.isMemberExpression(leaf))
    return;
  const leafRoot = rootRead(leaf);
  if (!leafRoot)
    return;
  const tested = patterns && t9.isOptionalMemberExpression(test) && !test.computed && t9.isIdentifier(test.property, { name: "length" }) ? test.object : test;
  if (!t9.isCallExpression(map) || map.arguments.length !== 1 || !t9.isMemberExpression(map.callee) || map.callee.computed || !t9.isIdentifier(map.callee.property, { name: "map" }))
    return;
  if (!selfMap(map.arguments[0], sites2, patterns))
    return;
  if (list) {
    const base = t9.isMemberExpression(tested) && !tested.computed && t9.isIdentifier(tested.property, { name: "length" }) ? tested.object : tested;
    if (projectedKey !== void 0 || !t9.isIdentifier(base, { name: list }) || !t9.isIdentifier(map.callee.object, { name: list }))
      return;
  } else {
    const guardRoot = rootRead(tested);
    const listRoot = rootRead(map.callee.object);
    if (!guardRoot || !listRoot)
      return;
    if (projectedKey !== void 0) {
      for (const member of [guardRoot, leafRoot, listRoot])
        member.object = t9.identifier(nameOfInput);
    }
  }
  if (patterns) {
    direct.add(branchFirst ? yes.argument : no.argument);
    if (Array.isArray(sites2))
      direct.add(branchFirst ? no.argument : yes.argument);
  }
  const guard = t9.ifStatement(condition, yes);
  const normalized = [guard, no];
  if (t9.isBlockStatement(view.body))
    view.body.body.splice(offset, statements.length, ...normalized);
  else {
    view.body = t9.blockStatement(normalized);
    if (t9.isArrowFunctionExpression(view))
      view.expression = false;
  }
  return () => {
    if (!t9.isCallExpression(branch.argument))
      return;
    if (Array.isArray(sites2))
      view.params = [t9.identifier(local.name)];
    if (snapshot)
      body.shift();
    const define = (hint, expression, input2) => {
      const id = host.scope.generateUidIdentifier(hint);
      host.insertAfter(t9.functionDeclaration(t9.cloneNode(id), [t9.identifier(input2)], t9.blockStatement([t9.returnStatement(expression)])));
      return id;
    };
    const share = (call, expression, hint, input2) => {
      const args = call.arguments;
      const reader = args[2];
      if (!patterns || args.length !== 3 || !t9.isStringLiteral(args[0]) && !t9.isCallExpression(args[0]) || !t9.isNullLiteral(args[1]) || !t9.isArrowFunctionExpression(reader) || reader.body !== expression)
        return false;
      args[1] = t9.identifier(input2);
      args[2] = t9.nullLiteral();
      args.push(define(hint, expression, input2));
      return true;
    };
    if (t9.isCallExpression(leafHost.argument))
      share(leafHost.argument, leaf, "readLeaf", nameOfInput);
    const input = list ?? nameOfInput;
    if (!share(branch.argument, map, "renderBranch", input)) {
      const render = define("renderBranch", branch.argument, input);
      branch.argument = t9.callExpression(render, [t9.identifier(input)]);
    }
  };
}
function usesArguments(body) {
  let escaped = false;
  t9.traverseFast(body, (node) => {
    if (t9.isIdentifier(node, { name: "arguments" }))
      escaped = true;
  });
  return escaped;
}
function projectProps(program, patterns, reactiveProps) {
  const calls = /* @__PURE__ */ new WeakMap();
  const direct = /* @__PURE__ */ new WeakSet();
  const renderers = [];
  const specialized = /* @__PURE__ */ new WeakSet();
  function project(path, host, fn, id) {
    const { params, body, async, generator } = fn;
    if (async || generator || !/^[A-Z]/.test(id.name) || params.length > 1)
      return;
    if (!host.parentPath?.isProgram() && !host.parentPath?.isBlockStatement())
      return;
    const view = host.parentPath.scope.getBinding(id.name);
    if (!view?.constant || view.path.node !== path.node || !view.referenced)
      return;
    if (params.length === 0) {
      if (!t9.isFunctionDeclaration(fn) || usesArguments(body))
        return;
      for (const ref of view.referencePaths) {
        const tag = ref.parentPath;
        if (tag?.isJSXOpeningElement() && ref.key === "name" && tag.node.selfClosing && !tag.node.attributes.length && tag.parentPath.isJSXElement())
          calls.set(tag.parentPath.node, t9.unaryExpression("void", t9.numericLiteral(0)));
      }
      return;
    }
    const param = params[0];
    const scope = path.isVariableDeclarator() ? path.get("init").scope : path.scope;
    const decl = t9.isBlockStatement(body) ? body.body[0] : void 0;
    let prop;
    let snapshot;
    let projectedKey;
    if (t9.isObjectPattern(param)) {
      const field = patterns && oneProperty(param);
      if (!field)
        return;
      prop = field.key;
    } else if (patterns && t9.isIdentifier(param) && !t9.isVariableDeclaration(decl)) {
      const argument = scope.getBinding(param.name);
      if (!argument?.constant || argument.referencePaths.length !== 3)
        return;
      if (view.referencePaths.some((ref) => ref.isIdentifier())) {
        const refs = new Set(view.referencePaths.map((ref) => ref.node));
        const render2 = recursiveRenderer(host, fn, refs, direct, patterns);
        if (render2) {
          renderers.push(render2);
          return;
        }
      }
      const field = argument.referencePaths[0].parentPath;
      if (!field?.isMemberExpression() || field.node.computed || !t9.isIdentifier(field.node.property))
        return;
      projectedKey = prop = field.node.property.name;
    } else {
      if (!t9.isIdentifier(param) || !t9.isVariableDeclaration(decl, { kind: "const" }))
        return;
      const argument = scope.getBinding(param.name);
      if (!argument?.constant || argument.referencePaths.length !== 1)
        return;
      snapshot = decl.declarations[0];
      const { init, id: local } = snapshot;
      if (t9.isObjectPattern(local)) {
        if (!patterns || !t9.isIdentifier(init, { name: param.name }))
          return;
        const field = oneProperty(local);
        if (!field)
          return;
        prop = field.key;
      } else {
        if (!t9.isMemberExpression(init) || init.computed || !t9.isIdentifier(init.object, { name: param.name }) || !t9.isIdentifier(init.property))
          return;
        prop = init.property.name;
      }
    }
    const sites2 = [];
    for (const ref of view.referencePaths) {
      const tag = ref.parentPath;
      if (!tag?.isJSXOpeningElement() || ref.key !== "name" || !tag.node.selfClosing || !tag.parentPath.isJSXElement() || tag.node.attributes.length !== 1)
        return;
      const attr = tag.node.attributes[0];
      if (!t9.isJSXAttribute(attr) || !t9.isJSXIdentifier(attr.name, { name: prop }))
        return;
      const value2 = t9.isJSXExpressionContainer(attr.value) ? attr.value.expression : attr.value;
      if (!t9.isIdentifier(value2) && !t9.isStringLiteral(value2) && !t9.isNumericLiteral(value2) && !t9.isBooleanLiteral(value2) && !t9.isNullLiteral(value2))
        return;
      if (t9.isIdentifier(value2)) {
        const binding = ref.scope.getBinding(value2.name);
        if (reactiveProps && binding && isDestructuredProp(binding.path))
          return;
        if (!binding?.constant || binding.kind !== "param" && binding.kind !== "const")
          return;
      }
      sites2.push([tag.parentPath.node, value2]);
    }
    if (usesArguments(body))
      return;
    const render = recursiveRenderer(host, fn, sites2, direct, patterns, projectedKey);
    if (!render && (!snapshot || t9.isArrowFunctionExpression(fn) || !t9.isMemberExpression(snapshot.init)))
      return;
    if (snapshot && t9.isIdentifier(param))
      snapshot.init = t9.identifier(param.name);
    for (const [call, value2] of sites2)
      calls.set(call, value2);
    if (render) {
      specialized.add(fn);
      renderers.push(render);
    }
  }
  program.traverse({
    FunctionDeclaration(path) {
      if (path.node.id)
        project(path, path, path.node, path.node.id);
    },
    VariableDeclarator(path) {
      const { id, init } = path.node;
      if (!patterns || !t9.isIdentifier(id) || !t9.isArrowFunctionExpression(init) || !t9.isObjectPattern(init.params[0]) && !t9.isIdentifier(init.params[0]) || !path.parentPath.isVariableDeclaration({ kind: "const" }) || path.parentPath.node.declarations.length !== 1)
        return;
      project(path, path.parentPath, init, id);
    }
  });
  return {
    calls,
    direct,
    specialized,
    finish() {
      for (const render of renderers)
        render();
    }
  };
}

// packages/compiler/dist/hot.js
import { template } from "@babel/core";
import * as t10 from "@babel/types";
function declaration(node) {
  return t10.isImportDeclaration(node) || t10.isFunctionDeclaration(node) || t10.isTSTypeAliasDeclaration(node) || t10.isTSInterfaceDeclaration(node) || t10.isVariableDeclaration(node, { kind: "const" }) && node.declarations.every((d) => t10.isIdentifier(d.id) && (t10.isArrowFunctionExpression(d.init) || t10.isFunctionExpression(d.init)));
}
var boundary = template.statements(`
  const %%slots%% = []
  function %%restore%%(key, state) {
    const initial = state.value
    const saved = import.meta.hot?.data.bingo?.find(entry => entry.key === key)
    const compatible = saved && initial === saved.initial && typeof saved.value === typeof initial
    if (compatible) state.value = saved.value
    const slot = { key, initial, state, focus: compatible && saved.focus }
    %%slots%%.push(slot)
    // A conditional branch may be replaced many times between module edits.
    // Snapshot only fields that still have a live owner.
    %%cleanup%%(() => {
      const index = %%slots%%.indexOf(slot)
      if (index !== -1) %%slots%%.splice(index, 1)
    })
    return state
  }
  function %%control%%(key, node) {
    const slot = %%slots%%.find(entry => entry.key === key)
    if (slot) {
      slot.node = slot.node === undefined ? node : null
      %%cleanup%%(() => {
        if (slot.node === node) slot.node = undefined
      })
    }
    return node
  }
  const %%dispose%% = %%mount%%
  if (import.meta.hot) {
    delete import.meta.hot.data.bingo
    import.meta.hot.accept()
    for (const { node, focus } of %%slots%%) {
      if (!node || !focus || node.tagName !== focus.tag || node.type !== focus.type ||
          node.id !== focus.id || node.name !== focus.name || !node.isConnected) continue
      const doc = node.ownerDocument
      if (doc.activeElement !== doc.body && doc.activeElement !== node) continue
      node.focus({ preventScroll: true })
      if (focus.start != null && node.selectionStart != null && doc.activeElement === node)
        node.setSelectionRange(focus.start, focus.end, focus.direction)
    }
    import.meta.hot.dispose(data => {
      // Persist only primitive data. Never retain previous cells or DOM nodes.
      data.bingo = %%slots%%.map(({ key, initial, state, node }) => {
        const compatible = typeof state.value === typeof initial
        const saved = { key, initial, value: compatible ? state.value : initial }
        if (compatible && node && node.ownerDocument.activeElement === node)
          saved.focus = {
            tag: node.tagName, type: node.type, id: node.id, name: node.name,
            start: node.selectionStart, end: node.selectionEnd, direction: node.selectionDirection
          }
        return saved
      })
      %%slots%%.length = 0
      %%dispose%%()
    })
  }
`, { syntacticPlaceholders: true, sourceType: "module" });
var localKeys = template.statements(`
  let %%current%% = { restore: %%restore%%, control: %%control%% }
  function %%keyed%%(key, render, parent = %%current%%) {
    const prior = %%current%%
    %%current%% = key === null ? {restore: (_, state) => state, control: (_,node) => node} : {
      restore: (field, signal) => parent.restore(key + field, signal),
      control: (field, node) => parent.control(key + field, node)
    }
    try { return render() }
    finally { %%current%% = prior }
  }
`, { syntacticPlaceholders: true });
function instanceKey(props) {
  if (t10.isUnaryExpression(props, { operator: "void" }))
    return null;
  if (!t10.isObjectExpression(props))
    return;
  let key = null;
  for (const property of props.properties) {
    if (t10.isSpreadElement(property) || property.computed)
      return;
    if (!t10.isStringLiteral(property.key, { value: "key" }))
      continue;
    if (key !== null || !t10.isObjectProperty(property))
      return;
    const value2 = property.value;
    if (!t10.isStringLiteral(value2) && !(t10.isNumericLiteral(value2) && Number.isFinite(value2.value)))
      return;
    key = JSON.stringify(value2.value);
  }
  return key;
}
var forRows = template.statement(`
  function %%rows%%(props) {
    const { Number, JSON } = globalThis
    let keys
    return {
      get each() { return props.each },
      get by() {
        const select = props.by
        keys = []
        return item => {
          const id = select(item)
          keys.push(typeof id === 'string' || Number.isFinite(id) ? JSON.stringify(id) : null)
          return id
        }
      },
      get children() {
        const render = props.children
        return (item, index) => render(keys[index()] ?? null, item, index)
      }
    }
  }`, { syntacticPlaceholders: true });
var mapRows = template.statement(`
  function %%rows%%(items, path, render) {
    const { Object, Number, JSON, Array, Set, Reflect } = globalThis
    const map = items.map
    const identify = item => {
      try {
        let id = item
        for (const key of path) id = Object.getOwnPropertyDescriptor(id, key)?.value
        if (typeof id === 'string' || Number.isFinite(id)) return id
      } catch {}
    }
    let keys
    if (map === Array.prototype.map && Array.isArray(items)) {
      try {
        const unique = new Set()
        for (let i = 0; i < items.length; i++) {
          const id = identify(Object.getOwnPropertyDescriptor(items, i)?.value)
          if (id === undefined || unique.has(id)) break
          unique.add(id)
        }
        if (unique.size === items.length) keys = unique
      } catch {}
    }
    // A reactive array may expose a proxy for the stored object.
    const take = item => {
      const key = keys && identify(item)
      return keys?.delete(key) ? JSON.stringify(key) : null
    }
    const callback = render.length === 2
      ? item => render(take(item), item)
      : (item, index) => render(take(item), item, index)
    return Reflect.apply(map, items, [callback])
  }`, { syntacticPlaceholders: true });
function resultOf(view) {
  if (!t10.isBlockStatement(view.body))
    return view.body;
  const block = view.body.body;
  const last = block.at(-1);
  if (t10.isReturnStatement(last) && block.slice(0, -1).every((s) => t10.isVariableDeclaration(s) || t10.isFunctionDeclaration(s) || t10.isExpressionStatement(s) || t10.isTSTypeAliasDeclaration(s) || t10.isTSInterfaceDeclaration(s)))
    return last.argument;
}
function returned2(node) {
  if (t10.isObjectMethod(node) || t10.isBlockStatement(node)) {
    const block = t10.isObjectMethod(node) ? node.body.body : node.body;
    if (block.length === 1 && t10.isReturnStatement(block[0]))
      return block[0].argument;
    return;
  }
  return node;
}
function isRowRenderer(fn) {
  return t10.isArrowFunctionExpression(fn) && !fn.async && fn.params.length >= 1 && fn.params.length <= 2 && fn.params.every((p) => t10.isIdentifier(p));
}
function mapPath(props, render) {
  if (!t10.isObjectExpression(props))
    return;
  const fields2 = props.properties.filter((p) => !t10.isSpreadElement(p) && t10.isStringLiteral(p.key, { value: "key" }));
  const field = fields2[0];
  if (fields2.length !== 1 || t10.isSpreadElement(field))
    return;
  const param = render.params[0];
  if (!t10.isIdentifier(param))
    return;
  let value2 = t10.isObjectProperty(field) ? field.value : returned2(field);
  const names = [];
  while (t10.isMemberExpression(value2) && !value2.computed && t10.isIdentifier(value2.property)) {
    names.unshift(value2.property.name);
    value2 = value2.object;
  }
  if (t10.isIdentifier(value2, { name: param.name }))
    return names;
}
function rowSite(node, path, helpers) {
  if (!t10.isIdentifier(node.callee))
    return;
  const [first, second] = node.arguments;
  let props;
  if (node.callee.name === helpers.get("listBlock")?.name && node.arguments.length === 1)
    props = first;
  if (node.callee.name === helpers.get("component")?.name && t10.isIdentifier(first)) {
    const binding = path.scope.getBinding(first.name)?.path;
    if (binding?.isImportSpecifier() && t10.isIdentifier(binding.node.imported, { name: "For" }) && binding.parentPath.isImportDeclaration() && binding.parentPath.node.source.value === "bingox")
      props = second;
  }
  if (!t10.isObjectExpression(props) || props.properties.length !== 3)
    return;
  const fields2 = props.properties.filter((p) => !t10.isSpreadElement(p) && t10.isStringLiteral(p.key) && ["by", "each", "children"].includes(p.key.value));
  if (fields2.length !== 3)
    return;
  const slot = fields2.find((p) => !t10.isSpreadElement(p) && t10.isStringLiteral(p.key, { value: "children" }));
  const fn = returned2(slot);
  if (isRowRenderer(fn))
    return fn;
}
function sites(root, helpers, path) {
  const groups = /* @__PURE__ */ new Map();
  const lists = [];
  function collect(node, branch = false, row) {
    if (t10.isArrowFunctionExpression(node) && !node.loc)
      return collect(node.body, branch, row);
    if (t10.isConditionalExpression(node)) {
      collect(node.consequent, true, row);
      collect(node.alternate, true, row);
      return;
    }
    if (t10.isLogicalExpression(node, { operator: "&&" }))
      return collect(node.right, true, row);
    if (!t10.isCallExpression(node))
      return;
    const [view, props, children] = node.arguments;
    const add = (name2, call, site) => {
      let group = groups.get(name2);
      if (!group)
        groups.set(name2, group = /* @__PURE__ */ new Map());
      group.set(call, site);
    };
    if (!row && !path.scope.getProgramParent().hasOwnBinding("globalThis")) {
      const render = rowSite(node, path, helpers);
      if (render) {
        const slot = { call: node, render, key: path.scope.generateUidIdentifier("bg_row") };
        lists.push(slot);
        collect(returned2(render.body), false, slot);
        return;
      }
      const callee = node.callee;
      if (t10.isMemberExpression(callee) && !callee.computed && t10.isExpression(callee.object) && t10.isIdentifier(callee.property, { name: "map" }) && node.arguments.length === 1 && isRowRenderer(view)) {
        const call = returned2(view.body);
        if (t10.isCallExpression(call) && t10.isIdentifier(call.callee, { name: helpers.get("component")?.name }) && t10.isIdentifier(call.arguments[0])) {
          const keys = mapPath(call.arguments[1], view);
          if (!keys)
            return;
          const slot = {
            call: node,
            render: view,
            key: path.scope.generateUidIdentifier("bg_row"),
            path: keys
          };
          lists.push(slot);
          add(call.arguments[0].name, call, { key: null, branch: false, row: slot });
        }
        return;
      }
    }
    if (!t10.isIdentifier(node.callee))
      return;
    const name = node.callee.name;
    if (name === helpers.get("component")?.name && t10.isIdentifier(view)) {
      const key = instanceKey(props);
      if (key === void 0 || branch && key === null)
        return;
      add(view.name, node, { key, branch, row });
      return;
    }
    const list = name === helpers.get("element")?.name || name === helpers.get("formElement")?.name ? children : name === helpers.get("fragment")?.name ? view : void 0;
    if (t10.isArrayExpression(list))
      for (const item of list.elements)
        collect(item, branch, row);
    else if (t10.isArrowFunctionExpression(list))
      collect(list, branch, row);
  }
  collect(root);
  return { groups, lists };
}
function compatible(group) {
  const sites2 = [...group.values()];
  if (sites2.some((s) => s.branch !== sites2[0].branch || s.row !== sites2[0].row))
    return false;
  const keys = new Set(sites2.map((s) => s.key));
  return keys.size === group.size && !(keys.has(null) && group.size > 1);
}
function references(binding, helpers) {
  const target = functionPath(binding.path);
  const refs = binding.referencePaths.filter((ref) => !ref.parentPath?.isJSXClosingElement() && !(ref.parentPath?.isCallExpression() && t10.isIdentifier(ref.parentPath.node.callee, { name: helpers.get("component")?.name }) && ref.parentPath.node.arguments[0] === ref.node));
  const self = refs.filter((ref) => ref.findParent((p) => p.node === target.node));
  const external = refs.filter((ref) => !self.includes(ref));
  return { self, external, target };
}
function safeRecursion(binding, helpers) {
  const { self, target } = references(binding, helpers);
  if (!self.length || !target.isFunction())
    return false;
  const root = resultOf(target.node);
  if (!root)
    return false;
  const group = sites(root, helpers, target).groups.get(binding.identifier.name);
  return group && group.size === self.length && compatible(group) && [...group.values()].every((s) => s.row || s.key !== null);
}
function functionPath(binding) {
  return binding.isVariableDeclarator() ? binding.get("init") : binding;
}
function findEntry(program, runtime) {
  const { body } = program.node;
  const last = body.at(-1);
  if (!t10.isExpressionStatement(last) || !t10.isCallExpression(last.expression))
    return;
  const call = last.expression;
  if (!t10.isIdentifier(call.callee) || call.arguments.length !== 2 || !body.slice(0, -1).every(declaration))
    return;
  const imported = program.scope.getBinding(call.callee.name)?.path;
  if (!imported?.isImportSpecifier() || !t10.isIdentifier(imported.node.imported, { name: "mount" }) || !imported.parentPath.isImportDeclaration() || imported.parentPath.node.source.value !== runtime)
    return;
  const [id, host] = call.arguments;
  if (!t10.isIdentifier(id) || !t10.isStringLiteral(host) || !/^[A-Z]/.test(id.name))
    return;
  const binding = program.scope.getBinding(id.name);
  if (!binding || !binding.constant && binding.kind !== "module" || binding.constantViolations.length || binding.referencePaths.length !== 1 || binding.referencePaths[0].node !== id)
    return;
  return { binding, call, name: id.name, host: host.value };
}
function importKeys(program) {
  const keys = /* @__PURE__ */ new Map();
  const used = /* @__PURE__ */ new Map();
  for (const statement of program.body) {
    if (!t10.isImportDeclaration(statement) || statement.importKind === "type")
      continue;
    const source = statement.source.value;
    if (!/^\.\.?\//.test(source) || /[?#]/.test(source))
      continue;
    for (const spec of statement.specifiers) {
      if (t10.isImportNamespaceSpecifier(spec) || t10.isImportSpecifier(spec) && spec.importKind === "type")
        continue;
      const name = t10.isImportDefaultSpecifier(spec) ? "default" : t10.isIdentifier(spec.imported) ? spec.imported.name : spec.imported.value;
      const key = JSON.stringify([source, name]);
      const first = used.get(key);
      if (first)
        keys.delete(first);
      else {
        used.set(key, spec);
        keys.set(spec, key);
      }
    }
  }
  return keys;
}
var claim = template.statement("const %%context%% = %%bridge%%.claim(%%view%%, import.meta.url)", { syntacticPlaceholders: true, sourceType: "module" });
function hotEntry(program, runtime, signals, helpers, shared) {
  const { body } = program.node;
  const entry = findEntry(program, runtime);
  if (!entry && !shared)
    return;
  const imports = shared ? importKeys(program.node) : /* @__PURE__ */ new Map();
  const uid = (name) => program.scope.generateUidIdentifier(name);
  const restore = uid("bg_restore");
  const control = uid("bg_control");
  const cleanup = uid("bg_cleanup");
  const fields2 = /* @__PURE__ */ new Map();
  const seen = /* @__PURE__ */ new Set();
  const bridge = uid("bg_hot");
  let linked = false;
  const current = uid("bg_current");
  const keyed = uid("bg_keyed");
  let localInstances = false;
  let listHelper;
  let mapHelper;
  function enter(context, key, view, expr) {
    linked = true;
    const parent = context ? t10.cloneNode(context) : t10.objectExpression([
      t10.objectProperty(t10.identifier("restore"), t10.cloneNode(restore)),
      t10.objectProperty(t10.identifier("control"), t10.cloneNode(control))
    ]);
    return t10.callExpression(t10.memberExpression(t10.cloneNode(bridge), t10.identifier("enter")), [
      parent,
      key,
      t10.cloneNode(view),
      t10.arrowFunctionExpression([], expr)
    ]);
  }
  function instrument(path, names, scoped = false) {
    if (!(path.isFunctionDeclaration() || path.isArrowFunctionExpression() || path.isFunctionExpression()))
      return;
    const view = path.node;
    if (view.async || view.generator || seen.has(view))
      return;
    if (t10.isFunctionExpression(view) && view.id && path.scope.getOwnBinding(view.id.name)?.referenced)
      return;
    const context = entry && !scoped ? void 0 : uid("bg_context");
    const local = names.at(-1);
    if (!entry && path.scope.getOwnBinding(local) && !(t10.isFunctionExpression(view) && view.id?.name === local))
      return;
    seen.add(view);
    const handler = (key) => context ? t10.memberExpression(t10.cloneNode(context), t10.identifier(key)) : t10.cloneNode(key === "restore" ? restore : control);
    const block = t10.isBlockStatement(view.body) ? view.body.body : [];
    const last = block.at(-1);
    for (const statement of block) {
      if (!t10.isVariableDeclaration(statement, { kind: "let" }))
        continue;
      for (const local2 of statement.declarations) {
        if (!t10.isIdentifier(local2.id) || signals.get(local2.id) !== "signal" || !t10.isCallExpression(local2.init))
          continue;
        const literal2 = local2.init.arguments[0];
        if (!t10.isNumericLiteral(literal2) && !t10.isBooleanLiteral(literal2) && !t10.isStringLiteral(literal2))
          continue;
        const key = JSON.stringify([...names, local2.id.name]);
        fields2.set(local2.id, { key, bind: handler("control") });
        local2.init = t10.callExpression(handler("restore"), [t10.stringLiteral(key), local2.init]);
      }
    }
    const output = resultOf(view);
    const { groups, lists } = output ? sites(output, helpers, path) : { groups: /* @__PURE__ */ new Map(), lists: [] };
    for (const [name, group] of groups) {
      if (!/^[A-Z]/.test(name) || !compatible(group))
        continue;
      const child = path.scope.getBinding(name);
      if (!child || child.constantViolations.length || !child.constant && child.kind !== "module")
        continue;
      const { self, external, target } = references(child, helpers);
      const recursive = !!self.length;
      if (recursive && !safeRecursion(child, helpers))
        continue;
      const refs = target.node === view ? self : external;
      if (refs.length !== group.size || !refs.every((ref) => ref.parentPath?.isJSXOpeningElement()))
        continue;
      const imported = imports.get(child.path.node);
      if (!imported) {
        if (!target.isFunction())
          continue;
        const first = [...group.values()][0];
        instrument(target, entry ? [...names, name] : [name], scoped || recursive || !!first.row || first.key !== null);
        if (!seen.has(target.node))
          continue;
      }
      for (const [expr, site] of group) {
        if (entry && !imported && site.key === null && !site.row && !recursive)
          continue;
        const identity = [...names, imported ?? name];
        if (site.key !== null)
          identity.push(site.key);
        let key = t10.stringLiteral(JSON.stringify(identity));
        if (site.row) {
          const id = site.row.key;
          key = t10.conditionalExpression(t10.binaryExpression("===", t10.cloneNode(id), t10.nullLiteral()), t10.nullLiteral(), t10.binaryExpression("+", key, t10.cloneNode(id)));
          site.row.used = true;
        }
        const original = t10.cloneNode(expr);
        if (imported || !entry)
          Object.assign(expr, enter(context, key, t10.identifier(name), original));
        else {
          localInstances = true;
          Object.assign(expr, t10.callExpression(t10.cloneNode(keyed), [
            key,
            t10.arrowFunctionExpression([], original),
            ...context ? [t10.cloneNode(context)] : []
          ]));
        }
      }
    }
    for (const row of lists) {
      if (!row.used)
        continue;
      const { call, render, key } = row;
      render.params.unshift(key);
      if (row.path && t10.isMemberExpression(call.callee) && t10.isExpression(call.callee.object)) {
        mapHelper ??= uid("bg_mapRows");
        Object.assign(call, t10.callExpression(t10.cloneNode(mapHelper), [
          call.callee.object,
          t10.arrayExpression(row.path.map((name) => t10.stringLiteral(name))),
          render
        ]));
      } else {
        listHelper ??= uid("bg_forRows");
        const index = call.arguments.length - 1;
        call.arguments[index] = t10.callExpression(t10.cloneNode(listHelper), [
          call.arguments[index]
        ]);
      }
    }
    function controlNode(expr) {
      if (t10.isArrowFunctionExpression(expr) && !expr.loc) {
        const child = controlNode(expr.body);
        if (child)
          expr.body = child;
        return;
      }
      if (t10.isConditionalExpression(expr)) {
        expr.consequent = controlNode(expr.consequent) ?? expr.consequent;
        expr.alternate = controlNode(expr.alternate) ?? expr.alternate;
        return;
      }
      if (t10.isLogicalExpression(expr, { operator: "&&" })) {
        expr.right = controlNode(expr.right) ?? expr.right;
        return;
      }
      if (!t10.isCallExpression(expr) || !t10.isIdentifier(expr.callee))
        return;
      const helper = expr.callee.name;
      const [first, props, children] = expr.arguments;
      const element = helper === helpers.get("element")?.name || helper === helpers.get("formElement")?.name;
      const list = element ? children : helper === helpers.get("fragment")?.name ? first : void 0;
      if (t10.isArrowFunctionExpression(list))
        controlNode(list);
      if (!t10.isArrayExpression(list))
        return;
      for (const [i, child] of list.elements.entries()) {
        const bound = controlNode(child);
        if (bound)
          list.elements[i] = bound;
      }
      if (!element || !t10.isStringLiteral(first) || !/^(input|textarea|select)$/.test(first.value) || !t10.isObjectExpression(props))
        return;
      const bindings = props.properties.filter((p) => t10.isObjectProperty(p) && t10.isStringLiteral(p.key) && /^bind:(value|committed|checked)$/.test(p.key.value));
      const field = bindings[0];
      if (bindings.length !== 1 || !t10.isObjectProperty(field) || !t10.isIdentifier(field.value))
        return;
      const source = path.scope.getBinding(field.value.name);
      const owner = source && fields2.get(source.identifier);
      if (owner)
        return t10.callExpression(t10.cloneNode(owner.bind), [t10.stringLiteral(owner.key), expr]);
    }
    if (output) {
      const replacement = controlNode(output);
      if (replacement && !t10.isBlockStatement(view.body))
        view.body = replacement;
      else if (replacement && t10.isReturnStatement(last))
        last.argument = replacement;
    }
    if (context) {
      if (!entry)
        linked = true;
      if (!t10.isBlockStatement(view.body))
        view.body = t10.blockStatement([t10.returnStatement(view.body)]);
      view.body.body.unshift(entry ? t10.variableDeclaration("const", [t10.variableDeclarator(context, t10.cloneNode(current))]) : claim({ context, bridge: t10.cloneNode(bridge), view: t10.identifier(local) }));
    }
  }
  if (entry) {
    const { binding, call, name, host } = entry;
    const imported = imports.get(binding.path.node);
    if (imported) {
      const view = t10.identifier(name);
      call.arguments[0] = t10.arrowFunctionExpression([], enter(void 0, t10.stringLiteral(JSON.stringify([host, imported])), view, t10.callExpression(view, [])));
    } else {
      const root = functionPath(binding.path);
      if (!root.isFunction() || root.node.async || root.node.generator || !t10.isBlockStatement(root.node.body))
        return;
      instrument(root, [name, host]);
    }
    body.splice(body.length - 1, 1, ...localInstances ? localKeys({ current, keyed, restore, control }) : [], ...boundary({
      restore,
      control,
      cleanup,
      slots: uid("bg_slots"),
      dispose: uid("bg_dispose"),
      mount: call
    }));
    program.unshiftContainer("body", t10.importDeclaration([t10.importSpecifier(cleanup, t10.identifier("onCleanup"))], t10.stringLiteral(runtime)));
  } else {
    if (!body.every((s) => declaration(s) || t10.isExportNamedDeclaration(s) && (!s.declaration || declaration(s.declaration)) || t10.isExportDefaultDeclaration(s) && (t10.isIdentifier(s.declaration) || t10.isFunctionDeclaration(s.declaration))))
      return;
    for (const [name, binding] of Object.entries(program.scope.bindings)) {
      if (!/^[A-Z]/.test(name) || !binding.constant)
        continue;
      const { self, external } = references(binding, helpers);
      if (!external.length || self.length > 0 && !safeRecursion(binding, helpers) || !external.every((ref) => ref.isExportDeclaration() || ref.parentPath?.isExportSpecifier() || ref.parentPath?.isExportDefaultDeclaration()))
        continue;
      instrument(functionPath(binding.path), [name]);
    }
  }
  if (listHelper)
    program.unshiftContainer("body", forRows({ rows: listHelper }));
  if (mapHelper)
    program.unshiftContainer("body", mapRows({ rows: mapHelper }));
  if (linked && shared)
    program.unshiftContainer("body", t10.importDeclaration([t10.importNamespaceSpecifier(bridge)], t10.stringLiteral(shared)));
}

// packages/compiler/dist/keyed.js
import * as t11 from "@babel/types";
function arraySource(source, path) {
  if (t11.isMemberExpression(source))
    return true;
  if (t11.isCallExpression(source))
    return t11.isMemberExpression(source.callee) && !source.callee.computed && t11.isIdentifier(source.callee.property) && /^(filter|slice|concat|toSorted|toReversed|toSpliced)$/.test(source.callee.property.name);
  if (t11.isIdentifier(source)) {
    const binding = path.scope.getBinding(source.name)?.path;
    if (!binding?.isVariableDeclarator())
      return true;
    const init = binding.node.init;
    if (!t11.isArrayExpression(init))
      return !t11.isObjectExpression(init) && !t11.isNewExpression(init);
    source = init;
  }
  return t11.isArrayExpression(source) && !source.elements.includes(null);
}
function html(tag) {
  return t11.isJSXIdentifier(tag) && /^[a-z][a-z0-9]*$/.test(tag.name) && !/^(svg|math)$/.test(tag.name);
}
function keyPath(node, name) {
  while (t11.isMemberExpression(node) && !node.computed && t11.isIdentifier(node.property))
    node = node.object;
  return t11.isIdentifier(node, { name });
}
function lowerKeyedMaps(program, enabled) {
  if (program.scope.hasGlobal("eval"))
    return;
  let local;
  program.traverse({
    JSXExpressionContainer(path) {
      const parent = path.parentPath;
      if (!parent.isJSXElement() || !html(parent.node.openingElement.name))
        return;
      const call = path.get("expression");
      if (!call.isCallExpression() || call.node.arguments.length !== 1)
        return;
      const { callee } = call.node;
      if (!t11.isMemberExpression(callee) || callee.computed || !t11.isIdentifier(callee.property, { name: "map" }) || !t11.isExpression(callee.object) || !arraySource(callee.object, path) || !enabled(path) || path.findParent((p) => p.isJSXElement() && t11.isJSXIdentifier(p.node.openingElement.name) && /^(svg|math)$/.test(p.node.openingElement.name.name)))
        return;
      const fn = call.get("arguments")[0];
      if (!fn.isArrowFunctionExpression() || fn.node.async || fn.node.params.length > 2)
        return;
      const { body, params } = fn.node;
      const item = params[0];
      if (!t11.isIdentifier(item) || !t11.isJSXElement(body) || !html(body.openingElement.name))
        return;
      const attrs = body.openingElement.attributes;
      if (attrs.some((attr) => t11.isJSXSpreadAttribute(attr)))
        return;
      const keys = attrs.filter((a) => t11.isJSXAttribute(a) && t11.isJSXIdentifier(a.name, { name: "key" }));
      if (keys.length !== 1 || !t11.isJSXExpressionContainer(keys[0].value))
        return;
      const key = keys[0].value.expression;
      if (!t11.isExpression(key) || !keyPath(key, item.name))
        return;
      const reads = [];
      for (const param of params) {
        if (!t11.isIdentifier(param))
          return;
        const binding = fn.scope.getBinding(param.name);
        if (!binding?.constant || binding.identifier !== param)
          return;
        for (const ref of binding.referencePaths) {
          if (ref.findParent((p) => p.node === keys[0] || p.isTSType()))
            continue;
          if (!ref.isIdentifier())
            return;
          reads.push(ref);
        }
      }
      for (const ref of reads) {
        if (ref.parentPath.isObjectProperty())
          ref.parentPath.node.shorthand = false;
        ref.replaceWith(t11.callExpression(t11.identifier(ref.node.name), []));
      }
      attrs.splice(attrs.indexOf(keys[0]), 1);
      local ??= program.scope.generateUidIdentifier("BingoFor");
      const tag = () => t11.jsxIdentifier(local.name);
      const by = t11.arrowFunctionExpression([t11.identifier(item.name)], t11.cloneNode(key));
      const prop = (name, value2) => t11.jsxAttribute(t11.jsxIdentifier(name), t11.jsxExpressionContainer(value2));
      path.replaceWith(t11.jsxElement(t11.jsxOpeningElement(tag(), [prop("each", callee.object), prop("by", by)]), t11.jsxClosingElement(tag()), [t11.jsxExpressionContainer(fn.node)]));
    }
  });
  if (!local)
    return;
  const [synthetic] = program.unshiftContainer("body", t11.importDeclaration([t11.importSpecifier(local, t11.identifier("For"))], t11.stringLiteral("bingox")));
  program.scope.crawl();
  return synthetic;
}

// packages/compiler/dist/index.js
function isComponent(path) {
  const fn = path.parentPath?.parentPath?.parentPath;
  return !!fn && fn.isFunction() && t12.isBlockStatement(fn.node.body) && isComponentFunction(fn);
}
function rendersSelector(path, seen) {
  const value2 = outerExpression(path);
  const parent = value2.parentPath;
  if (parent?.isJSXElement() || parent?.isJSXFragment())
    return true;
  if (parent?.isJSXExpressionContainer())
    return !parent.parentPath.isJSXAttribute();
  if (parent?.isLogicalExpression() && (value2.key === "right" || parent.node.operator !== "&&") || parent?.isConditionalExpression() && value2.key !== "test" || parent?.isArrayExpression())
    return rendersSelector(parent, seen);
  if (parent?.isVariableDeclarator() && value2.key === "init" && t12.isIdentifier(parent.node.id)) {
    const binding = parent.scope.getBinding(parent.node.id.name);
    if (binding?.kind !== "const" || !binding.constant || !binding.referencePaths.length || parent.scope.hasGlobal("eval"))
      return false;
    seen ??= /* @__PURE__ */ new Map();
    const known = seen.get(binding.identifier);
    if (known !== void 0)
      return known;
    seen.set(binding.identifier, false);
    const renders = binding.referencePaths.every((ref) => rendersSelector(ref, seen));
    seen.set(binding.identifier, renders);
    return renders;
  }
  if (!parent?.isReturnStatement() && !parent?.isArrowFunctionExpression())
    return false;
  const fn = path.getFunctionParent();
  if (!fn)
    return false;
  if (isComponentFunction(fn))
    return true;
  if (fn.node.async || fn.node.generator)
    return false;
  return (fn.isArrowFunctionExpression() || fn.isFunctionExpression()) && rendersSelector(fn, seen);
}
function transformState(program, helper, enabled, debug, debugStore, reactiveProps, server, filename) {
  const contexts = planContexts(program, reactiveProps);
  const sources = /* @__PURE__ */ new Map();
  const sensitiveFields = /* @__PURE__ */ new Set();
  const tracked = /* @__PURE__ */ new Map();
  program.traverse({
    VariableDeclarator(path) {
      if (!isComponent(path) || !path.parentPath.isVariableDeclaration())
        return;
      const { id, init } = path.node;
      const kind = path.parentPath.node.kind;
      if (!t12.isIdentifier(id))
        return;
      const auto = enabled(path);
      const consumer = contexts.reads.get(id);
      if (consumer && init) {
        path.node.init = contexts.read(consumer, init);
        id.typeAnnotation = null;
        tracked.set(id, "computed");
        sources.set(id, void 0);
        return;
      }
      const sensitive = passwordBinding(path, id.name);
      if (sensitive)
        sensitiveFields.add(id);
      const special = stateMacro(path, kind, helper, server, filename, sensitive);
      if (special) {
        id.typeAnnotation = null;
        const original = t12.isCallExpression(init) ? init.arguments[0] : void 0;
        sources.set(id, special === "signal" && original ? collection(original) : void 0);
        tracked.set(id, special);
        return;
      }
      const providers = !auto && contexts.deep.get(id);
      const deep = (auto || providers) && init ? collection(init) : void 0;
      let mode;
      let inferred = false;
      if (kind === "let") {
        mode = "signal";
        path.node.init = t12.callExpression(helper(deep ? "deepSignal" : "signal"), [
          init ?? t12.unaryExpression("void", t12.numericLiteral(0))
        ]);
      } else if (kind === "const" && init && deep) {
        path.node.init = t12.callExpression(helper("reactive"), [init]);
        if (debugStore && !sensitive)
          path.node.init.arguments.push(t12.stringLiteral(id.name));
        if (providers)
          path.node.init = contexts.guard(providers, path.node.init, init);
        sources.set(id, deep);
        return;
      } else if (kind === "const" && init && auto && (inferred = inferCalculation(path, init, sources, reactiveProps))) {
        mode = "computed";
        path.node.init = t12.callExpression(helper("computed"), [t12.arrowFunctionExpression([], init)]);
      } else if (kind === "const" && t12.isCallExpression(init) && t12.isIdentifier(init.callee)) {
        const imported = path.scope.getBinding(init.callee.name)?.path;
        const macro = imported?.isImportSpecifier() && t12.isIdentifier(imported.node.imported, { name: "derived" }) && imported.parentPath.isImportDeclaration() && imported.parentPath.node.source.value === "bingox";
        if (!macro) {
          if (auto && signalHandle(path, init.callee))
            sources.set(id, "handle");
          return;
        }
        mode = "computed";
        init.callee = helper("computed");
      } else
        return;
      if (!sensitive && t12.isCallExpression(path.node.init)) {
        if (deep ? debugStore : debug)
          path.node.init.arguments.push(t12.stringLiteral(id.name));
        const primitive = kind === "let" && (t12.isStringLiteral(init) || t12.isNumericLiteral(init) || t12.isBooleanLiteral(init));
        if (primitive && !server)
          path.node.init.arguments.push(t12.stringLiteral(fieldKey(path, id.name, filename === "Component.tsx" ? void 0 : filename)));
      }
      if (providers && init && deep && t12.isCallExpression(path.node.init)) {
        const shallow = t12.callExpression(helper("signal"), [t12.cloneNode(init, true)]);
        path.node.init = contexts.guard(providers, path.node.init, shallow);
      }
      id.typeAnnotation = null;
      sources.set(id, inferred === "array" ? "array" : deep);
      tracked.set(id, mode);
    }
  });
  contexts.link(tracked);
  program.traverse({
    // Keyed maps and state discovery have both consumed module and function directives.
    Directive(path) {
      if (isAutomaticDirective(path.node))
        path.remove();
    },
    Identifier(path) {
      const binding = path.scope.getBinding(path.node.name);
      if (!binding || !tracked.has(binding.identifier))
        return;
      const parent = path.parentPath;
      if (path.node === binding.identifier || parent.isTSType())
        return;
      const write = parent.isAssignmentExpression() && path.key === "left" || parent.isUpdateExpression();
      if (!write && !path.isReferencedIdentifier())
        return;
      if (write && tracked.get(binding.identifier) === "computed") {
        throw compilerError(path, contexts.reads.has(binding.identifier) ? "BINGO_CONTEXT_READ" : "BINGO_DERIVED_WRITE");
      }
      if (parent.isObjectProperty() && parent.node.shorthand)
        parent.node.shorthand = false;
      const read = t12.memberExpression(t12.identifier(path.node.name), t12.identifier("value"));
      path.replaceWith(unboundRead(path, read));
      path.skip();
    },
    AssignmentExpression(path) {
      const left = path.node.left;
      if (!t12.isPattern(left))
        return;
      for (const name of Object.keys(t12.getBindingIdentifiers(left))) {
        const binding = path.scope.getBinding(name);
        if (binding && tracked.has(binding.identifier)) {
          throw compilerError(path, "BINGO_DESTRUCTURE");
        }
      }
    }
  });
  return { tracked, sensitiveFields, sources, contexts };
}
function jsxName(name) {
  return t12.isJSXIdentifier(name) ? name.name : name.namespace.name + ":" + name.name.name;
}
function componentName(name, source) {
  return t12.isJSXIdentifier(name) ? source ?? t12.identifier(name.name) : t12.memberExpression(componentName(name.object, source), t12.identifier(name.property.name));
}
function isSvg(path) {
  let parent = path;
  while (parent) {
    if (parent.isJSXElement()) {
      const name = parent.node.openingElement.name;
      if (t12.isJSXIdentifier(name, { name: "svg" }))
        return true;
      if (parent !== path && t12.isJSXIdentifier(name, { name: "foreignObject" }))
        return false;
    }
    parent = parent.parentPath;
  }
  return false;
}
function getter(key, expr) {
  return t12.objectMethod("get", t12.stringLiteral(key), [], t12.blockStatement([t12.returnStatement(expr)]));
}
function jsxText2(value2) {
  const lines = value2.replace(/\t/g, " ").split(/\r\n|\n|\r/);
  return lines.map((s, i) => {
    if (i)
      s = s.trimStart();
    if (i !== lines.length - 1)
      s = s.trimEnd();
    return s;
  }).filter(Boolean).join(" ");
}
function planLists(program) {
  const planned = /* @__PURE__ */ new WeakMap();
  program.traverse({
    JSXElement(path) {
      const tag = path.node.openingElement.name;
      const parent = path.parentPath;
      if (!t12.isJSXIdentifier(tag) || !parent.isJSXElement() || isSvg(path))
        return;
      const host = parent.node.openingElement.name;
      if (!t12.isJSXIdentifier(host) || !/^[a-z]/.test(host.name))
        return;
      const binding = path.scope.getBinding(tag.name)?.path;
      if (!binding?.isImportSpecifier() || !t12.isIdentifier(binding.node.imported, { name: "For" }) || !binding.parentPath.isImportDeclaration() || binding.parentPath.node.source.value !== "bingox")
        return;
      const slots = path.get("children").filter((child) => !child.isJSXText() || jsxText2(child.node.value));
      if (slots.length !== 1 || !slots[0].isJSXExpressionContainer())
        return;
      const fn = slots[0].get("expression");
      if (!fn.isArrowFunctionExpression() || fn.node.async)
        return;
      planned.set(path.node, []);
      const body = fn.node.body;
      if (!t12.isJSXElement(body) || !t12.isJSXIdentifier(body.openingElement.name))
        return;
      const name = body.openingElement.name.name;
      if (!/^[a-z][a-z0-9]*$/.test(name) || name === "svg")
        return;
      const attrs = [];
      for (const attr of body.openingElement.attributes) {
        if (!t12.isJSXAttribute(attr) || !t12.isJSXIdentifier(attr.name) || /^(on|ref$|value$|selected$|checked$)/i.test(attr.name.name))
          return;
        if (attr.value && !t12.isStringLiteral(attr.value))
          return;
        attrs.push(t12.objectProperty(t12.stringLiteral(attr.name.name), attr.value ?? t12.booleanLiteral(true)));
      }
      const content = body.children.filter((c) => !t12.isJSXText(c) || jsxText2(c.value));
      if (content.length !== 1 || !t12.isJSXExpressionContainer(content[0]))
        return;
      const slot = content[0];
      if (!t12.isExpression(slot.expression))
        return;
      let unsafe = false;
      t12.traverseFast(slot.expression, (n) => {
        if (t12.isFunction(n) || t12.isJSXElement(n) || t12.isJSXFragment(n) || t12.isClass(n))
          unsafe = true;
      });
      if (unsafe || fn.node.params.length > 2)
        return;
      const reads = [];
      for (const param of fn.node.params) {
        if (!t12.isIdentifier(param))
          return;
        const parameter = fn.scope.getBinding(param.name);
        if (!parameter || !parameter.constant)
          return;
        for (const ref of parameter.referencePaths) {
          if (ref.key !== "callee" || !ref.parentPath?.isCallExpression() || ref.parentPath.node.arguments.length)
            return;
          reads.push(ref.parentPath);
        }
      }
      for (const call of reads)
        call.replaceWith(t12.cloneNode(call.node.callee));
      fn.node.body = slot.expression;
      planned.set(path.node, [
        t12.stringLiteral(name),
        attrs.length ? t12.objectExpression(attrs) : t12.nullLiteral(),
        t12.booleanLiteral(fn.node.params.length === 2)
      ]);
    }
  });
  return planned;
}
function boundInput(node) {
  const { attributes } = node.openingElement;
  if (node.children.length)
    return false;
  const binding = attributes.at(-1);
  if (!t12.isJSXAttribute(binding) || !t12.isJSXNamespacedName(binding.name) || binding.name.namespace.name !== "bind")
    return false;
  let type = "text";
  const names = /* @__PURE__ */ new Set();
  for (const attr of attributes.slice(0, -1)) {
    if (!t12.isJSXAttribute(attr) || !t12.isJSXIdentifier(attr.name) || !t12.isStringLiteral(attr.value))
      return false;
    const key = attr.name.name;
    if (names.has(key))
      return false;
    names.add(key);
    if (key === "type")
      type = attr.value.value;
    else if (!/^(class|className|placeholder|min|max|step|maxlength|aria-[a-z-]+|data-[a-z-]+)$/.test(key))
      return false;
  }
  return type === "checkbox" ? jsxName(binding.name) === "bind:checked" : /^(text|search|number|email|tel|url)$/.test(type) && jsxName(binding.name) === "bind:value";
}
function plugin({ filename = "Component.tsx", server = false, debug = false, hydrate = false, runtime = server ? "bingox/server" : hydrate ? "bingox/hydrate" : "bingox", store = "@bingox/store", automatic = false, reactiveProps = true, hot = false, hotRuntime }) {
  return {
    name: "bingo",
    visitor: {
      Program(program) {
        const helpers = /* @__PURE__ */ new Map();
        const helper = (key) => {
          let id = helpers.get(key);
          if (!id) {
            id = program.scope.generateUidIdentifier("bg_" + key);
            helpers.set(key, id);
          }
          return t12.cloneNode(id);
        };
        const dynamicScope = program.scope.hasGlobal("eval");
        program.traverse({ JSXElement: actionButton });
        transformCommunication(program, server);
        const enabled = automaticMode(program, automatic);
        const keyedImport = lowerKeyedMaps(program, enabled);
        if (!dynamicScope)
          inlineComponents(program);
        const trace = debug && !server;
        const debugStore = trace && store === "@bingox/store";
        const { tracked, sensitiveFields, sources, contexts } = transformState(program, helper, enabled, trace, debugStore, reactiveProps, server, filename);
        const lists = planLists(program);
        keyedImport?.remove();
        const projected = dynamicScope ? void 0 : projectProps(program, !server && !hydrate && !hot && !debug && runtime === "bingox", reactiveProps);
        const tagProps = dynamicScope || !reactiveProps ? void 0 : transformDestructuredProps(program, projected?.specialized);
        const lazy = (expr) => t12.arrowFunctionExpression([], expr);
        const built = /* @__PURE__ */ new WeakSet();
        const hoisted = [];
        const shells = /* @__PURE__ */ new WeakMap();
        const hoist = (shell, direct = false) => {
          const id = program.scope.generateUidIdentifier("view");
          const create = t12.callExpression(helper("template"), [lazy(shell.create)]);
          t12.addComment(create, "leading", "#__PURE__");
          hoisted.push(t12.variableDeclaration("const", [t12.variableDeclarator(id, create)]));
          const clone = t12.callExpression(t12.cloneNode(id), []);
          if (!shell.slots.length)
            return clone;
          if (direct && shell.count === 1 && shell.slots.length === 1)
            return t12.callExpression(helper("element"), [clone, ...shell.slots[0].args]);
          const root = program.scope.generateUidIdentifier("root");
          const bindings = shell.slots.map((slot) => {
            let node = t12.cloneNode(root);
            for (const index of slot.path)
              node = index === 0 || index === "last" ? t12.memberExpression(node, t12.identifier(index === 0 ? "firstChild" : "lastChild")) : t12.memberExpression(t12.memberExpression(node, t12.identifier("childNodes")), t12.numericLiteral(index), true);
            return t12.callExpression(helper("element"), [node, ...slot.args]);
          });
          return t12.callExpression(t12.arrowFunctionExpression([t12.cloneNode(root)], t12.sequenceExpression([...bindings, t12.cloneNode(root)])), [clone]);
        };
        const candidates = /* @__PURE__ */ new WeakSet();
        if (!server && !hydrate)
          program.traverse({
            JSXElement: {
              exit(path) {
                const { node } = path;
                const { name, attributes } = node.openingElement;
                if (!t12.isJSXIdentifier(name))
                  return;
                if (name.name === "input") {
                  if (!hot && !isSvg(path) && boundInput(node))
                    candidates.add(node);
                  return;
                }
                if (!/^[a-z][a-z0-9]*$/.test(name.name) || // Named controls can shadow firstChild, childNodes or cloneNode on a form.
                /^(script|style|template|form|textarea|select|option|svg|math|iframe|object|video|audio|img|link)$/.test(name.name) || isSvg(path))
                  return;
                if (!attributes.every(staticAttribute))
                  return;
                const kids = node.children.filter((child) => t12.isJSXText(child) ? !!jsxText2(child.value) : !t12.isJSXExpressionContainer(child) || !t12.isJSXEmptyExpression(child.expression));
                if (kids.every((child) => t12.isJSXText(child) || t12.isJSXElement(child) && candidates.has(child)) || kids.length === 1 && t12.isJSXExpressionContainer(kids[0]) && t12.isExpression(kids[0].expression) && !t12.isJSXElement(kids[0].expression) && !t12.isJSXFragment(kids[0].expression))
                  candidates.add(node);
              }
            }
          });
        function lower(path) {
          const node = path.node;
          const opening = t12.isJSXElement(node) ? node.openingElement : null;
          const name = opening?.name;
          if (t12.isJSXNamespacedName(name))
            throw compilerError(path, "BINGO_TAG");
          const native = t12.isJSXIdentifier(name) && /^[a-z]/.test(name.name);
          const props = [];
          const attributes = path.isJSXElement() ? path.get("openingElement").get("attributes") : [];
          let extendedField = false;
          let smart;
          for (const attrPath of attributes) {
            const attr = attrPath.node;
            if (t12.isJSXSpreadAttribute(attr))
              throw compilerError(attrPath, "BINGO_SPREAD");
            const key = jsxName(attr.name);
            const expr = t12.isJSXExpressionContainer(attr.value) ? attr.value.expression : attr.value ?? t12.booleanLiteral(true);
            if (!t12.isExpression(expr))
              throw compilerError(attrPath, "BINGO_ATTRIBUTE");
            if (key.startsWith("bind:") && t12.isMemberExpression(expr)) {
              checkBinding(attrPath, expr, tracked, contexts, native);
            }
            if (!native) {
              if (key.startsWith("bind:")) {
                const model = key.slice(5);
                const update = componentModel(attrPath, model, expr, opening.attributes);
                props.push(getter(model, expr), update);
                continue;
              }
              const source = t12.isIdentifier(expr) ? path.scope.getBinding(expr.name) : void 0;
              const fixed = t12.isStringLiteral(expr) || t12.isBooleanLiteral(expr) || t12.isNumericLiteral(expr) || t12.isNullLiteral(expr) || source?.kind === "param" && source.constant && source.scope.path.isFunction() && !!path.find((p) => p.key === "body" && p.parentPath === source.scope.path);
              props.push(fixed && key !== "__proto__" ? t12.objectProperty(t12.stringLiteral(key), expr) : getter(key, expr));
              continue;
            }
            if (/^on/i.test(key) && (!/^on[A-Z]/.test(key) || !t12.isJSXExpressionContainer(attr.value))) {
              throw compilerError(attrPath, "BINGO_EVENT");
            }
            if (key === "ref" && !t12.isJSXExpressionContainer(attr.value)) {
              throw compilerError(attrPath, "BINGO_REF");
            }
            let value2;
            if (key.startsWith("bind:")) {
              let valid = ["bind:value", "bind:checked", "bind:committed", "bind:values"].includes(key);
              smart = smartControl(attrPath, opening, key);
              if (smart) {
                valid = true;
                extendedField = true;
              }
              if (key === "bind:value" && t12.isJSXIdentifier(name, { name: "select" }))
                extendedField = true;
              if (key === "bind:values" || key === "bind:committed") {
                extendedField = true;
                const tag = t12.isJSXIdentifier(name) ? name.name : "";
                const attrs = opening.attributes.filter((a) => t12.isJSXAttribute(a));
                const find = (key2) => attrs.find((a) => jsxName(a.name) === key2);
                const multiple = find("multiple");
                const type = find("type")?.value;
                const compatible2 = key === "bind:values" ? tag === "select" && multiple && (!multiple.value || t12.isStringLiteral(multiple.value) || t12.isJSXExpressionContainer(multiple.value) && t12.isBooleanLiteral(multiple.value.expression, { value: true })) : tag === "textarea" || tag === "input" && (type === void 0 || t12.isStringLiteral(type) && /^(text|search|tel|url|email|password)$/i.test(type.value));
                if (!compatible2 || find("value") || find("checked") || attrs.filter((a) => jsxName(a.name).startsWith("bind:")).length !== 1) {
                  throw compilerError(attrPath, "BINGO_FORM_BINDING");
                }
              }
              if (!valid || !t12.isMemberExpression(expr)) {
                throw compilerError(attrPath, "BINGO_BINDING");
              }
              const binding = t12.isIdentifier(expr.object) && path.scope.getBinding(expr.object.name);
              if (binding && tracked.get(binding.identifier) === "signal" && !expr.computed && t12.isIdentifier(expr.property, { name: "value" })) {
                props.push(t12.objectProperty(t12.stringLiteral(key), expr.object));
                continue;
              }
              if (smart && !t12.isSuper(expr.object) && !t12.isPrivateName(expr.property)) {
                const property = !expr.computed && t12.isIdentifier(expr.property) ? t12.stringLiteral(expr.property.name) : expr.property;
                props.push(t12.objectProperty(t12.stringLiteral(key), lazy(t12.arrayExpression([expr.object, property]))));
                continue;
              }
              const input = path.scope.generateUidIdentifier("input");
              value2 = t12.arrayExpression([
                lazy(expr),
                t12.arrowFunctionExpression([input], t12.assignmentExpression("=", t12.cloneNode(expr), input))
              ]);
            } else {
              value2 = !attr.value || t12.isStringLiteral(attr.value) ? expr : lazy(expr);
            }
            props.push(t12.objectProperty(t12.stringLiteral(key), value2));
          }
          const children = [];
          for (const child of node.children) {
            if (t12.isJSXText(child)) {
              const text = jsxText2(child.value);
              if (text)
                children.push(t12.stringLiteral(text));
            } else if (t12.isJSXExpressionContainer(child)) {
              const expr = child.expression;
              if (t12.isJSXEmptyExpression(expr))
                continue;
              children.push((!name || native) && !built.has(expr) ? lazy(expr) : expr);
            } else {
              throw compilerError(path, "BINGO_CHILD");
            }
          }
          let out;
          let dynamicTag;
          if (!name)
            out = t12.callExpression(helper("fragment"), [t12.arrayExpression(children)]);
          else if (native && t12.isJSXIdentifier(name)) {
            const svg = path.isJSXElement() && isSvg(path);
            const single = !svg && name.name !== "script" && !name.name.includes("-") && (!props.length || projected?.direct.has(node)) && children.length === 1 && t12.isArrowFunctionExpression(children[0]) ? children[0] : void 0;
            const member = single?.body;
            let source;
            if (t12.isMemberExpression(member) && !member.computed && t12.isIdentifier(member.property, { name: "value" }) && t12.isIdentifier(member.object)) {
              const binding = path.scope.getBinding(member.object.name);
              if (projected?.direct.has(node) || binding?.constant && binding.kind === "const" && binding.path.isVariableDeclarator() && binding.path.node.end != null && node.start != null && binding.path.node.end < node.start)
                source = member.object;
            }
            let properties = source ?? (props.length ? t12.objectExpression(props) : t12.nullLiteral());
            if (smart)
              properties = t12.callExpression(helper("smartInput"), [
                t12.objectExpression(props),
                t12.stringLiteral(smart.name),
                smart.codec,
                t12.booleanLiteral(server)
              ]);
            const args = [
              t12.stringLiteral(name.name),
              properties,
              source ? t12.nullLiteral() : single ?? t12.arrayExpression(children)
            ];
            if (svg)
              args.push(t12.booleanLiteral(true));
            out = t12.callExpression(helper(extendedField && !server && !hydrate ? "formElement" : "element"), args);
          } else {
            if (children.length)
              props.push(getter("children", children.length === 1 ? children[0] : t12.arrayExpression(children)));
            const root = tagRoot(name);
            const binding = path.scope.getBinding(root.name);
            dynamicTag = tagProps?.get(root);
            if (!dynamicTag && binding && tracked.has(binding.identifier))
              dynamicTag = t12.memberExpression(t12.identifier(root.name), t12.identifier("value"));
            if (!dynamicTag && binding && t12.isJSXMemberExpression(name) && (contexts.propSources.has(binding.path.node) || reactiveOrigin(binding.path, sources)))
              dynamicTag = t12.identifier(root.name);
            const plan = t12.isJSXElement(node) ? lists.get(node) : void 0;
            out = plan ? t12.callExpression(helper("listBlock"), [t12.objectExpression(props), ...plan]) : t12.callExpression(helper("component"), [
              componentName(name, dynamicTag),
              (t12.isJSXElement(node) ? projected?.calls.get(node) : void 0) ?? t12.objectExpression(props)
            ]);
          }
          if (t12.isJSXElement(node) && candidates.has(node) && t12.isJSXIdentifier(name)) {
            const slots = [];
            let count = 1;
            const base = [];
            for (let i = 0; i < children.length; i++) {
              const child = children[i];
              const sub = shells.get(child);
              if (sub) {
                count += sub.count;
                base.push(sub.create);
                for (const slot of sub.slots)
                  slots.push({
                    path: [i > 0 && i === children.length - 1 ? "last" : i, ...slot.path],
                    args: slot.args
                  });
              } else if (t12.isStringLiteral(child)) {
                base.push(child);
                count++;
              } else {
                const args = t12.isNullLiteral(out.arguments[2]) ? [out.arguments[1], t12.nullLiteral()] : [t12.nullLiteral(), t12.isArrowFunctionExpression(child) ? child : lazy(child)];
                slots.push({ path: [], args });
              }
            }
            const control = name.name === "input";
            const fixedProps = control ? props.slice(0, -1) : props;
            if (control)
              slots.push({
                path: [],
                args: [t12.objectExpression([props.at(-1)]), t12.arrayExpression([])]
              });
            const shell = {
              create: t12.callExpression(helper("element"), [
                t12.stringLiteral(name.name),
                fixedProps.length ? t12.objectExpression(fixedProps) : t12.nullLiteral(),
                t12.arrayExpression(base)
              ]),
              slots,
              count
            };
            if (path.parentPath.isJSXElement() && candidates.has(path.parentPath.node))
              shells.set(out, shell);
            else if (!control && (count > 1 || props.length > 0))
              out = hoist(shell, projected?.direct.has(node));
          }
          let result = out;
          if (dynamicTag) {
            const read = lazy(out);
            result = server || hydrate || rendersSelector(path) ? read : t12.callExpression(helper("fragment"), [t12.arrayExpression([read])]);
          }
          built.add(result);
          t12.inherits(result, node);
          path.replaceWith(path.parentPath.isJSXElement() || path.parentPath.isJSXFragment() ? t12.jsxExpressionContainer(result) : result);
        }
        program.traverse({ JSXElement: { exit: lower }, JSXFragment: { exit: lower } });
        projected?.finish();
        if (hot && !server && !dynamicScope) {
          for (const field of sensitiveFields)
            tracked.delete(field);
          hotEntry(program, runtime, tracked, helpers, hotRuntime);
        }
        if (hoisted.length)
          program.unshiftContainer("body", hoisted);
        const imports = /* @__PURE__ */ new Map();
        for (const [key, id] of helpers) {
          const source = key === "smartInput" || key === "formElement" ? "bingox/forms" : key === "deepSignal" || key === "reactive" ? debugStore ? "@bingox/store/debug" : store : trace && (key === "signal" || key === "computed") ? "bingox/debug" : runtime;
          const specifiers = imports.get(source) ?? [];
          specifiers.push(t12.importSpecifier(id, t12.identifier(key)));
          imports.set(source, specifiers);
        }
        for (const [source, specifiers] of imports) {
          program.unshiftContainer("body", t12.importDeclaration(specifiers, t12.stringLiteral(source)));
        }
      }
    }
  };
}
function compile(source, options = {}) {
  const filename = options.filename ?? "Component.tsx";
  try {
    const result = transformSync(source, {
      filename,
      sourceFileName: filename,
      sourceMaps: true,
      configFile: false,
      babelrc: false,
      parserOpts: { plugins: ["jsx", "typescript"] },
      plugins: [plugin(options)]
    });
    if (result?.code == null)
      throw new Error("BingoX: failed to compile " + filename);
    return { code: result.code, map: result.map ?? null };
  } catch (error) {
    throw withDiagnostic(error, filename);
  }
}

// packages/vite-plugin/dist/hot.js
var hotId = "virtual:bingo/hot";
var hotSource = `
  let pending
  const inactive = {
    restore: (_, signal) => signal,
    control: (_, node) => node
  }
  export function enter(parent, key, view, render) {
    const prior = pending
    pending = parent === inactive || key === null ? undefined : { parent, key, view }
    try {
      return render()
    } finally {
      pending = prior
    }
  }
  export function claim(view, url) {
    if (!pending || pending.view !== view) return inactive
    const { parent, key } = pending
    pending = undefined
    // Vite adds a new timestamp query on each update.
    const prefix = JSON.stringify([key, new URL(url).pathname])
    return {
      restore: (field, signal) => parent.restore(prefix + field, signal),
      control: (field, node) => parent.control(prefix + field, node)
    }
  }
`;

// packages/vite-plugin/dist/index.js
var BINGO_PLUGIN_API_VERSION = 1;
function draftFilename(root, filename) {
  if (!root || /^\/@(?:id|fs)\//.test(filename))
    return filename;
  const paths = /^[a-z]:\//i.test(root) || root.startsWith("//") ? win32 : posix;
  const file = filename.replaceAll("\\", "/");
  if (!paths.isAbsolute(file) || !paths.isAbsolute(root))
    return filename;
  const relative = paths.relative(root, file).replaceAll("\\", "/");
  if (!relative.startsWith("../") && !paths.isAbsolute(relative))
    return relative;
  return "../" + hash("sha256", relative).slice(0, 32) + "/" + paths.basename(file);
}
function bingo(options = {}) {
  let hot = false;
  let dev = false;
  let projectRoot = "";
  let command = "build";
  let mode = "production";
  const lifecycle = (ended, error) => Object.freeze({
    apiVersion: BINGO_PLUGIN_API_VERSION,
    projectRoot,
    command,
    mode,
    ...ended ? { error: error ?? null } : {}
  });
  return {
    apiVersion: BINGO_PLUGIN_API_VERSION,
    configResolved(config) {
      if (options.expectedApiVersion !== void 0 && options.expectedApiVersion !== BINGO_PLUGIN_API_VERSION)
        throw new Error(`BingoX Vite plugin API mismatch: expected ${options.expectedApiVersion}, got ${BINGO_PLUGIN_API_VERSION}`);
      projectRoot = config.root?.replaceAll("\\", "/") ?? "";
      command = config.command;
      mode = config.mode;
      dev = config.command === "serve" && !config.isProduction && config.mode !== "test";
      hot = dev && options.hot === true && config.server.hmr !== false;
    },
    name: "bingo:jsx",
    enforce: "pre",
    buildStart() {
      try {
        options.onStart?.(lifecycle(false));
      } catch {
      }
    },
    buildEnd(error) {
      try {
        options.onEnd?.(lifecycle(true, error ?? null));
      } catch {
      }
    },
    resolveId(id) {
      if (hot && id === hotId)
        return "\0" + hotId;
    },
    load(id) {
      if (hot && id === "\0" + hotId)
        return hotSource;
    },
    transform(source, id, context) {
      const [filename, query = ""] = id.split("?");
      if (!/\.[jt]sx$/.test(filename) || filename.includes("/node_modules/") || /(?:^|&)(raw|url|worker|sharedworker)(?:&|$)/.test(query))
        return null;
      const compiled = new URLSearchParams(query).has("compiled");
      const moduleName = draftFilename(projectRoot, filename);
      const pluginContext = Object.freeze({
        id,
        filename,
        query,
        moduleName,
        projectRoot,
        command,
        mode,
        ssr: context?.ssr === true,
        compiled
      });
      let output;
      try {
        output = compile(source, {
          filename: moduleName,
          automatic: options.automatic,
          reactiveProps: options.reactiveProps,
          debug: dev && !context?.ssr && !compiled && (typeof options.debug === "function" ? options.debug(filename) : options.debug === true),
          server: options.server === true && context?.ssr === true && !compiled,
          hydrate: !context?.ssr && !compiled && (typeof options.hydrate === "function" ? options.hydrate(filename) : options.hydrate === true),
          hot: hot && !context?.ssr && !compiled,
          hotRuntime: hotId
        });
        if (output.map && moduleName !== filename)
          output.map.sources = output.map.sources.map((source2) => source2 === moduleName ? filename : source2);
      } catch (error) {
        const d = toDiagnostic(error, filename);
        try {
          options.onDiagnostic?.(Object.freeze(d), pluginContext);
        } catch {
        }
        this.error({ message: "[" + d.code + "] " + d.message + "\n" + d.hint }, d.line === void 0 ? void 0 : { line: d.line, column: d.column ?? 0 });
      }
      const result = compiled ? { code: "export default " + JSON.stringify(output.code), map: null } : output;
      try {
        options.onTransform?.(Object.freeze({ ...pluginContext, source, ...result }));
      } catch {
      }
      return result;
    }
  };
}
export {
  BINGO_PLUGIN_API_VERSION,
  bingo as default
};
