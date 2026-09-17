import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Navbar from "../components/Navbar";
import ImageUploader from "../components/ImageUploader";
import { supabase } from "../lib/supabaseClient";

export default function Settings() {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [pinterest, setPinterest] = useState("");
  const [tiktok, setTiktok] = useState("");
  const [sidebarImage, setSidebarImage] = useState("");
  const [tilePattern, setTilePattern] = useState("");
  const [sidebarPattern, setSidebarPattern] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) { router.push("/login"); return; }
      const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", data.user.id).single();
      if (!profile?.is_admin) { setChecking(false); return; }
      setIsAdmin(true);

      const { data: settings } = await supabase.from("site_settings").select("*").eq("id", 1).single();
      if (settings) {
        setPinterest(settings.pinterest_url || "");
        setTiktok(settings.tiktok_url || "");
        setSidebarImage(settings.sidebar_image_url || "");
        setTilePattern(settings.tile_pattern_url || "");
        setSidebarPattern(settings.sidebar_pattern_url || "");
      }
      setChecking(false);
    };
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await supabase.from("site_settings").update({
      pinterest_url: pinterest,
      tiktok_url: tiktok,
      sidebar_image_url: sidebarImage,
      tile_pattern_url: tilePattern,
      sidebar_pattern_url: sidebarPattern,
    }).eq("id", 1);
    setSaving(false);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  if (checking) return (<div className="min-h-screen bg-sand"><Navbar /><p className="text-center mt-16 text-secondary">Loading...</p></div>);
  if (!isAdmin) return (<div className="min-h-screen bg-sand"><Navbar /><p className="text-center mt-16 text-secondary">Access denied. This page is for admins only.</p></div>);

  return (
    <div className="min-h-screen bg-sand">
      <Head><title>Site Settings — FashLingo</title></Head>
      <Navbar />
      <div className="max-w-lg mx-auto px-6 py-12">
        <h1 className="text-4xl font-serif font-bold text-tealDark mb-8">Site Settings</h1>
        {success && <div className="bg-teal/10 border border-teal text-tealDark px-4 py-3 rounded-lg mb-6">✓ Saved!</div>}
        <div className="flex flex-col gap-5">
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Pinterest link</label>
            <input value={pinterest} onChange={(e) => setPinterest(e.target.value)} className="w-full border border-sandDark rounded-lg px-4 py-2 bg-surface" placeholder="https://pinterest.com/yourprofile" />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink mb-1">TikTok link</label>
            <input value={tiktok} onChange={(e) => setTiktok(e.target.value)} className="w-full border border-sandDark rounded-lg px-4 py-2 bg-surface" placeholder="https://tiktok.com/@yourprofile" />
          </div>
          <ImageUploader value={sidebarImage} onChange={setSidebarImage} label="Homepage banner image" />
          <ImageUploader value={tilePattern} onChange={setTilePattern} label="Article card tile pattern (small repeating image)" />
          <ImageUploader value={sidebarPattern} onChange={setSidebarPattern} label="Sidebar texture pattern (small repeating image)" />
          <button onClick={handleSave} disabled={saving} className="bg-teal text-white py-3 rounded-lg font-medium hover:bg-tealDark transition">
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </div>
    </div>
  );
}
