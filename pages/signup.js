import { useState } from "react";
import { useRouter } from "next/router";
import Navbar from "../components/Navbar";
import { supabase } from "../lib/supabaseClient";

const LANGUAGES = [
  { code: "ru", label: "Russian" },
  { code: "uk", label: "Ukrainian" },
  { code: "es", label: "Spanish" },
  { code: "de", label: "German" },
  { code: "fr", label: "French" },
];

export default function Signup() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [language, setLanguage] = useState("ru");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { data, error: signUpError } = await supabase.auth.signUp({ email, password });
    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }
    if (data.user) {
      await supabase.from("profiles").upsert({
        id: data.user.id,
        preferred_language: language,
        is_admin: false,
      });
    }
    setLoading(false);
    router.push("/articles");
  };

  return (
    <div className="min-h-screen bg-sand">
      <Navbar />
      <div className="max-w-md mx-auto mt-16 bg-surface p-8 rounded-xl shadow-sm">
        <h1 className="text-3xl font-serif font-bold text-tealDark mb-6">Sign up</h1>
        <form onSubmit={handleSignup} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Email</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border border-sandDark rounded-lg px-4 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Password</label>
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border border-sandDark rounded-lg px-4 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Translation language</label>
            <select value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full border border-sandDark rounded-lg px-4 py-2">
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>{lang.label}</option>
              ))}
            </select>
          </div>
          {error && <p className="text-red-600 text-sm">{error}</p>}
          <button type="submit" disabled={loading} className="bg-teal text-white py-3 rounded-lg font-medium hover:bg-tealDark transition">
            {loading ? "Creating account..." : "Sign up"}
          </button>
        </form>
      </div>
    </div>
  );
}
