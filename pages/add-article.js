import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Navbar from "../components/Navbar";
import ImageUploader from "../components/ImageUploader";
import EditorToolbar from "../components/EditorToolbar";
import TileColorPicker from "../components/TileColorPicker";
import KeyVocabularyEditor from "../components/KeyVocabularyEditor";
import { TILE_COLORS } from "../lib/tileColors";
import { supabase } from "../lib/supabaseClient";

const LEVELS = ["A1", "A2", "B1", "B2", "C1"];

export default function AddArticle() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(null);
  const [checking, setChecking] = useState(true);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("A1");
  const [imageUrl, setImageUrl] = useState("");
  const [tileColor, setTileColor] = useState(TILE_COLORS[0].value);
  const [vocabulary, setVocabulary] = useState([]);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const editorRef = useRef(null);

  useEffect(() => {
    const check = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) { router.push("/login"); return; }
      setUser(data.user);
      const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", data.user.id).single();
      setIsAdmin(profile?.is_admin || false);
      setChecking(false);
    };
    check();
  }, []);

  const format = (command, value = null) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  const handleSave = async (published) => {
    if (!title.trim()) { alert("Please enter a title"); return; }
    setSaving(true);
    const content = editorRef.current?.innerHTML || "";
    await supabase.from("articles").insert({
      title, content, category: category || "General", level,
      image_url: imageUrl || null, tile_color: tileColor,
      key_vocabulary: vocabulary.filter((v) => v.word && v.translation),
      published,
    });
    setSaving(false);
    setSuccess(published ? "published" : "draft");
    setTitle(""); setCategory(""); setImageUrl(""); setVocabulary([]);
    if (editorRef.current) editorRef.current.innerHTML = "";
    setTimeout(() => setSuccess(false), 3000);
  };

  if (checking) {
    return (<div className="min-h-screen bg-sand"><Navbar /><p className="text-center mt-16 text-secondary">Checking access...</p></div>);
  }
  if (!isAdmin) {
    return (<div className="min-h-screen bg-sand"><Navbar /><p className="text-center mt-16 text-secondary">Access denied. This page is for admins only.</p></div>);
  }

  return (
    <div className="min-h-screen bg-sand">
      <Head><title>Add Article — FashLingo</title></Head>
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-serif font-bold text-tealDark mb-8">Add New Article</h1>
        {success === "published" && <div className="bg-teal/10 border border-teal text-tealDark px-4 py-3 rounded-lg mb-6">✓ Article published!</div>}
        {success === "draft" && <div className="bg-sandDark border border-tealDark text-tealDark px-4 py-3 rounded-lg mb-6">✓ Draft saved!</div>}

        <div className="flex flex-col gap-5">
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border border-sandDark rounded-lg px-4 py-2 bg-surface" placeholder="How to Build a Timeless Capsule Wardrobe" />
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-ink mb-1">Category</label>
              <input value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border border-sandDark rounded-lg px-4 py-2 bg-surface" placeholder="Style Tips" />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-ink mb-1">English Level</label>
              <select value={level} onChange={(e) => setLevel(e.target.value)} className="w-full border border-sandDark rounded-lg px-4 py-2 bg-surface">
                {LEVELS.map((lvl) => <option key={lvl} value={lvl}>{lvl}</option>)}
              </select>
            </div>
          </div>

          <ImageUploader value={imageUrl} onChange={setImageUrl} label="Article image" />
          <TileColorPicker value={tileColor} onChange={setTileColor} />
          <KeyVocabularyEditor words={vocabulary} onChange={setVocabulary} />

          <div>
            <label className="block text-sm font-medium text-ink mb-1">Article text</label>
            <EditorToolbar format={format} />
            <div ref={editorRef} contentEditable suppressContentEditableWarning className="w-full min-h-[420px] border border-sandDark rounded-lg px-5 py-4 bg-surface prose prose-lg" />
          </div>

          <div className="flex gap-3">
            <button onClick={() => handleSave(true)} disabled={saving} className="flex-1 bg-teal text-white py-3 rounded-lg font-medium hover:bg-tealDark transition">
              {saving ? "Saving..." : "Publish Article"}
            </button>
            <button onClick={() => handleSave(false)} disabled={saving} className="flex-1 border border-tealDark text-tealDark py-3 rounded-lg font-medium hover:bg-sandDark transition">
              {saving ? "Saving..." : "Save Draft"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
