import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Navbar from "../components/Navbar";
import ArticleCard from "../components/ArticleCard";
import { supabase } from "../lib/supabaseClient";

export default function Favorites() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tilePattern, setTilePattern] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { router.push("/login"); return; }
      setUser(data.user);
      const { data: favs } = await supabase
        .from("favorites")
        .select("article_id, articles(*)")
        .eq("user_id", data.user.id)
        .order("created_at", { ascending: false });
      setArticles((favs || []).map((f) => f.articles).filter(Boolean));
      setLoading(false);
    });
    supabase.from("site_settings").select("tile_pattern_url").eq("id", 1).single()
      .then(({ data }) => { if (data?.tile_pattern_url) setTilePattern(data.tile_pattern_url); });
  }, []);

  const removeFavorite = async (articleId) => {
    await supabase.from("favorites").delete().eq("user_id", user.id).eq("article_id", articleId);
    setArticles((prev) => prev.filter((a) => a.id !== articleId));
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-sand">
      <Head><title>My Favorites — FashLingo</title></Head>
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-serif font-bold text-tealDark mb-8">My Favorites</h1>
        {loading && <p className="text-secondary">Loading...</p>}
        {!loading && articles.length === 0 && <p className="text-secondary">No favorites yet — tap the heart on any article to save it here.</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {articles.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              isAdmin={false}
              tilePattern={tilePattern}
              user={user}
              isFavorited={true}
              onToggleFavorite={() => removeFavorite(article.id)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
