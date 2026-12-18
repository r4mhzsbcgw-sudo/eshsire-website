// Quote categories, not product SKUs or claims of availability.
export const products = Object.freeze([
  ["spc", "SPC"], ["lvt", "LVT"], ["wall-panels", "Стеновые панели"],
  ["uv-panels", "UV-панели"], ["accessories", "Комплектующие"],
  ["mixed-container", "Смешанная поставка"], ["oem", "OEM / ODM"],
]);
export const productIds = products.map(([id]) => id);
export function requestedProduct(value) {
  if (value === "spc-flooring") return "spc";
  if (value === "lvt-flooring") return "lvt";
  return productIds.includes(value) ? value : "";
}
