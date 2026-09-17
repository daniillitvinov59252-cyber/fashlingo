import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Navbar from "../components/Navbar";
import { supabase } from "../lib/supabaseClient";

export default function Dictionary() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ word: "", translation: "", transcription: "", category: "" });
  const [categoryFilter, setCategoryFilter] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) { router.push("/login"); return; }
      setUser(data.user);
      loadWords(data.user.id);
    });
  }, []);

  const loadWords = async (userId) => {
    setLoading(true);
    const { data } = await supabase.from("saved_words").select("*").eq("user_id", userId).order("created_at", { ascending: false });
    setWords(data || []);
    setLoading(false);
  };

  const deleteWord = async (id) => {
    await supabase.from("saved_words").delete().eq("id", id);
    setWords((prev) => prev.filter((w) => w.id !== id));
  };

  const startEdit = (word) => {
    setEditingId(word.id);
    setEditForm({ word: word.word, translation: word.translation, transcription: word.transcription || "", category: word.category || "" });
  };

  const saveEdit = async (id) => {
    await supabase.from("saved_words").update({
      word: editForm.word,
      translation: editForm.translation,
      transcription: editForm.transcription,
      category: editForm.category || null,
    }).eq("id", id);
    setWords((prev) => prev.map((w) => (w.id === id ? { ...w, ...editForm } : w)));
    setEditingId(null);
  };

  if (!user) return null;

  const categories = [...new Set(words.map((w) => w.category).filter(Boolean))];
  const filteredWords = categoryFilter ? words.filter((w) => w.category === categoryFilter) : words;

  return (
    <div className="min-h-screen bg-sand">
      <Navbar />
      <div className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-serif font-bold text-tealDark mb-2">My Dictionary</h1>
        <p className="text-sm text-secondary mb-6">{words.length} word{words.length === 1 ? "" : "s"} saved</p>

        {categories.length > 0 && (
          <div className="mb-6">
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="border border-sandDark rounded-lg px-4 py-2 bg-surface mb-3">
              <option value="">All categories ({words.length})</option>
              {categories.map((cat) => {
                const count = words.filter((w) => w.category === cat).length;
                return <option key={cat} value={cat}>{cat} ({count})</option>;
              })}
            </select>
          </div>
        )}

        {loading && <p className="text-secondary">Loading...</p>}
        {!loading && words.length === 0 && <p className="text-secondary">No words saved yet. Go to an article and select a word to translate!</p>}

        <div className="flex flex-col gap-3">
          {filteredWords.map((w) => (
            <div key={w.id} className="bg-surface rounded-lg p-4 shadow-sm">
              {editingId === w.id ? (
                <div className="flex flex-col gap-2">
                  <input value={editForm.word} onChange={(e) => setEditForm({ ...editForm, word: e.target.value })} className="border border-sandDark rounded px-3 py-1" placeholder="Word" />
                  <input value={editForm.transcription} onChange={(e) => setEditForm({ ...editForm, transcription: e.target.value })} className="border border-sandDark rounded px-3 py-1" placeholder="Transcription" />
                  <input value={editForm.translation} onChange={(e) => setEditForm({ ...editForm, translation: e.target.value })} className="border border-sandDark rounded px-3 py-1" placeholder="Translation" />
                  <input value={editForm.category} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })} className="border border-sandDark rounded px-3 py-1" placeholder="Category (e.g. Sport, Food, Transport)" />
                  <div className="flex gap-2 mt-1">
                    <button onClick={() => saveEdit(w.id)} className="bg-teal text-white px-3 py-1 rounded text-sm">Save</button>
                    <button onClick={() => setEditingId(null)} className="text-secondary px-3 py-1 text-sm">Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-serif font-bold text-lg text-ink">{w.word}</p>
                    {w.transcription && <p className="text-sm text-secondary">{w.transcription}</p>}
                    <p className="text-teal">{w.translation}</p>
                    {w.category ? (
                      <span className="inline-block mt-1 text-xs bg-sandDark text-ink px-2 py-0.5 rounded-full">{w.category}</span>
                    ) : (
                      <span className="inline-block mt-1 text-xs text-secondary">Uncategorized</span>
                    )}
                  </div>
                  <div className="flex gap-3 text-sm">
                    <button onClick={() => startEdit(w)} className="text-tealDark underline">Edit</button>
                    <button onClick={() => deleteWord(w.id)} className="text-red-500 underline">Delete</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
