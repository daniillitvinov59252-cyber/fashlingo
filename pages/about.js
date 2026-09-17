import Head from "next/head";
import Navbar from "../components/Navbar";

export default function About() {
  return (
    <div className="min-h-screen bg-sand">
      <Head>
        <title>About FashLingo</title>
        <meta name="description" content="FashLingo is a personal project blending fashion writing with English language learning." />
      </Head>
      <Navbar />
      <div className="max-w-2xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-serif text-tealDark mb-6">About FashLingo</h1>
        <div className="prose prose-lg text-ink leading-relaxed">
          <p>
            FashLingo started as a simple idea: what if reading about fashion
            could also help you learn English? Most language-learning content
            feels disconnected from things people actually enjoy — so this
            project brings the two together in one place.
          </p>
          <p>
            Every article is written in English, covering style, trends, and
            fashion culture. As you read, you can select any word or phrase to
            see its translation and save it to your personal dictionary,
            organized however makes sense to you.
          </p>
          <p>
            This site is built and maintained as an independent personal
            project — designed, written, and coded from scratch, combining an
            interest in fashion writing with a focus on making language
            learning feel natural rather than like a chore.
          </p>
        </div>
      </div>
    </div>
  );
}
