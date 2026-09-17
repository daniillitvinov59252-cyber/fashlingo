import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Head from "next/head";
import Navbar from "../../components/Navbar";
import ArticleCard from "../../components/ArticleCard";
import { HeartIcon, HeartFilledIcon } from "../../components/FeatureIcons";
import { supabase } from "../../lib/supabaseClient";

export default function ArticlePage() {
  const router = useRouter();
  const { id } = router.query;

  const [article, setArticle] = useState(null);
  const [user, setUser] = useState(null);
  const [preferredLanguage, setPreferredLanguage] = useState("ru");
  const [popup, setPopup] = useState(null);
  const [relatedArticles, setRelatedArticles] = useState([]);
  const [tilePattern, setTilePattern] = useState("");
  const [isFavorited, setIsFavorited] = useState(false);
  const [vocabOpen, setVocabOpen] = useState(false);
  const contentRef = useRef(null);
  const lastSelectedText = useRef("");

  const [pageUrl, setPageUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    supabase.from("articles").select("*").eq("id", id).single().then(({ data }) => setArticle(data));
    supabase.rpc("increment_article_views", { article_id: id });
  }, [id]);

  useEffect(() => {
    supabase.from("site_settings").select("tile_pattern_url").eq("id", 1).single()
      .then(({ data }) => { if (data?.tile_pattern_url) setTilePattern(data.tile_pattern_url); });
  }, []);

  useEffect(() => {
    if (!article) return;
    supabase.from("articles").select("*")
      .eq("published", true)
      .eq("category", article.category)
      .neq("id", article.id)
      .limit(3)
      .then(({ data }) => setRelatedArticles(data || []));
  }, [article]);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      setUser(data.user);
      if (data.user) {
        const { data: profile } = await supabase.from("profiles").select("preferred_language").eq("id", data.user.id).single();
        if (profile) setPreferredLanguage(profile.preferred_language);
        if (id) {
          const { data: fav } = await supabase.from("favorites").select("id").eq("user_id", data.user.id).eq("article_id", id).maybeSingle();
          setIsFavorited(!!fav);
        }
      }
    });
  }, [id]);

  useEffect(() => {
    if (typeof window !== "undefined") setPageUrl(window.location.href);
  }, [id]);

  const readingTime = article
    ? Math.max(1, Math.ceil(article.content.replace(/<[^>]+>/g, " ").trim().split(/\s+/).length / 200))
    : 1;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(pageUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleFavorite = async () => {
    if (!user) { router.push("/login"); return; }
    if (isFavorited) {
      await supabase.from("favorites").delete().eq("user_id", user.id).eq("article_id", id);
      setIsFavorited(false);
    } else {
      await supabase.from("favorites").insert({ user_id: user.id, article_id: id });
      setIsFavorited(true);
    }
  };

  const processSelection = () => {
    const selection = window.getSelection();
    const text = selection.toString().trim();
    if (!text || text.length > 100) return;
    if (text === lastSelectedText.current) return;
    if (!contentRef.current || !selection.anchorNode || !contentRef.current.contains(selection.anchorNode)) return;

    lastSelectedText.current = text;
    const range = selection.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    setPopup({
      text,
      x: rect.left + rect.width / 2 + window.scrollX,
      y: rect.top + window.scrollY,
      translation: null,
      transcription: null,
      loading: true,
      saved: false,
    });
    translateText(text);
    if (!text.includes(" ")) fetchTranscription(text);
  };

  const handleMouseUp = () => processSelection();

  useEffect(() => {
    let timeout;
    const handleSelectionChange = () => {
      clearTimeout(timeout);
      timeout = setTimeout(processSelection, 400);
    };
    document.addEventListener("selectionchange", handleSelectionChange);
    return () => {
      document.removeEventListener("selectionchange", handleSelectionChange);
      clearTimeout(timeout);
    };
  }, [preferredLanguage]);

  const translateText = async (text) => {
    try {
      const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${preferredLanguage}`);
      const data = await res.json();
      const translation = data?.responseData?.translatedText || "Translation unavailable";
      setPopup((prev) => (prev ? { ...prev, translation, loading: false } : null));
    } catch (err) {
      setPopup((prev) => (prev ? { ...prev, translation: "Translation error", loading: false } : null));
    }
  };

  const fetchTranscription = async (word) => {
    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
      if (!res.ok) return;
      const data = await res.json();
      const phonetic = data?.[0]?.phonetic || data?.[0]?.phonetics?.find((p) => p.text)?.text || null;
      if (phonetic) setPopup((prev) => (prev ? { ...prev, transcription: phonetic } : null));
    } catch (err) {}
  };

  const saveWord = async () => {
    if (!user) { router.push("/signup"); return; }
    if (!popup) return;
    await supabase.from("saved_words").insert({
      user_id: user.id,
      word: popup.text,
      translation: popup.translation,
      transcription: popup.transcription,
      target_language: preferredLanguage,
      source_article_id: id,
    });
    setPopup((prev) => (prev ? { ...prev, saved: true } : null));
  };

  if (!article) {
    return (
      <div className="min-h-screen bg-sand">
        <Navbar />
        <p className="text-center mt-16 text-secondary">Loading article...</p>
      </div>
    );
  }

  const vocabulary = Array.isArray(article.key_vocabulary) ? article.key_vocabulary : [];

  return (
    <div className="min-h-screen bg-sand relative">
      <Head>
        <title>{article.title} — FashLingo</title>
        <meta name="description" content={`${article.category} article on FashLingo — ${article.title}. Read and learn new English words as you go.`} />
        <meta property="og:title" content={`${article.title} — FashLingo`} />
        <meta property="og:description" content={`${article.category} · ${article.level} — read on FashLingo`} />
        <meta property="og:type" content="article" />
        {article.image_url && <meta property="og:image" content={article.image_url} />}
        <meta name="twitter:card" content="summary_large_image" />
      </Head>
      <Navbar />

      <div className="max-w-5xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Основной текст статьи */}
        <article className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <Link href="/articles" className="inline-flex items-center gap-2 text-tealDark text-sm hover:underline">
              ← Back to Articles
            </Link>
            <button onClick={toggleFavorite} className="flex items-center gap-1.5 text-sm text-teal" title={isFavorited ? "Remove from favorites" : "Add to favorites"}>
              {isFavorited ? <HeartFilledIcon className="w-5 h-5" /> : <HeartIcon className="w-5 h-5" />}
              {isFavorited ? "Saved" : "Save"}
            </button>
          </div>

          {article.image_url && <img src={article.image_url} alt={article.title} className="w-full h-64 object-cover rounded-xl mb-6" />}
          <p className="text-teal font-medium mb-2">{article.category} · Level {article.level} · {readingTime} min read · {(article.views || 0) + 1} views</p>
          <h1 className="text-4xl font-serif font-bold text-ink mb-6">{article.title}</h1>
          <p className="text-sm text-secondary mb-6 bg-surface inline-block px-4 py-2 rounded-lg">
            💡 Select any word or phrase to see its translation
          </p>

          <div
            ref={contentRef}
            onMouseUp={handleMouseUp}
            className="article-content prose prose-lg text-ink leading-relaxed select-text"
            dangerouslySetInnerHTML={{ __html: article.content }}
          />

          {/* Ключевая лексика — сворачивающаяся панель на телефоне */}
          {vocabulary.length > 0 && (
            <div className="lg:hidden mt-8 border border-sandDark rounded-xl overflow-hidden">
              <button
                onClick={() => setVocabOpen((v) => !v)}
                className="w-full flex items-center justify-between px-4 py-3 bg-surface font-serif text-ink"
              >
                Key Vocabulary ({vocabulary.length})
                <span className={`transition-transform ${vocabOpen ? "rotate-180" : ""}`}>▾</span>
              </button>
              {vocabOpen && (
                <div className="px-4 py-3 flex flex-col gap-2">
                  {vocabulary.map((v, i) => (
                    <div key={i} className="flex items-center justify-between text-sm border-b border-sandDark/60 pb-2 last:border-0">
                      <span className="font-medium text-ink">{v.word}</span>
                      <span className="text-teal">{v.translation}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="mt-10 pt-6 border-t border-sandDark">
            <p className="text-sm text-secondary mb-3">Share this article</p>
            <div className="flex flex-wrap gap-3">
              <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(article.title)}`} target="_blank" rel="noreferrer" className="bg-surface px-4 py-2 rounded-lg text-sm text-ink hover:bg-sandDark transition">Twitter / X</a>
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`} target="_blank" rel="noreferrer" className="bg-surface px-4 py-2 rounded-lg text-sm text-ink hover:bg-sandDark transition">Facebook</a>
              <a href={`https://wa.me/?text=${encodeURIComponent(article.title + " " + pageUrl)}`} target="_blank" rel="noreferrer" className="bg-surface px-4 py-2 rounded-lg text-sm text-ink hover:bg-sandDark transition">WhatsApp</a>
              <button onClick={handleCopyLink} className="bg-surface px-4 py-2 rounded-lg text-sm text-ink hover:bg-sandDark transition">
                {copied ? "✓ Link copied!" : "Copy link"}
              </button>
            </div>
          </div>
        </article>

        {/* Ключевая лексика — постоянная колонка справа на ПК */}
        {vocabulary.length > 0 && (
          <aside className="hidden lg:block">
            <div className="sticky top-8 bg-surface rounded-xl p-5 border border-sandDark">
              <h3 className="font-serif text-lg text-ink mb-4">Key Vocabulary</h3>
              <div className="flex flex-col gap-3">
                {vocabulary.map((v, i) => (
                  <div key={i} className="text-sm border-b border-sandDark/60 pb-3 last:border-0">
                    <p className="font-medium text-ink">{v.word}</p>
                    <p className="text-teal">{v.translation}</p>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        )}
      </div>

      {relatedArticles.length > 0 && (
        <section className="max-w-4xl mx-auto px-6 pb-16">
          <h2 className="text-2xl font-serif font-bold text-tealDark mb-6">Read also</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {relatedArticles.map((a) => (
              <ArticleCard key={a.id} article={a} isAdmin={false} tilePattern={tilePattern} user={user} isFavorited={false} />
            ))}
          </div>
        </section>
      )}

      {popup && (
        <div className="absolute bg-surface shadow-lg rounded-lg p-4 z-50 w-64" style={{ left: popup.x - 128, top: popup.y - 10, transform: "translateY(-100%)" }}>
          <button onClick={() => { setPopup(null); lastSelectedText.current = ""; window.getSelection()?.removeAllRanges(); }} className="absolute top-1 right-2 text-secondary hover:text-ink">✕</button>
          <p className="font-medium text-ink mb-1">"{popup.text}"</p>
          {popup.transcription && <p className="text-sm text-secondary mb-1">{popup.transcription}</p>}
          {popup.loading ? (
            <p className="text-sm text-secondary">Translating...</p>
          ) : (
            <div className="flex items-center gap-2 mb-3">
              <p className="text-teal font-serif text-lg">{popup.translation}</p>
              <button onClick={() => navigator.clipboard.writeText(popup.translation)} title="Copy translation" className="text-secondary hover:text-ink text-sm">📋</button>
            </div>
          )}
          {!popup.loading && !popup.saved && (
            <button onClick={saveWord} className="w-full bg-teal text-white py-2 rounded-lg text-sm hover:bg-tealDark transition">
              {user ? "Add to dictionary" : "Log in to save"}
            </button>
          )}
          {popup.saved && <p className="text-sm text-tealDark font-medium">✓ Saved to dictionary</p>}
        </div>
      )}
    </div>
  );
}
