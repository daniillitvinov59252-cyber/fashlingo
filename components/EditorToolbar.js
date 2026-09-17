const HIGHLIGHTS = [
  { name: "Yellow", value: "#fff3a3" },
  { name: "Pink", value: "#ffd1e6" },
  { name: "Green", value: "#c9f0d3" },
  { name: "Blue", value: "#cfe3fb" },
];

export default function EditorToolbar({ format }) {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-2 bg-sandDark/50 p-2 rounded-lg">
      <button type="button" onClick={() => format("bold")} className="bg-surface border border-sandDark w-8 h-8 rounded font-bold">B</button>
      <button type="button" onClick={() => format("italic")} className="bg-surface border border-sandDark w-8 h-8 rounded italic">I</button>
      <button type="button" onClick={() => format("underline")} className="bg-surface border border-sandDark w-8 h-8 rounded underline">U</button>

      <span className="w-px h-6 bg-sandDark mx-1" />

      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => format("formatBlock", "H2")} className="bg-surface border border-sandDark px-2 h-8 rounded text-sm">H2</button>
      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => format("formatBlock", "H3")} className="bg-surface border border-sandDark px-2 h-8 rounded text-sm">H3</button>
      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => format("formatBlock", "P")} className="bg-surface border border-sandDark px-2 h-8 rounded text-sm">¶</button>
      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => format("formatBlock", "BLOCKQUOTE")} className="bg-surface border border-sandDark px-2 h-8 rounded text-sm">" "</button>

      <span className="w-px h-6 bg-sandDark mx-1" />

      <button type="button" onClick={() => format("insertUnorderedList")} className="bg-surface border border-sandDark px-2 h-8 rounded text-sm">• List</button>
      <button type="button" onClick={() => format("insertOrderedList")} className="bg-surface border border-sandDark px-2 h-8 rounded text-sm">1. List</button>

      <span className="w-px h-6 bg-sandDark mx-1" />

      <button type="button" onClick={() => format("justifyLeft")} className="bg-surface border border-sandDark px-2 h-8 rounded text-sm">⇤</button>
      <button type="button" onClick={() => format("justifyCenter")} className="bg-surface border border-sandDark px-2 h-8 rounded text-sm">⇔</button>

      <span className="w-px h-6 bg-sandDark mx-1" />

      <span className="text-xs text-secondary mr-1">Highlight:</span>
      {HIGHLIGHTS.map((h) => (
        <button
          key={h.value}
          type="button"
          title={h.name}
          onClick={() => format("hiliteColor", h.value)}
          className="w-6 h-6 rounded-full border border-sandDark"
          style={{ backgroundColor: h.value }}
        />
      ))}
      <button
        type="button"
        title="Remove highlight"
        onClick={() => format("hiliteColor", "transparent")}
        className="w-6 h-6 rounded-full border border-sandDark bg-surface text-xs flex items-center justify-center"
      >
        ✕
      </button>
    </div>
  );
}
