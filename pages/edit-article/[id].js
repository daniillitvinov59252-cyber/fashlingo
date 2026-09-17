import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Navbar from "../../components/Navbar";
import ImageUploader from "../../components/ImageUploader";
import EditorToolbar from "../../components/EditorToolbar";
import TileColorPicker from "../../components/TileColorPicker";
import KeyVocabularyEditor from "../../components/KeyVocabularyEditor";
import { TILE_COLORS } from "../../lib/tileColors";
import { supabase } from "../../lib/supabaseClient";

const LEVELS = ["A1", "A2", "B1", "B2", "C1"];

export default function EditArticle() {
  const router = useRouter();
  const { id } = router.query;

  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [level, setLevel] = useState("A1");
  const [imageUrl, setImageUrl] = useState("");
  const [tileColor, setTileColor] = useState(TILE_COLORS[0].value);
  const [vocabulary, setVocabulary] = useState([]);
  const [published, setPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const editorRef = useRef(null);
  const loadedContent = useRef(false);

  useEffect(() => {
    if (!id) return;
    const check = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) { router.push("/login"); return; }
      const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", data.user.id).single();
      if (!profile?.is_admin) { setChecking(false); return; }
      setIsAdmin(true);

      const { data: article } = await supabase.from("articles").select("*").eq("id", id).single();
      if (article) {
        setTitle(article.title);
        setCategory(article.category || "");
        setLevel(article.level || "A1");
        setImageUrl(article.image_url || "");
        setTileColor(article.tile_color || TILE_COLORS[0].value);
        setVocabulary(Array.isArray(article.key_vocabulary) ? article.key_vocabulary : []);
        setPublished(article.published !== false);
        setTimeout(() => {
          if (editorRef.current && !loadedContent.current) {
            editorRef.current.innerHTML = article.content || "";
            loadedContent.current = true;
          }
        }, 0);
      }
      setChecking(false);
    };
    check();
  }, [id]);

  const format = (command, value = null) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  const handleSave = async (publishState) => {
    if (!title.trim()) { alert("Please enter a title"); return; }
    setSaving(true);
    const content = editorRef.current?.innerHTML || "";
    await supabase.from("articles").update({
      title, content, category: category || "General", level,
      image_url: imageUrl || null, tile_color: tileColor,
      key_vocabulary: vocabulary.filter((v) => v.word && v.translation),
      published: publishState,
    }).eq("id", id);
    setPublished(publishState);
    setSaving(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2000);
  };

  const handleDelete = async () => {
    if (!confirm("Delete this article permanently?")) return;
    await supabase.from("articles").delete().eq("id", id);
    router.push("/articles");
  };

  if (checking) {
    return (<div className="min-h-screen bg-sand"><Navbar /><p className="text-center mt-16 text-secondary">Checking access...</p></div>);
  }
  if (!isAdmin) {
    return (<div className="min-h-screen bg-sand"><Navbar /><p className="text-center mt-16 text-secondary">Access denied. This page is for admins only.</p></div>);
  }

  return (
    <div className="min-h-screen bg-sand">
      <Head><title>Edit Article — FashLingo</title></Head>
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-serif font-bold text-tealDark mb-8">Edit Article</h1>
        {success && <div className="bg-teal/10 border border-teal text-tealDark px-4 py-3 rounded-lg mb-6">✓ Saved!</div>}

        <div className="flex flex-col gap-5">
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border border-sandDark rounded-lg px-4 py-2 bg-surface" />
          </div>
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-ink mb-1">Category</label>
              <input value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border border-sandDark rounded-lg px-4 py-2 bg-surface" />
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

          <p className="text-sm text-secondary">
            Status: <span className="font-medium text-ink">{published ? "Published" : "Draft"}</span>
          </p>
          <div className="flex gap-3">
            <button onClick={() => handleSave(true)} disabled={saving} className="flex-1 bg-teal text-white py-3 rounded-lg font-medium hover:bg-tealDark transition">
              {saving ? "Saving..." : "Save & Publish"}
            </button>
            <button onClick={() => handleSave(false)} disabled={saving} className="flex-1 border border-tealDark text-tealDark py-3 rounded-lg font-medium hover:bg-sandDark transition">
              {saving ? "Saving..." : "Save as Draft"}
            </button>
            <button onClick={handleDelete} className="px-6 py-3 rounded-lg font-medium border border-red-400 text-red-500 hover:bg-red-50 transition">
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
