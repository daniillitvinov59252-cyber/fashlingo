import { useEffect, useState } from "react";
import Link from "next/link";
import Head from "next/head";
import ArticleCard from "../components/ArticleCard";
import { PinterestIcon, TiktokIcon } from "../components/SocialIcons";
import { BookIcon, ChatIcon, TagIcon, SparkleIcon, FrameIcon, HeartIcon, InfoIcon } from "../components/FeatureIcons";
import { supabase } from "../lib/supabaseClient";

const FEATURES = [
  { Icon: BookIcon, title: "Helpful Articles", desc: "Fresh reads on fashion, style and trends" },
  { Icon: ChatIcon, title: "Learn Language", desc: "New words and phrases in every text" },
  { Icon: TagIcon, title: "Categories", desc: "Easy navigation by topic and interest" },
  { Icon: SparkleIcon, title: "Inspiration", desc: "Moodboards and ideas for your style" },
  { Icon: FrameIcon, title: "Beautiful Design", desc: "Minimal and aesthetic interface" },
  { Icon: HeartIcon, title: "For You", desc: "Save favorites and build your collection" },
];

export default function Home() {
  const [articles, setArticles] = useState([]);
  const [settings, setSettings] = useState({});
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [tilePattern, setTilePattern] = useState("");
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    supabase.from("articles").select("*").eq("published", true).order("created_at", { ascending: false }).limit(6)
      .then(({ data }) => setArticles(data || []));

    supabase.from("site_settings").select("*").eq("id", 1).single()
      .then(({ data }) => {
        if (data) { setSettings(data); setTilePattern(data.tile_pattern_url || ""); }
        setSettingsLoaded(true);
      });

    const loadUser = async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", currentUser.id).single();
        setIsAdmin(profile?.is_admin || false);
        const { data: favs } = await supabase.from("favorites").select("article_id").eq("user_id", currentUser.id);
        setFavoriteIds(new Set((favs || []).map((f) => f.article_id)));
      } else {
        setIsAdmin(false);
        setFavoriteIds(new Set());
      }
    };
    supabase.auth.getUser().then(({ data }) => loadUser(data.user));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      loadUser(session?.user ?? null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.reload();
  };

  const toggleFavorite = async (articleId, isFav) => {
    if (isFav) {
      await supabase.from("favorites").delete().eq("user_id", user.id).eq("article_id", articleId);
      setFavoriteIds((prev) => { const next = new Set(prev); next.delete(articleId); return next; });
    } else {
      await supabase.from("favorites").insert({ user_id: user.id, article_id: articleId });
      setFavoriteIds((prev) => new Set(prev).add(articleId));
    }
  };

  const removeDeleted = (id) => setArticles((prev) => prev.filter((a) => a.id !== id));

  const heroImage = settings.sidebar_image_url ||
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1600";

  const navLinks = (
    <>
      <Link href="/articles" onClick={() => setMenuOpen(false)}>Articles</Link>
      <Link href="/categories" onClick={() => setMenuOpen(false)}>Categories</Link>
      <Link href="/about" onClick={() => setMenuOpen(false)}>About</Link>
      {user ? (
        <>
          <Link href="/dictionary" onClick={() => setMenuOpen(false)}>My Dictionary</Link>
          <Link href="/favorites" onClick={() => setMenuOpen(false)}>Favorites</Link>
          <Link href="/profile" onClick={() => setMenuOpen(false)}>Profile</Link>
          {isAdmin && <Link href="/add-article" onClick={() => setMenuOpen(false)}>Add Article</Link>}
          {isAdmin && <Link href="/drafts" onClick={() => setMenuOpen(false)}>Drafts</Link>}
          {isAdmin && <Link href="/settings" onClick={() => setMenuOpen(false)}>Settings</Link>}
          <button onClick={handleLogout} className="text-tealDark underline text-left">Log out</button>
        </>
      ) : (
        <>
          <Link href="/login" onClick={() => setMenuOpen(false)}>Log in</Link>
          <Link href="/signup" onClick={() => setMenuOpen(false)} className="bg-teal text-white px-4 py-2 rounded-lg hover:bg-tealDark transition inline-block w-fit">
            Sign up
          </Link>
        </>
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-sand flex">
      <Head>
        <title>FashLingo — Read Fashion. Learn Fluently.</title>
        <meta name="description" content="FashLingo is a space where fashion meets language. Read articles about style and trends, learn new English words, and build your personal dictionary." />
        <meta property="og:title" content="FashLingo — Read Fashion. Learn Fluently." />
        <meta property="og:description" content="FashLingo is a space where fashion meets language. Read articles, learn new words, get inspired." />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>

      {/* Боковая полоса */}
      <aside className="hidden md:flex flex-col w-20 bg-teal text-white items-center py-6 gap-6">
        <Link
          href="/"
          className="w-11 h-11 rounded-full bg-surface/15 border border-surface/30 flex items-center justify-center font-serif text-lg"
          title="FashLingo"
        >
          FL
        </Link>

        <div
          className="flex-1 w-full rounded-full opacity-25 my-2"
          style={
            settings.sidebar_pattern_url
              ? { backgroundImage: `url(${settings.sidebar_pattern_url})`, backgroundRepeat: "repeat", backgroundSize: "40px" }
              : { background: "repeating-linear-gradient(to bottom, rgba(255,255,255,0.4) 0, rgba(255,255,255,0.4) 2px, transparent 2px, transparent 14px)" }
          }
        />

        <div className="flex flex-col items-center gap-5">
          {settings.pinterest_url && (
            <a href={settings.pinterest_url} target="_blank" rel="noreferrer" className="hover:opacity-70">
              <PinterestIcon className="w-6 h-6" />
            </a>
          )}
          {settings.tiktok_url && (
            <a href={settings.tiktok_url} target="_blank" rel="noreferrer" className="hover:opacity-70">
              <TiktokIcon className="w-6 h-6" />
            </a>
          )}
          <Link href="/about" title="About FashLingo" className="hover:opacity-70">
            <InfoIcon className="w-6 h-6" />
          </Link>
        </div>
      </aside>

      <div className="flex-1">
        <nav className="relative flex items-center justify-between px-6 sm:px-8 py-6">
          <span className="text-2xl font-serif font-bold text-tealDark">FashLingo</span>
          <div className="hidden md:flex items-center gap-6 text-sm text-ink font-medium">{navLinks}</div>
          <button onClick={() => setMenuOpen((v) => !v)} className="md:hidden flex flex-col gap-1.5 p-2" aria-label="Menu">
            <span className="w-6 h-0.5 bg-ink"></span>
            <span className="w-6 h-0.5 bg-ink"></span>
            <span className="w-6 h-0.5 bg-ink"></span>
          </button>
          {menuOpen && (
            <div className="absolute top-full left-0 right-0 bg-surface shadow-md flex flex-col gap-4 px-6 py-6 md:hidden z-50">
              {navLinks}
              <div className="flex gap-4 pt-2 border-t border-sandDark items-center">
                {settings.pinterest_url && (
                  <a href={settings.pinterest_url} target="_blank" rel="noreferrer" className="text-tealDark"><PinterestIcon className="w-6 h-6" /></a>
                )}
                {settings.tiktok_url && (
                  <a href={settings.tiktok_url} target="_blank" rel="noreferrer" className="text-tealDark"><TiktokIcon className="w-6 h-6" /></a>
                )}
              </div>
            </div>
          )}
        </nav>

        {/* Полноширинная картинка с плавным переходом в фон */}
        <section className="relative w-full h-[50vh] min-h-[340px] overflow-hidden">
          {settingsLoaded ? (
            <img src={heroImage} alt="FashLingo" className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0 bg-sandDark" />
          )}
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(to right, var(--sand) 0%, rgba(var(--sand-rgb),0.95) 20%, rgba(var(--sand-rgb),0.55) 45%, rgba(var(--sand-rgb),0.15) 70%, rgba(var(--sand-rgb),0) 100%)" }}
          />
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(to top, var(--sand) 0%, rgba(var(--sand-rgb),0.4) 20%, rgba(var(--sand-rgb),0) 45%)" }}
          />
          <div
            className="absolute inset-0 hidden md:block"
            style={{ background: "radial-gradient(ellipse 700px 420px at center, rgba(var(--sand-rgb),0.9) 0%, rgba(var(--sand-rgb),0.5) 45%, rgba(var(--sand-rgb),0) 75%)" }}
          />
          <div className="relative h-full flex flex-col justify-center px-6 sm:px-12 max-w-xl md:mx-auto md:text-center md:max-w-2xl">
            <h1 className="text-4xl sm:text-5xl font-serif font-bold text-tealDark mb-4">
              Read Fashion. Learn Fluently.
            </h1>
            <p className="text-ink text-lg mb-6">
              FashLingo is a space where fashion meets language. Read articles,
              learn new words, and get inspired every day.
            </p>
            <div className="flex gap-4 md:justify-center">
              {user ? (
                <Link href="/dictionary" className="bg-teal text-white px-6 py-3 rounded-lg font-medium hover:bg-tealDark transition">My Dictionary</Link>
              ) : (
                <Link href="/signup" className="bg-teal text-white px-6 py-3 rounded-lg font-medium hover:bg-tealDark transition">Sign up</Link>
              )}
              <Link href="/articles" className="border border-tealDark text-tealDark px-6 py-3 rounded-lg font-medium hover:bg-sandDark transition">Start reading</Link>
            </div>
          </div>
        </section>

        {/* Иконки-фичи — полностью баклажановые (значок и текст) */}
        <section className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6 px-6 sm:px-8 py-12 bg-surface/40 max-w-6xl mx-auto rounded-2xl mt-8">
          {FEATURES.map((f) => (
            <div key={f.title} className="text-left group cursor-default">
              <f.Icon className="w-7 h-7 mb-3 text-teal transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" />
              <p className="font-serif text-teal text-base mb-1">{f.title}</p>
              <p className="text-xs text-secondary leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </section>

        {/* Сетка последних статей */}
        <section className="px-6 sm:px-8 py-16 max-w-6xl mx-auto">
          <h2 className="text-3xl font-serif font-bold text-tealDark mb-8">Latest Articles</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {articles.map((article, i) => (
              <div key={article.id} className={i === 0 ? "sm:col-span-2" : ""}>
                <ArticleCard
                  article={article}
                  isAdmin={isAdmin}
                  onDeleted={removeDeleted}
                  tilePattern={tilePattern}
                  size={i === 0 ? "large" : "normal"}
                  user={user}
                  isFavorited={favoriteIds.has(article.id)}
                  onToggleFavorite={toggleFavorite}
                />
              </div>
            ))}
          </div>
          {articles.length === 0 && <p className="text-secondary">No articles yet — check back soon!</p>}
          <div className="text-center mt-10">
            <Link href="/articles" className="bg-tealDark text-white px-6 py-3 rounded-lg font-medium hover:bg-teal transition">
              All Articles
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
