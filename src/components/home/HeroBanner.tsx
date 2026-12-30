"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import {
  A11y,
  Autoplay,
  EffectFade,
  Navigation,
  Pagination,
} from "swiper/modules";
import type { Swiper as SwiperClass } from "swiper";
import { FaArrowRight, FaPause, FaPlay } from "react-icons/fa";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/navigation";
import "swiper/css/pagination";

type HeroSlide = {
  eyebrow: string;
  heading: string;
  description: string;
  image: string;
  imageAlt: string;
};

const heroSlides: HeroSlide[] = [
  {
    eyebrow: "WELCOME TO BOOKNOOK",
    heading: "Your Next Chapter Starts Here",
    description:
      "Discover new stories, explore knowledge and find your next favorite book.",
    image: "/images/hero/library-shelves.jpg",
    imageAlt: "Rows of wooden bookshelves filled with books in a cozy library",
  },
  {
    eyebrow: "DISCOVER SOMETHING NEW",
    heading: "A World of Stories Awaits",
    description:
      "From fiction to science, find books that inspire your curiosity.",
    image: "/images/hero/reading-desk.jpg",
    imageAlt: "Books resting in warm natural window light",
  },
  {
    eyebrow: "READ. LEARN. GROW.",
    heading: "Borrow More, Discover More",
    description:
      "Enjoy a simple way to borrow books and make reading part of your everyday life.",
    image: "/images/hero/reading-corner.jpg",
    imageAlt: "Bookshelf beside a couch in a peaceful reading corner",
  },
];

export default function HeroBanner() {
  const swiperRef = useRef<SwiperClass | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Turn autoplay off by default for visitors who prefer reduced motion.
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setPrefersReducedMotion(mediaQuery.matches);
    syncPreference();
    mediaQuery.addEventListener("change", syncPreference);
    return () => mediaQuery.removeEventListener("change", syncPreference);
  }, []);

  const autoplayEnabled = isPlaying && !prefersReducedMotion;

  useEffect(() => {
    const autoplay = swiperRef.current?.autoplay;
    if (!autoplay) return;
    if (autoplayEnabled) {
      autoplay.start();
    } else {
      autoplay.stop();
    }
  }, [autoplayEnabled]);

  return (
    <section
      aria-label="BookNook highlights"
      className="w-full overflow-x-clip px-4 pt-4 sm:px-6 lg:px-8"
    >
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-base-300 shadow-sm">
        <Swiper
          modules={[Autoplay, EffectFade, Navigation, Pagination, A11y]}
          effect="fade"
          fadeEffect={{ crossFade: true }}
          loop
          speed={prefersReducedMotion ? 0 : 900}
          autoplay={{
            delay: 5000,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          pagination={{ clickable: true }}
          navigation
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
          }}
          a11y={{
            enabled: true,
            prevSlideMessage: "Previous slide",
            nextSlideMessage: "Next slide",
            paginationBulletMessage: "Go to slide {{index}}",
          }}
          className="hero-swiper h-[440px] md:h-[560px]"
        >
          {heroSlides.map((slide, index) => (
            <SwiperSlide key={slide.heading}>
              <div className="relative flex h-full w-full items-center justify-center md:justify-start">
                <Image
                  src={slide.image}
                  alt={slide.imageAlt}
                  fill
                  priority={index === 0}
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  className="object-cover"
                />

                {/* Dark green gradient overlay keeps text readable on every photo. */}
                <div className="absolute inset-0 bg-gradient-to-b from-[#24483D]/70 via-[#24483D]/65 to-[#24483D]/90 md:bg-gradient-to-r md:from-[#24483D]/90 md:via-[#24483D]/70 md:to-[#24483D]/25" />

                <div className="relative z-10 mx-auto w-full max-w-7xl px-6 text-center text-[#FAF7F0] sm:px-10 md:mx-0 md:px-16 md:text-left lg:px-20">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D4A373] sm:text-sm">
                    {slide.eyebrow}
                  </p>
                  <h1 className="mt-4 font-heading text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:mt-5 md:text-5xl lg:text-6xl">
                    {slide.heading}
                  </h1>
                  <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#FAF7F0]/90 sm:text-base md:mx-0 md:mt-5 md:text-lg">
                    {slide.description}
                  </p>
                  <div className="mt-7 flex justify-center md:justify-start">
                    <Link
                      href="/books"
                      className="btn border-none bg-[#D4A373] px-8 text-sm font-semibold text-[#202B25] shadow-md transition hover:bg-[#e3b88e] sm:text-base"
                    >
                      Browse Books
                      <FaArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* Accessible autoplay pause/play control. */}
        <button
          type="button"
          onClick={() => setIsPlaying((playing) => !playing)}
          aria-label={autoplayEnabled ? "Pause slideshow" : "Play slideshow"}
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#FAF7F0]/40 bg-[#24483D]/70 text-[#FAF7F0] backdrop-blur-sm transition hover:bg-[#24483D] md:right-6 md:top-6"
        >
          {autoplayEnabled ? (
            <FaPause className="h-4 w-4" aria-hidden="true" />
          ) : (
            <FaPlay className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </section>
  );
}
