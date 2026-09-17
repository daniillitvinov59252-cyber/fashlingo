import { useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function ImageUploader({ value, onChange, label }) {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const fileName = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
    const { error } = await supabase.storage.from("images").upload(fileName, file);
    if (error) {
      alert("Upload failed: " + error.message);
      setUploading(false);
      return;
    }
    const { data } = supabase.storage.from("images").getPublicUrl(fileName);
    onChange(data.publicUrl);
    setUploading(false);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-ink mb-1">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-sandDark rounded-lg px-4 py-2 bg-surface mb-2"
        placeholder="Paste an image URL (e.g. from Pinterest)..."
      />
      <div className="flex items-center gap-3">
        <label className="bg-surface border border-sandDark px-4 py-2 rounded-lg text-sm cursor-pointer hover:bg-sandDark transition">
          {uploading ? "Uploading..." : "Upload from computer"}
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" disabled={uploading} />
        </label>
        <span className="text-xs text-secondary">or paste a link above</span>
      </div>
      {value && <img src={value} alt="preview" className="mt-3 h-32 rounded-lg object-cover" />}
    </div>
  );
}
