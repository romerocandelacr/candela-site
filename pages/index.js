"use client";

import { useRef } from "react";

export default function CandelaPage() {
  const worksRef = useRef(null);
  const servicesRef = useRef(null);

  const scrollTo = (ref) => {
    ref.current?.scrollIntoView({ behavior: "smooth" });
  };

  const works = [
    { src: "/ff.jpg", title: "Florencia Fortunata" },
    { src: "/altitud.jpg", title: "Altitud" },
    { src: "/Sargo.JPG", title: "Sargo" },
    { src: "/Huinca.JPG", title: "Huinca" },
    { src: "/duu.jpg", title: "Discos Uluulu" },
  ];

  return (
    <main className="bg-[#f4f1ea] text-[#2a2a2a] font-light">

      {/* HERO */}
      <section className="relative h-[85vh] w-full">
        <img
          src="/CR2.jpg"
          className="absolute w-full h-full object-cover"
        />

        {/* NAV */}
        <div className="absolute top-0 left-0 w-full flex justify-between items-center px-10 py-8 z-10">
          <img src="/bourbon.png" className="h-7 opacity-90" />

          <div className="flex gap-6 text-sm">
            <button
              onClick={() => scrollTo(worksRef)}
              className="border px-4 py-1 border-white text-white hover:bg-white hover:text-black transition"
            >
              Works
            </button>
            <button
              onClick={() => scrollTo(servicesRef)}
              className="border px-4 py-1 border-white text-white hover:bg-white hover:text-black transition"
            >
              Services
            </button>
          </div>
        </div>
      </section>

      {/* BIO */}
      <section className="max-w-2xl mx-auto text-center py-32 px-6">
        <p className="text-[10px] tracking-[0.3em] uppercase mb-6 text-gray-500">
          Bio
        </p>

        <p className="text-[20px] leading-relaxed font-light">
          My name is Candela and I enjoy painting, drawing and dreaming up
          beautiful imagery and design.
        </p>
      </section>

      {/* WORKS */}
      <section ref={worksRef} className="py-24">

        <h2 className="text-center text-xl mb-16 font-light tracking-wide">
          Works
        </h2>

        {/* DESKTOP */}
        <div className="hidden md:flex gap-16 overflow-x-auto px-10 pb-10">
          {works.map((work, i) => (
            <div key={i} className="min-w-[420px]">
              <img
                src={work.src}
                className="w-full h-[520px] object-cover mb-6"
              />
              <p className="text-sm">{work.title}</p>
            </div>
          ))}
        </div>

        {/* MOBILE */}
        <div className="flex flex-col gap-16 px-6 md:hidden">
          {works.map((work, i) => (
            <div key={i}>
              <img
                src={work.src}
                className="w-full h-auto mb-4"
              />
              <p className="text-sm">{work.title}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section
        ref={servicesRef}
        className="max-w-md mx-auto text-center py-32 px-6"
      >
        <h2 className="text-xl mb-12 font-light tracking-wide">
          Services
        </h2>

        <div className="flex flex-col gap-6 text-[18px]">
          <p>Branding</p>
          <p>Illustration</p>
          <p>Poster Design</p>
          <p>Social Media</p>
        </div>
      </section>

    </main>
  );
}