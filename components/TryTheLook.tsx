"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

const LOOKS = [
  {
    id: 1,
    name: "Look 01 - 02 Polo",
    img: "/looks/look1.jpg",
    items: [
      { name: "Reality 02 Polo - White", price: 280, tag: "Top" },
      { name: "Baggy Light Denim", price: 350, tag: "Bottom" },
      { name: "White Sneakers", price: 450, tag: "Shoes" },
    ],
  },
  {
    id: 2,
    name: "Look 02 - Money Tee",
    img: "/looks/look2.jpg",
    items: [
      { name: "Reality Money Tee - Black", price: 250, tag: "Top" },
      { name: "Baggy Black Jeans", price: 350, tag: "Bottom" },
      { name: "Black Sneakers", price: 450, tag: "Shoes" },
    ],
  },
  {
    id: 3,
    name: "Look 03 - Stay Real",
    img: "/looks/look3.jpg",
    items: [
      { name: "Stay Real Double-Layer - White/Black", price: 300, tag: "Top" },
      { name: "Baggy Black Jeans", price: 350, tag: "Bottom" },
      { name: "White Sneakers", price: 450, tag: "Shoes" },
    ],
  },
  {
    id: 4,
    name: "Look 04 - Worldwide",
    img: "/looks/look4.jpg",
    items: [
      { name: "Reality Worldwide - Black", price: 260, tag: "Top" },
      { name: "Baggy Light Denim", price: 350, tag: "Bottom" },
      { name: "White Sneakers", price: 450, tag: "Shoes" },
    ],
  },
  {
    id: 5,
    name: "Look 05 - Getting Paid",
    img: "/looks/look5.jpg",
    items: [
      { name: "Getting Paid Tee - Black", price: 260, tag: "Top" },
      { name: "Baggy Light Denim", price: 350, tag: "Bottom" },
      { name: "White Sneakers", price: 450, tag: "Shoes" },
    ],
  },
];

export default function TryTheLook() {
  const [active, setActive] = useState(2); // middle = Look 3 default like video
  const look = LOOKS[active];

  return (
    <section className="bg-[#F4F2ED] py-10 px-4 md:px-10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl md:text-3xl font-black tracking-tight">TRY THE LOOK</h2>
        <span className="text-sm text-zinc-500">{look.name}</span>
      </div>

      <div className="grid md:grid-cols-[1fr_340px] gap-6">
        {/* MODELS ROW - like video */}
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

        {/* RIGHT PANEL - outfit items */}
        <div className="bg-white rounded-2xl p-4 h-fit">
          <p className="font-bold text-lg mb-1">Shop This Look</p>
          <p className="text-sm text-zinc-500 mb-4">{look.name} — click an item to view product</p>

          <div className="space-y-3">
            {look.items.map((item) => (
              <Link
                key={item.name}
                href={`/shop?search=${encodeURIComponent(item.name)}`}
                className="flex items-center gap-3 border rounded-xl p-3 hover:border-black transition"
              >
                <div className="w-14 h-16 bg-[#F4F2ED] rounded-lg overflow-hidden relative shrink-0">
                  <Image src={look.img} alt={item.name} fill className="object-cover object-top" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] uppercase tracking-widest text-zinc-500">{item.tag}</p>
                  <p className="font-semibold text-sm leading-tight truncate">{item.name}</p>
                  <p className="text-sm font-bold mt-1">GH₵ {item.price}.00</p>
                </div>
                <span className="text-xl">→</span>
              </Link>
            ))}
          </div>

          <button className="w-full mt-4 bg-black text-white py-3 rounded-full font-bold text-sm">
            ADD FULL LOOK — GH₵ {look.items.reduce((s, i) => s + i.price, 0)}.00
          </button>
          <p className="text-center text-xs text-zinc-400 mt-2">Same as the video — click a model, then click a cloth</p>
        </div>
      </div>
    </section>
  );
}