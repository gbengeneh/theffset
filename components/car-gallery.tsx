"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { CarImage } from "@/lib/admin-types";

export function CarGallery({ images, alt }: { images: CarImage[]; alt: string }) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl border border-white/8 bg-[#111113] text-sm text-[var(--muted)]">
        No photos available yet
      </div>
    );
  }

  const active = images[activeIndex];
  const isRemoteImage = active.image_url.startsWith("http");

  return (
    <div>
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-white/8 bg-[#111113]">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="absolute inset-0"
          >
            <Image
              src={active.image_url}
              alt={alt}
              fill
              sizes="(max-width: 768px) 100vw, 640px"
              unoptimized={isRemoteImage}
              className="object-cover"
              priority
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {images.length > 1 ? (
        <div className="mt-3 flex gap-2 overflow-x-auto scrollbar-none">
          {images.map((image, index) => {
            const thumbRemote = image.image_url.startsWith("http");
            return (
              <button
                key={image.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border transition ${
                  index === activeIndex ? "border-[var(--accent)]" : "border-white/10 opacity-70 hover:opacity-100"
                }`}
              >
                <Image
                  src={image.image_url}
                  alt=""
                  fill
                  sizes="96px"
                  unoptimized={thumbRemote}
                  className="object-cover"
                />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
