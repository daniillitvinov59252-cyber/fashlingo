import { useEffect, useState } from "react";
import Link from "next/link";
import Head from "next/head";
import Navbar from "../components/Navbar";
import { supabase } from "../lib/supabaseClient";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from("articles")
        .select("category, image_url, created_at")
        .eq("published", true)
        .order("created_at", { ascending: false });
      const map = {};
      (data || []).forEach((a) => {
        if (!a.category) return;
        if (!map[a.category]) map[a.category] = a.image_url;
      });
      setCategories(Object.entries(map));
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-sand">
      <Head>
        <title>Explore Categories — FashLingo</title>
        <meta name="description" content="Explore FashLingo articles by category — trends, style, culture, beauty and more." />
      </Head>
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-serif text-tealDark mb-2">Explore Fashion</h1>
        <p className="text-secondary mb-10">Each category has its own mood — pick what speaks to you.</p>
        {loading && <p className="text-secondary">Loading...</p>}
        {!loading && categories.length === 0 && <p className="text-secondary">No categories yet — articles will appear here once published.</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {categories.map(([name, image], i) => (
            <Link
              key={name}
              href={`/articles?category=${encodeURIComponent(name)}`}
              className={`group relative rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300 ${i === 0 ? "sm:col-span-2 h-72" : "h-56"}`}
            >
              {image ? (
                <img src={image} alt={name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              ) : (
                <div className="absolute inset-0 bg-sandDark" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
              <div className="absolute bottom-0 left-0 p-6">
                <h2 className="text-2xl font-serif text-white uppercase tracking-wide">{name}</h2>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
