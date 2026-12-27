import { redirect } from "next/navigation";

// There is exactly one restaurant in this product, so the homepage is not a
// real screen - it sends visitors straight to it.
export default function Home() {
  redirect("/restaurant/1");
}
