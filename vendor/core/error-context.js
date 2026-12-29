function reportRenderError(handler, context) {
  if (!handler)
    return;
  try {
    handler(context);
  } catch {
  }
}
export {
  reportRenderError
};
