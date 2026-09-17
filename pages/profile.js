import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Navbar from "../components/Navbar";
import { supabase } from "../lib/supabaseClient";

const LANGUAGES = [
  { code: "ru", label: "Russian" },
  { code: "uk", label: "Ukrainian" },
  { code: "es", label: "Spanish" },
  { code: "de", label: "German" },
  { code: "fr", label: "French" },
];

export default function Profile() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [language, setLanguage] = useState("ru");
  const [savingLang, setSavingLang] = useState(false);
  const [langSuccess, setLangSuccess] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) { router.push("/login"); return; }
      setUser(data.user);
      const { data: profile } = await supabase.from("profiles").select("preferred_language").eq("id", data.user.id).single();
      if (profile) setLanguage(profile.preferred_language);
    });
  }, []);

  const handleSaveLanguage = async () => {
    setSavingLang(true);
    await supabase.from("profiles").update({ preferred_language: language }).eq("id", user.id);
    setSavingLang(false);
    setLangSuccess(true);
    setTimeout(() => setLangSuccess(false), 2000);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError("");
    if (newPassword.length < 6) { setPasswordError("Password must be at least 6 characters"); return; }
    if (newPassword !== confirmPassword) { setPasswordError("Passwords don't match"); return; }
    setSavingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setSavingPassword(false);
    if (error) { setPasswordError(error.message); return; }
    setPasswordSuccess(true);
    setNewPassword(""); setConfirmPassword("");
    setTimeout(() => setPasswordSuccess(false), 2000);
  };

  const handleDeleteData = async () => {
    if (!confirm("This will permanently delete your saved words, favorites and profile, then sign you out. Continue?")) return;
    await supabase.from("saved_words").delete().eq("user_id", user.id);
    await supabase.from("favorites").delete().eq("user_id", user.id);
    await supabase.from("profiles").delete().eq("id", user.id);
    await supabase.auth.signOut();
    router.push("/");
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-sand">
      <Head><title>Profile — FashLingo</title></Head>
      <Navbar />
      <div className="max-w-md mx-auto px-6 py-12">
        <h1 className="text-4xl font-serif font-bold text-tealDark mb-8">Profile</h1>
        <p className="text-sm text-secondary mb-8">Logged in as {user.email}</p>

        <div className="bg-surface rounded-xl p-6 shadow-sm mb-6">
          <h2 className="font-serif font-bold text-lg text-ink mb-4">Translation language</h2>
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className="w-full border border-sandDark rounded-lg px-4 py-2 mb-3">
            {LANGUAGES.map((lang) => <option key={lang.code} value={lang.code}>{lang.label}</option>)}
          </select>
          <button onClick={handleSaveLanguage} disabled={savingLang} className="bg-teal text-white px-4 py-2 rounded-lg text-sm hover:bg-tealDark transition">
            {savingLang ? "Saving..." : "Save"}
          </button>
          {langSuccess && <span className="ml-3 text-sm text-tealDark">✓ Saved</span>}
        </div>

        <div className="bg-surface rounded-xl p-6 shadow-sm mb-6">
          <h2 className="font-serif font-bold text-lg text-ink mb-4">Change password</h2>
          <form onSubmit={handleChangePassword} className="flex flex-col gap-3">
            <input type="password" placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="border border-sandDark rounded-lg px-4 py-2" />
            <input type="password" placeholder="Confirm new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="border border-sandDark rounded-lg px-4 py-2" />
            {passwordError && <p className="text-red-600 text-sm">{passwordError}</p>}
            <button type="submit" disabled={savingPassword} className="bg-teal text-white px-4 py-2 rounded-lg text-sm hover:bg-tealDark transition w-fit">
              {savingPassword ? "Updating..." : "Change password"}
            </button>
            {passwordSuccess && <span className="text-sm text-tealDark">✓ Password updated</span>}
          </form>
        </div>

        <div className="bg-red-50 rounded-xl p-6 border border-red-200">
          <h2 className="font-serif font-bold text-lg text-red-600 mb-2">Delete my data</h2>
          <p className="text-sm text-secondary mb-4">This removes all your saved words, favorites and profile info, then signs you out.</p>
          <button onClick={handleDeleteData} className="border border-red-400 text-red-500 px-4 py-2 rounded-lg text-sm hover:bg-red-100 transition">
            Delete my data & sign out
          </button>
        </div>
      </div>
    </div>
  );
}
