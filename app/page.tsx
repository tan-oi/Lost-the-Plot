import Link from "next/link";

export default function Home() {
  return (
    <main className="m-auto flex flex-col items-center gap-4 p-8 text-center">
      <h1 className="text-5xl font-semibold">Lost the Plot</h1>
      <p className="text-lg opacity-80">Talk about your book. Get a short film of it.</p>
      <Link
        href="/engine"
        className="mt-4 rounded-full bg-white px-6 py-3 font-medium text-[#1b0f4a]"
      >
        Open the film engine
      </Link>
    </main>
  );
}
