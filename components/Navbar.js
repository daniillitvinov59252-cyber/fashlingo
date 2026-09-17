import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabaseClient";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const loadUser = async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", currentUser.id).single();
        setIsAdmin(profile?.is_admin || false);
      } else {
        setIsAdmin(false);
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
    window.location.href = "/";
  };

  const links = user ? (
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
      <Link href="/signup" onClick={() => setMenuOpen(false)} className="bg-teal text-white px-4 py-2 rounded-lg hover:bg-tealDark transition inline-block">
        Sign up
      </Link>
    </>
  );

  return (
    <nav className="relative flex items-center justify-between px-6 sm:px-8 py-5 bg-sand">
      <Link href="/" className="text-2xl font-serif font-bold text-tealDark">FashLingo</Link>

      <div className="hidden md:flex items-center gap-6 text-ink font-medium">
        <Link href="/articles">Articles</Link>
        <Link href="/categories">Categories</Link>
        <Link href="/about">About</Link>
        {links}
      </div>

      <button onClick={() => setMenuOpen((v) => !v)} className="md:hidden flex flex-col gap-1.5 p-2" aria-label="Menu">
        <span className="w-6 h-0.5 bg-ink"></span>
        <span className="w-6 h-0.5 bg-ink"></span>
        <span className="w-6 h-0.5 bg-ink"></span>
      </button>

      {menuOpen && (
        <div className="absolute top-full left-0 right-0 bg-surface shadow-md flex flex-col gap-4 px-6 py-6 md:hidden z-50">
          <Link href="/articles" onClick={() => setMenuOpen(false)}>Articles</Link>
          <Link href="/categories" onClick={() => setMenuOpen(false)}>Categories</Link>
          <Link href="/about" onClick={() => setMenuOpen(false)}>About</Link>
          {links}
        </div>
      )}
    </nav>
  );
}
