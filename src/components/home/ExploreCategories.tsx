import Link from "next/link";
import type { IconType } from "react-icons";
import {
  FaBookOpen,
  FaCode,
  FaCogs,
  FaFlask,
  FaLandmark,
  FaPuzzlePiece,
  FaStarAndCrescent,
} from "react-icons/fa";
import { MdLibraryBooks } from "react-icons/md";
import { BOOK_CATEGORIES, type BookCategory } from "@/lib/book-categories";

type CategoryDetail = {
  description: string;
  Icon: IconType;
};

const categoryDetails: Record<BookCategory, CategoryDetail> = {
  Fiction: { description: "Escape into stories.", Icon: FaBookOpen },
  Science: { description: "Explore new discoveries.", Icon: FaFlask },
  History: { description: "Discover the past.", Icon: FaLandmark },
  Kids: { description: "Little adventures.", Icon: FaPuzzlePiece },
  Islamic: { description: "Explore faith and knowledge.", Icon: FaStarAndCrescent },
  Engineering: { description: "Design, build and innovate.", Icon: FaCogs },
  Programming: { description: "Code, learn and create.", Icon: FaCode },
  Others: { description: "Discover something different.", Icon: MdLibraryBooks },
};

export default function ExploreCategories() {
  return (
    <section
      aria-labelledby="explore-categories-heading"
      className="w-full overflow-x-clip px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D4A373] sm:text-sm">
            FIND YOUR NEXT FAVORITE
          </p>
          <h2
            id="explore-categories-heading"
            className="mt-3 font-heading text-3xl font-bold text-[#24483D] sm:text-4xl lg:text-5xl"
          >
            Explore by Category
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base lg:text-lg">
            From timeless stories to faith, science and technology, find books
            that inspire you.
          </p>
        </div>

        <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4 md:gap-5 lg:mt-12 lg:gap-6">
          {BOOK_CATEGORIES.map((category) => {
            const { description, Icon } = categoryDetails[category];

            return (
              <li key={category}>
                <Link
                  href={`/books?category=${encodeURIComponent(category)}`}
                  className="category-card group flex h-full min-h-[172px] flex-col items-center justify-center rounded-2xl border border-base-300 bg-base-100 px-3 py-6 text-center shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#D4A373]/70 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24483D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F0] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:min-h-[200px] sm:px-4 sm:py-8"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#24483D]/10 text-[#24483D] transition-colors duration-200 group-hover:bg-[#24483D] group-hover:text-[#FAF7F0] motion-reduce:transition-none sm:h-14 sm:w-14">
                    <Icon
                      className="h-6 w-6 sm:h-7 sm:w-7"
                      aria-hidden="true"
                    />
                  </span>
                  <h3 className="mt-4 font-heading text-base font-bold text-[#24483D] sm:text-lg">
                    {category}
                  </h3>
                  <p className="mt-1.5 text-xs leading-snug text-muted sm:text-sm">
                    {description}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
