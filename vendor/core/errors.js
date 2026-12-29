import { draftContext } from "./draft-context.js";
import { createRoot, fragment, onCleanup, signal, untrack } from "./index.js";
function retry(version, current) {
  return () => {
    if (untrack(() => version.value) === current)
      version.value = current + 1;
  };
}
function branchHandler(report) {
  let active = report;
  onCleanup(() => {
    active = void 0;
  });
  return (error) => {
    if (!active)
      throw error;
    active(error);
  };
}
function identity(value) {
  return value;
}
function ErrorBoundary(props) {
  if (typeof document === "undefined")
    throw new Error("BingoX: ErrorBoundary requires a client mount");
  const version = signal(0);
  let failure;
  return () => {
    const current = version.value;
    if (failure?.revision !== current) {
      failure = void 0;
      try {
        return createRoot(() => {
          const parent = draftContext();
          draftContext({
            values: parent?.values ?? /* @__PURE__ */ Object.create(null),
            capture: parent?.capture ?? identity,
            remember: parent?.remember,
            onError: branchHandler((error) => {
              if (failure)
                return;
              failure = { error, revision: current + 1 };
              version.value = current + 1;
            })
          });
          return fragment([() => props.children]);
        });
      } catch (error) {
        failure = { error, revision: current };
      }
    }
    return props.fallback(failure.error, retry(version, current));
  };
}
export {
  ErrorBoundary
};
