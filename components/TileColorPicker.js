import { useState } from "react";
import { TILE_COLORS } from "../lib/tileColors";

export default function TileColorPicker({ value, onChange }) {
  const [customHex, setCustomHex] = useState(value || "");

  const applyHex = (hex) => {
    setCustomHex(hex);
    if (/^#[0-9A-Fa-f]{6}$/.test(hex)) onChange(hex);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-ink mb-2">Card tile color</label>
      <div className="flex flex-wrap gap-3 mb-3">
        {TILE_COLORS.map((c) => (
          <button
            key={c.value}
            type="button"
            onClick={() => { onChange(c.value); setCustomHex(c.value); }}
            title={c.name}
            className={`w-9 h-9 rounded-full border-2 transition ${
              value === c.value ? "border-tealDark scale-110" : "border-transparent"
            }`}
            style={{ backgroundColor: c.value }}
          />
        ))}
      </div>
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={/^#[0-9A-Fa-f]{6}$/.test(customHex) ? customHex : "#e8dcc4"}
          onChange={(e) => applyHex(e.target.value)}
          className="w-9 h-9 rounded-lg border border-sandDark cursor-pointer bg-transparent"
        />
        <input
          type="text"
          value={customHex}
          onChange={(e) => applyHex(e.target.value)}
          placeholder="#RRGGBB"
          maxLength={7}
          className="border border-sandDark rounded-lg px-3 py-1.5 text-sm w-32"
        />
        <span className="text-xs text-secondary">Custom hex code</span>
      </div>
    </div>
  );
}
