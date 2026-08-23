import { useState } from "react";
import { Sparkles, Heart } from "lucide-react";
import type { MenuItem } from "@/types/menu";

interface WeekendSpecialsProps {
  items: MenuItem[];
  favorites: Set<number>;
  onToggleFavorite: (id: number) => void;
  onItemClick: (item: MenuItem) => void;
}

const PLACEHOLDER_IMAGE = "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&q=80";

export default function WeekendSpecials({ items, favorites, onToggleFavorite, onItemClick }: WeekendSpecialsProps) {
  if (items.length === 0) return null;

  return (
    <section className="mb-5 max-w-5xl mx-auto" data-testid="section-weekend-specials">
      <div className="flex items-center justify-between px-3.5 sm:px-6 mb-2.5">
        <div className="flex items-center gap-1.5">
          <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div>
            <h2 className="font-serif font-bold text-base sm:text-lg text-foreground leading-tight">
              Weekend Specials
            </h2>
          </div>
        </div>
        <span className="text-[11px] font-semibold text-primary uppercase tracking-wider">
          Limited Availability
        </span>
      </div>

      <div className="flex gap-3 px-3.5 sm:px-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1">
        {items.map((item) => {
          const isFav = favorites.has(item.id);
          return (
            <div
              key={item.id}
              data-testid={`card-special-${item.id}`}
              onClick={() => onItemClick(item)}
              className="snap-start flex-shrink-0 w-64 sm:w-72 rounded-2xl overflow-hidden cursor-pointer active:scale-[0.98] transition-all duration-200 relative border border-amber-500/30 shadow-sm hover:shadow-md"
              style={{
                background: "linear-gradient(135deg, hsl(25 70% 45%), hsl(15 75% 50%))",
              }}
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <img
                  src={item.image || PLACEHOLDER_IMAGE}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover mix-blend-overlay opacity-85 hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none" />

                {/* Favorite button */}
                <button
                  type="button"
                  data-testid={`btn-special-favorite-${item.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(item.id);
                  }}
                  className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md flex items-center justify-center text-white active:scale-75 transition-all"
                  aria-label={isFav ? "Remove favorite" : "Add favorite"}
                >
                  <Heart
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      isFav ? "fill-red-500 text-red-500 scale-110" : "text-white"
                    }`}
                  />
                </button>

                {/* Bottom details on image */}
                <div className="absolute bottom-0 left-0 right-0 p-3 flex items-end justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-serif font-bold text-sm sm:text-base leading-snug truncate">
                      {item.title}
                    </p>
                  </div>
                  {item.price != null && (
                    <span className="bg-black/50 backdrop-blur-md text-amber-200 font-bold text-xs px-2.5 py-0.5 rounded-lg border border-amber-200/20 whitespace-nowrap">
                      ${item.price}
                    </span>
                  )}
                </div>
              </div>

              <div className="px-3 py-2 bg-black/20 backdrop-blur-xs">
                <p className="text-white/90 text-xs leading-relaxed line-clamp-2">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

