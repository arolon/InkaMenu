import { useState } from "react";
import { Sparkles, Heart, Clock } from "lucide-react";
import type { MenuItem } from "@/types/menu";
import { getItemAvailability } from "@/lib/availability";

interface WeekendSpecialsProps {
  items: MenuItem[];
  isWeekend: boolean;
  favorites: Set<number>;
  onToggleFavorite: (id: number) => void;
  onItemClick: (item: MenuItem) => void;
}

const PLACEHOLDER_IMAGE = "./InkaLogo.png";

export default function WeekendSpecials({
  items,
  isWeekend,
  favorites,
  onToggleFavorite,
  onItemClick,
}: WeekendSpecialsProps) {
  const [failedImages, setFailedImages] = useState<Set<number>>(new Set());

  if (items.length === 0) return null;

  const hasAvailable = items.some((item) => !getItemAvailability(item, isWeekend).isUnavailable);
  const headerStatus = !isWeekend
    ? "Sat & Sun Only"
    : hasAvailable
    ? "Available Today"
    : "Unavailable Today";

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
        <span
          className={`text-[11px] font-semibold uppercase tracking-wider ${
            isWeekend && hasAvailable ? "text-primary" : "text-muted-foreground"
          }`}
        >
          {headerStatus}
        </span>
      </div>

      <div className="flex gap-3 px-3.5 sm:px-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1">
        {items.map((item) => {
          const isFav = favorites.has(item.id);
          const isPlaceholder = !item.image || failedImages.has(item.id);
          const imgSrc = isPlaceholder ? PLACEHOLDER_IMAGE : item.image;
          const { isUnavailable, badgeLabel } = getItemAvailability(item, isWeekend);

          return (
            <div
              key={item.id}
              data-testid={`card-special-${item.id}`}
              data-unavailable={isUnavailable ? "true" : "false"}
              onClick={() => onItemClick(item)}
              className={`snap-start flex-shrink-0 w-64 sm:w-72 rounded-2xl overflow-hidden cursor-pointer active:scale-[0.98] transition-all duration-200 relative border shadow-sm hover:shadow-md flex flex-col justify-between ${
                isUnavailable ? "border-zinc-700/70" : "border-amber-500/30"
              }`}
              style={{
                background: isUnavailable
                  ? "linear-gradient(135deg, hsl(25 10% 18%), hsl(25 8% 12%))"
                  : "linear-gradient(135deg, hsl(25 70% 45%), hsl(15 75% 50%))",
              }}
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-black/20">
                <img
                  src={imgSrc}
                  alt={item.title}
                  loading="lazy"
                  onError={() =>
                    setFailedImages((prev) => {
                      const next = new Set(prev);
                      next.add(item.id);
                      return next;
                    })
                  }
                  className={`${
                    isPlaceholder
                      ? "w-full h-full object-contain p-6 mix-blend-overlay opacity-90 hover:scale-105 transition-transform duration-500"
                      : "w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  } ${isUnavailable ? "grayscale brightness-50" : ""}`}
                />
                {isUnavailable && (
                  <div className="absolute inset-0 bg-black/40 pointer-events-none" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none" />

                {/* Unavailable Badge */}
                {isUnavailable && badgeLabel && (
                  <div className="absolute top-2.5 left-2.5 bg-black/75 border border-white/15 backdrop-blur-xs text-zinc-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-xs flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5 text-zinc-300" />
                    <span>{badgeLabel}</span>
                  </div>
                )}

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
                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <p
                    className={`font-serif font-bold text-sm sm:text-base leading-snug truncate ${
                      isUnavailable ? "text-zinc-200" : "text-white"
                    }`}
                  >
                    {item.title}
                  </p>
                </div>
              </div>

              <div className={`px-3 py-2 backdrop-blur-xs ${isUnavailable ? "bg-black/40" : "bg-black/20"}`}>
                <p
                  className={`text-xs leading-relaxed line-clamp-2 ${
                    isUnavailable ? "text-zinc-400" : "text-white/90"
                  }`}
                >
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

