import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto max-w-[560px] px-6 py-24">
      <p className="text-muted">
        Zomato Lite is running.{" "}
        <Link href="/restaurant/1" className="text-accent underline">
          Ludhiana Burrito
        </Link>
      </p>
    </main>
  );
}
