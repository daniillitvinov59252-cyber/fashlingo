import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { colorForId } from "../lib/tileColors";
import { HeartIcon, HeartFilledIcon } from "./FeatureIcons";

export default function ArticleCard({ article, isAdmin, onDeleted, tilePattern, size = "normal", user, isFavorited, onToggleFavorite }) {
  const router = useRouter();
  const cardRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleDelete = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm(`Delete "${article.title}"? This cannot be undone.`)) return;
    await supabase.from("articles").delete().eq("id", article.id);
    if (onDeleted) onDeleted(article.id);
  };

  const handleEdit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    router.push(`/edit-article/${article.id}`);
  };

  const handleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      router.push("/login");
      return;
    }
    if (onToggleFavorite) onToggleFavorite(article.id, isFavorited);
  };

  const bgColor = article.tile_color || colorForId(article.id);
  const imgHeight = size === "large" ? "h-64 sm:h-80" : "h-48";

  return (
    <div
      ref={cardRef}
      className={`relative group transition-all duration-700 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      }`}
    >
      <Link href={`/articles/${article.id}`} className="block">
        <div className="relative rounded-2xl overflow-hidden shadow-sm transition-shadow duration-300 group-hover:shadow-xl" style={{ backgroundColor: bgColor }}>
          {tilePattern && (
            <div
              className="absolute inset-0 opacity-20 pointer-events-none"
              style={{ backgroundImage: `url(${tilePattern})`, backgroundRepeat: "repeat", backgroundSize: "80px" }}
            />
          )}
          <div className="relative p-4">
            <div className="overflow-hidden rounded-xl mb-3">
              {article.image_url ? (
                <img
                  src={article.image_url}
                  alt={article.title}
                  className={`w-full ${imgHeight} object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]`}
                />
              ) : (
                <div className={`w-full ${imgHeight} bg-surface/60`} />
              )}
            </div>
            <div className="bg-surface rounded-lg px-3 py-2 shadow-sm">
              <p className="text-xs text-teal font-semibold mb-1 tracking-wide uppercase">{article.category} · {article.level}</p>
              <h3 className="font-serif text-lg text-ink mb-1">{article.title}</h3>
              <div className="flex items-center justify-between">
                <span className="text-sm text-tealDark inline-flex items-center gap-1">
                  Read Article
                  <span className="inline-block transition-transform duration-300 group-hover:-rotate-45">→</span>
                </span>
                <span className="text-xs text-secondary">{article.views || 0} views</span>
              </div>
            </div>
          </div>
        </div>
      </Link>

      <div className="absolute top-6 right-6 flex gap-2">
        <button
          onClick={handleFavorite}
          className="bg-surface w-8 h-8 rounded-full shadow flex items-center justify-center text-teal opacity-0 group-hover:opacity-100 transition"
          title={isFavorited ? "Remove from favorites" : "Add to favorites"}
        >
          {isFavorited ? <HeartFilledIcon className="w-4 h-4" /> : <HeartIcon className="w-4 h-4" />}
        </button>
        {isAdmin && (
          <>
            <button onClick={handleEdit} className="bg-surface text-tealDark text-xs px-2 rounded shadow opacity-0 group-hover:opacity-100 transition">Edit</button>
            <button onClick={handleDelete} className="bg-surface text-red-500 text-xs px-2 rounded shadow opacity-0 group-hover:opacity-100 transition">Delete</button>
          </>
        )}
      </div>
    </div>
  );
}
