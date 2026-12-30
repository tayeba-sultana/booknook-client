import type { Metadata } from "next";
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
    <main className="flex flex-1 flex-col bg-background">
      <HeroBanner />
      {/* Latest Books will be inserted here later. */}
      <ExploreCategories />
      <HowItWorks />
    </main>
  );
}
