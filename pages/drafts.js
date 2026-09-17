import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Head from "next/head";
import Navbar from "../components/Navbar";
import { supabase } from "../lib/supabaseClient";

export default function Drafts() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [drafts, setDrafts] = useState([]);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) { router.push("/login"); return; }
      const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", data.user.id).single();
      if (!profile?.is_admin) { setChecking(false); return; }
      setIsAdmin(true);
      const { data: articles } = await supabase.from("articles").select("*").eq("published", false).order("created_at", { ascending: false });
      setDrafts(articles || []);
      setChecking(false);
    };
    load();
  }, []);

  const publishNow = async (id) => {
    await supabase.from("articles").update({ published: true }).eq("id", id);
    setDrafts((prev) => prev.filter((d) => d.id !== id));
  };

  const deleteDraft = async (id) => {
    if (!confirm("Delete this draft permanently?")) return;
    await supabase.from("articles").delete().eq("id", id);
    setDrafts((prev) => prev.filter((d) => d.id !== id));
  };

  if (checking) return (<div className="min-h-screen bg-sand"><Navbar /><p className="text-center mt-16 text-secondary">Loading...</p></div>);
  if (!isAdmin) return (<div className="min-h-screen bg-sand"><Navbar /><p className="text-center mt-16 text-secondary">Access denied. This page is for admins only.</p></div>);

  return (
    <div className="min-h-screen bg-sand">
      <Head><title>Drafts — FashLingo</title></Head>
      <Navbar />
      <div className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-serif font-bold text-tealDark mb-8">Drafts</h1>
        {drafts.length === 0 && <p className="text-secondary">No drafts — everything is published!</p>}
        <div className="flex flex-col gap-3">
          {drafts.map((d) => (
            <div key={d.id} className="bg-surface rounded-lg p-4 shadow-sm flex items-center justify-between">
              <div>
                <p className="font-serif font-bold text-lg text-ink">{d.title || "Untitled"}</p>
                <p className="text-xs text-teal">{d.category} · {d.level}</p>
              </div>
              <div className="flex gap-3 text-sm">
                <Link href={`/edit-article/${d.id}`} className="text-tealDark underline">Continue editing</Link>
                <button onClick={() => publishNow(d.id)} className="text-teal underline">Publish</button>
                <button onClick={() => deleteDraft(d.id)} className="text-red-500 underline">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
