import Link from "next/link";
import type { IconType } from "react-icons";
import { FaArrowRight, FaBookOpen, FaSearch, FaUndoAlt } from "react-icons/fa";

type HowItWorksStep = {
  step: number;
  title: string;
  description: string;
  Icon: IconType;
};

const howItWorksSteps: HowItWorksStep[] = [
  {
    step: 1,
    title: "Discover",
    description: "Explore our collection and find a book you love.",
    Icon: FaSearch,
  },
  {
    step: 2,
    title: "Borrow",
    description: "Log in and borrow your favorite book with ease.",
    Icon: FaBookOpen,
  },
  {
    step: 3,
    title: "Return",
    description: "Finish reading and return your book for others to enjoy.",
    Icon: FaUndoAlt,
  },
];

export default function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="w-full overflow-x-clip px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D4A373] sm:text-sm">
            YOUR READING JOURNEY
          </p>
          <h2
            id="how-it-works-heading"
            className="mt-3 font-heading text-3xl font-bold text-[#24483D] sm:text-4xl lg:text-5xl"
          >
            How BookNook Works
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base lg:text-lg">
            Your next favorite book is just three simple steps away.
          </p>
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-4 md:mt-12 md:grid-cols-3 md:gap-6">
          {howItWorksSteps.map(({ step, title, description, Icon }) => (
            <li key={step} className="h-full">
              <article className="how-it-works-card group flex h-full min-h-[220px] flex-col items-center rounded-2xl border border-base-300 bg-base-100 px-6 py-8 text-center shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#D4A373]/70 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:px-8 sm:py-10">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D4A373]">
                  Step {step}
                </span>
                <span className="mt-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#24483D]/10 text-[#24483D] transition-colors duration-200 group-hover:bg-[#24483D] group-hover:text-[#FAF7F0] motion-reduce:transition-none sm:h-16 sm:w-16">
                  <Icon className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-heading text-xl font-bold text-[#24483D] sm:text-2xl">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
                  {description}
                </p>
              </article>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex justify-center md:mt-12">
          <Link
            href="/books"
            className="btn border-none bg-[#D4A373] px-8 text-sm font-semibold text-[#202B25] shadow-sm transition hover:bg-[#e3b88e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24483D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F0] motion-reduce:transition-none sm:text-base"
          >
            Start Exploring
            <FaArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
