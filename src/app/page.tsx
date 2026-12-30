import type { Metadata } from "next";
import Link from "next/link";
import { Catalog } from "@/components/books/BookCard";
import HeroBanner from "@/components/home/HeroBanner";
import ExploreCategories from "@/components/home/ExploreCategories";
import HowItWorks from "@/components/home/HowItWorks";

export const metadata: Metadata = {
  title: "BookNook | Your Next Chapter Starts Here",
  description:
    "Discover new stories, explore knowledge and find your next favorite book at BookNook.",
};

export default function Home() {
  return (
    <main className="home flex flex-1 flex-col bg-background">
      <HeroBanner />
      <section className="library">
        <h2>Latest Books</h2>
        <Catalog path="/books?limit=6" />
        <div className="mt-8 text-center">
          <Link href="/books" className="btn btn-outline btn-primary">See All Books</Link>
        </div>
      </section>
      <ExploreCategories />
      <HowItWorks />
    </main>
  );
}
