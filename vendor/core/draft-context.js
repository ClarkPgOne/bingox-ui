import { scopeContext } from "./index.js";
const draftContext = scopeContext;
const formTickets = /* @__PURE__ */ new WeakMap();
const formSaves = /* @__PURE__ */ new WeakMap();
function revokeFormSave(form) {
  formSaves.get(form)?.forEach((revoke) => revoke());
}
export {
  draftContext,
  formSaves,
  formTickets,
  revokeFormSave
};
