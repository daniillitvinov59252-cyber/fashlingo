export const TILE_COLORS = [
  { name: "Sand", value: "#e8dcc4" },
  { name: "Sage", value: "#cfd9d3" },
  { name: "Terracotta", value: "#e3c9c1" },
  { name: "Lavender", value: "#d8cfe0" },
  { name: "Mint", value: "#c9d6cf" },
  { name: "Peach", value: "#e6d3c3" },
];

export function colorForId(id) {
  if (!id) return TILE_COLORS[0].value;
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
  return TILE_COLORS[Math.abs(hash) % TILE_COLORS.length].value;
}
