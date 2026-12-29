const listStart = "b:list";
const listEnd = "b:/list";
const rowStart = "b:row:";
const rowEnd = "b:/row";
function rowKey(key) {
  if (typeof key !== "number" && typeof key !== "string")
    return "x";
  const value = String(key);
  let result = typeof key === "number" ? "n" : "s";
  for (let i = 0; i < value.length; i++) {
    result += value.charCodeAt(i).toString(16).padStart(4, "0");
  }
  return result;
}
export {
  listEnd,
  listStart,
  rowEnd,
  rowKey,
  rowStart
};
