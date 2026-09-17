import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Navbar from "../../components/Navbar";
import ArticleCard from "../../components/ArticleCard";
import { supabase } from "../../lib/supabaseClient";

const LEVELS = ["A1", "A2", "B1", "B2", "C1"];

export default function ArticlesList() {
  const router = useRouter();
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [tilePattern, setTilePattern] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [user, setUser] = useState(null);
  const [favoriteIds, setFavoriteIds] = useState(new Set());

  useEffect(() => {
    if (router.query.category) setCategoryFilter(router.query.category);
  }, [router.query.category]);

  useEffect(() => {
    const loadArticles = async () => {
      setLoading(true);
      let query = supabase.from("articles").select("*").eq("published", true);
      if (categoryFilter) query = query.eq("category", categoryFilter);
      if (levelFilter) query = query.eq("level", levelFilter);
      query = sortBy === "popular"
        ? query.order("views", { ascending: false })
        : query.order("created_at", { ascending: false });
      const { data } = await query;
      setArticles(data || []);
      setLoading(false);
    };
    loadArticles();
  }, [categoryFilter, levelFilter, sortBy]);

  useEffect(() => {
    supabase.from("articles").select("category").then(({ data }) => {
      const unique = [...new Set((data || []).map((a) => a.category).filter(Boolean))];
      setCategories(unique);
    });
    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user) {
        setUser(data.user);
        const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", data.user.id).single();
        setIsAdmin(profile?.is_admin || false);
        const { data: favs } = await supabase.from("favorites").select("article_id").eq("user_id", data.user.id);
        setFavoriteIds(new Set((favs || []).map((f) => f.article_id)));
      }
    });
    supabase.from("site_settings").select("tile_pattern_url").eq("id", 1).single()
      .then(({ data }) => { if (data?.tile_pattern_url) setTilePattern(data.tile_pattern_url); });
  }, []);

  const removeDeleted = (id) => setArticles((prev) => prev.filter((a) => a.id !== id));

  const toggleFavorite = async (articleId, isFav) => {
    if (isFav) {
      await supabase.from("favorites").delete().eq("user_id", user.id).eq("article_id", articleId);
      setFavoriteIds((prev) => { const next = new Set(prev); next.delete(articleId); return next; });
    } else {
      await supabase.from("favorites").insert({ user_id: user.id, article_id: articleId });
      setFavoriteIds((prev) => new Set(prev).add(articleId));
    }
  };

  return (
    <div className="min-h-screen bg-sand">
      <Head>
        <title>Articles — FashLingo</title>
        <meta name="description" content="Browse fashion and style articles on FashLingo, filter by category and English level, and learn new words as you read." />
      </Head>
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-serif font-bold text-tealDark mb-8">Articles</h1>
        <div className="flex flex-wrap gap-4 mb-8">
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="border border-sandDark rounded-lg px-4 py-2 bg-surface">
            <option value="">All categories</option>
            {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
          </select>
          <select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)} className="border border-sandDark rounded-lg px-4 py-2 bg-surface">
            <option value="">All levels</option>
            {LEVELS.map((lvl) => <option key={lvl} value={lvl}>{lvl}</option>)}
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="border border-sandDark rounded-lg px-4 py-2 bg-surface">
            <option value="newest">Newest first</option>
            <option value="popular">Most popular</option>
          </select>
        </div>
        {loading && <p className="text-secondary">Loading...</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {articles.map((article, i) => {
            const isLarge = i % 4 === 0;
            return (
              <div key={article.id} className={isLarge ? "sm:col-span-2" : ""}>
                <ArticleCard
                  article={article}
                  isAdmin={isAdmin}
                  onDeleted={removeDeleted}
                  tilePattern={tilePattern}
                  size={isLarge ? "large" : "normal"}
                  user={user}
                  isFavorited={favoriteIds.has(article.id)}
                  onToggleFavorite={toggleFavorite}
                />
              </div>
            );
          })}
        </div>
        {!loading && articles.length === 0 && <p className="text-secondary">No articles match these filters.</p>}
      </div>
    </div>
  );
}
