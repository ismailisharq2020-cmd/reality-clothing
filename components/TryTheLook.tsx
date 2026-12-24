"use client";
import { useState } from "react";
import Image from "next/image";

const LOOKS = [
  { id: 1, name: "Look 01 - 02 Polo", img: "/looks/look1.jpg" },
  { id: 2, name: "Look 02 - Money Tee", img: "/looks/look2.jpg" },
  { id: 3, name: "Look 03 - Stay Real", img: "/looks/look3.jpg" },
  { id: 4, name: "Look 04 - Worldwide", img: "/looks/look4.jpg" },
  { id: 5, name: "Look 05 - Getting Paid", img: "/looks/look5.jpg" },
];

export default function TryTheLook() {
  const [active, setActive] = useState(2);
  const look = LOOKS[active];

  return (
    <section className="bg-[#F4F2ED] py-10 px-4 md:px-10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl md:text-3xl font-black tracking-tight">TRY THE LOOK</h2>
        <span className="text-sm text-zinc-500">{look.name}</span>
      </div>

      {/* MODELS ONLY - full width, no Shop panel */}
      <div className="flex items-end justify-center gap-2 md:gap-3 overflow-hidden bg-[#EDEAE3] rounded-2xl p-4">
        {LOOKS.map((l, i) => {
          const isActive = i === active;
          return (
            <button
              key={l.id}
              onClick={() => setActive(i)}
              className={`relative shrink-0 transition-all duration-500 overflow-hidden rounded-xl ${
                isActive
                  ? "w-[52%] md:w-[38%] h-[480px] md:h-[560px] opacity-100 blur-0 z-10 scale-100"
                  : "w-[22%] md:w-[15%] h-[320px] md:h-[380px] opacity-60 blur-[2px] scale-95"
              }`}
            >
              <Image src={l.img} alt={l.name} fill className="object-cover object-top" />
              {!isActive && <div className="absolute inset-0 bg-white/20" />}
              {isActive && (
                <span className="absolute bottom-3 left-3 bg-black text-white text-[11px] px-2 py-1 rounded-full">
                  {l.name}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}