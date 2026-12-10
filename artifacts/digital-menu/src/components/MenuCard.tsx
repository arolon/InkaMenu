import { useState } from "react";
import { Heart, Flame, Gift, Star, Sparkles, AlertTriangle, Clock } from "lucide-react";
import type { MenuItem } from "@/types/menu";

interface MenuCardProps {
  item: MenuItem;
  isFavorite: boolean;
  isUnavailable?: boolean;
  unavailableLabel?: string | null;
  onToggleFavorite: (id: number) => void;
  onClick: () => void;
}

const TAG_COLORS: Record<string, string> = {
  "Gluten-Free": "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200/50",
  "Vegetarian": "bg-green-100 text-green-800 dark:bg-green-950/60 dark:text-green-300 border-green-200/50",
  "Vegan": "bg-lime-100 text-lime-800 dark:bg-lime-950/60 dark:text-lime-300 border-lime-200/50",
  "Seafood": "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200/50",
  "Alcoholic": "bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200/50",
  "Non-Alcoholic": "bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300 border-teal-200/50",
};

const MicrocopyIcon = ({ icon }: { icon: string }) => {
  if (icon === "alert") return <AlertTriangle className="w-3 h-3 text-amber-600 dark:text-amber-400 flex-shrink-0" />;
  if (icon === "flame") return <Flame className="w-3 h-3 text-orange-500 flex-shrink-0" />;
  if (icon === "gift") return <Gift className="w-3 h-3 text-primary flex-shrink-0" />;
  return <Star className="w-3 h-3 text-amber-500 flex-shrink-0" />;
};

const PLACEHOLDER_IMAGE = "./InkaLogo.png";

export default function MenuCard({
  item,
  isFavorite,
  isUnavailable = false,
  unavailableLabel,
  onToggleFavorite,
  onClick,
}: MenuCardProps) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const isPlaceholder = imgError || !item.image;
  const imgSrc = isPlaceholder ? PLACEHOLDER_IMAGE : item.image;

  return (
    <article
      data-testid={`card-menu-${item.id}`}
      data-unavailable={isUnavailable ? "true" : "false"}
      className={`group relative rounded-2xl overflow-hidden cursor-pointer border shadow-xs hover:shadow-md active:scale-[0.98] transition-all duration-200 flex flex-col justify-between ${
        isUnavailable
          ? "bg-zinc-900/95 dark:bg-zinc-950/95 border-zinc-700/70 text-zinc-100"
          : "bg-card border-border/60"
      }`}
      onClick={onClick}
    >
      {/* Image Container */}
      <div
        className={`relative aspect-[4/3] w-full overflow-hidden ${
          isPlaceholder
            ? isUnavailable
              ? "bg-zinc-800/80 flex items-center justify-center p-5"
              : "bg-muted/40 flex items-center justify-center p-5"
            : isUnavailable
            ? "bg-zinc-900"
            : "bg-muted/60"
        }`}
      >
        {!imgLoaded && (
          <div className="absolute inset-0 bg-muted/80 animate-pulse" />
        )}
        <img
          src={imgSrc}
          alt={item.title}
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
          onError={() => {
            setImgError(true);
            setImgLoaded(true);
          }}
          className={`${
            isPlaceholder
              ? "w-full h-full object-contain drop-shadow-xs transition-all duration-300 group-hover:scale-105"
              : "w-full h-full object-cover transition-all duration-500 group-hover:scale-105"
          } ${imgLoaded ? "opacity-100" : "opacity-0"} ${
            isUnavailable ? "grayscale brightness-50" : ""
          }`}
        />

        {/* Dark scrim when unavailable */}
        {isUnavailable && (
          <div className="absolute inset-0 bg-black/35 pointer-events-none" />
        )}

        {/* Top Gradient Overlay for readability */}
        {!isPlaceholder && (
          <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-black/40 to-transparent pointer-events-none" />
        )}

        {/* Unavailable or Weekend Special Badge */}
        {isUnavailable ? (
          <div className="absolute top-2 left-2 bg-black/75 border border-white/15 backdrop-blur-xs text-zinc-200 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-xs flex items-center gap-1">
            <Clock className="w-2.5 h-2.5 text-zinc-300" />
            <span>{unavailableLabel || "Unavailable"}</span>
          </div>
        ) : (
          item.isWeekendSpecial && (
            <div className="absolute top-2 left-2 bg-gradient-to-r from-amber-600 to-orange-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-xs flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5" />
              <span>Special</span>
            </div>
          )
        )}

        {/* Favorite Button */}
        <button
          type="button"
          data-testid={`btn-favorite-${item.id}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(item.id);
          }}
          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md flex items-center justify-center transition-all duration-150 active:scale-75 text-white"
          aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          <Heart
            className={`w-4 h-4 transition-transform duration-150 ${
              isFavorite ? "fill-red-500 text-red-500 scale-110" : "text-white/90"
            }`}
          />
        </button>
      </div>

      {/* Content Container */}
      <div className="p-3 flex-1 flex flex-col justify-between">
        <div>
          <div className="mb-1">
            <h3
              className={`font-serif font-bold text-sm sm:text-base leading-snug line-clamp-1 transition-colors ${
                isUnavailable
                  ? "text-zinc-200 group-hover:text-amber-400"
                  : "text-foreground group-hover:text-primary"
              }`}
            >
              {item.title}
            </h3>
          </div>

          <p
            className={`text-[11px] sm:text-xs leading-relaxed line-clamp-2 mb-2 ${
              isUnavailable ? "text-zinc-400" : "text-muted-foreground"
            }`}
          >
            {item.description}
          </p>
        </div>

        <div className={isUnavailable ? "opacity-70" : ""}>
          {/* Tags — show up to 2 compact tags */}
          {item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-1.5">
              {item.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className={`text-[9px] sm:text-[10px] font-medium px-1.5 py-0.5 rounded-md border ${
                    TAG_COLORS[tag] ?? "bg-secondary text-secondary-foreground border-transparent"
                  }`}
                >
                  {tag}
                </span>
              ))}
              {item.tags.length > 2 && (
                <span className="text-[9px] sm:text-[10px] font-medium px-1 py-0.5 rounded-md bg-secondary text-muted-foreground">
                  +{item.tags.length - 2}
                </span>
              )}
            </div>
          )}

          {/* Microcopy Pill */}
          {item.microcopy && (
            <div
              className={`flex items-center gap-1 border rounded-md px-1.5 py-0.8 text-[10px] font-medium leading-none ${
                item.microcopy.icon === "alert"
                  ? "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30 font-semibold"
                  : "bg-primary/10 text-primary border border-primary/20"
              }`}
            >
              <MicrocopyIcon icon={item.microcopy.icon} />
              <span className="truncate">{item.microcopy.text}</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

