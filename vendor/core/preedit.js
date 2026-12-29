let active;
function preedit(node) {
  return active?.get(node);
}
function claimPreedits(fields, mount) {
  const previous = active;
  active = fields;
  try {
    return mount();
  } finally {
    active = previous;
  }
}
export {
  claimPreedits,
  preedit
};
