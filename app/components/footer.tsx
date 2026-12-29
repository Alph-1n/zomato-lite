import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-hairline">
      <div className="mx-auto max-w-[1200px] px-4 py-8 text-[14px] text-muted sm:px-6 lg:px-10">
        <p>
          Demo project. Restaurants, menus and sample reviews are made up. Photos are from
          Wikimedia Commons and show similar dishes.{" "}
          <Link href="/credits" className="hover-leaf-text font-medium text-leaf underline underline-offset-2">
            Photo credits
          </Link>
        </p>
      </div>
    </footer>
  );
}
