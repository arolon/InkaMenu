import { useEffect, useState } from "react";
import { X, Heart, Flame, Gift, Star, AlertTriangle, CheckCircle2, Sparkles, Clock } from "lucide-react";
import type { MenuItem } from "@/types/menu";

interface ItemModalProps {
  item: MenuItem | null;
  isFavorite: boolean;
  isUnavailable?: boolean;
  unavailableLabel?: string | null;
  unavailableMessage?: string | null;
  onToggleFavorite: (id: number) => void;
  onClose: () => void;
}

const TAG_COLORS: Record<string, string> = {
  "Gluten-Free": "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200/50",
  "Vegetarian": "bg-green-100 text-green-800 dark:bg-green-950/60 dark:text-green-300 border-green-200/50",
  "Vegan": "bg-lime-100 text-lime-800 dark:bg-lime-950/60 dark:text-lime-300 border-lime-200/50",
  "Seafood": "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200/50",
  "Alcoholic": "bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200/50",
  "Non-Alcoholic": "bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300 border-teal-200/50",
};

const PLACEHOLDER_IMAGE = "./InkaLogo.png";

export default function ItemModal({
  item,
  isFavorite,
  isUnavailable = false,
  unavailableLabel,
  unavailableMessage,
  onToggleFavorite,
  onClose,
}: ItemModalProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!item) return;
    setImgError(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", handleKey);
    };
  }, [item, onClose]);

  if (!item) return null;

  const isPlaceholder = imgError || !item.image;
  const imgSrc = isPlaceholder ? PLACEHOLDER_IMAGE : item.image;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center animate-in fade-in duration-200"
      data-testid="modal-item"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Sheet Container */}
      <div
        className="relative w-full sm:max-w-lg bg-card rounded-t-[28px] sm:rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[92dvh] animate-in slide-in-from-bottom-8 duration-200"
      >
        {/* Pull handle indicator on mobile */}
        <div className="w-12 h-1.5 bg-muted-foreground/30 rounded-full mx-auto my-2 sm:hidden flex-shrink-0" />

        {/* Hero Image */}
        <div className={`relative aspect-[16/10] sm:aspect-video w-full overflow-hidden flex-shrink-0 ${isPlaceholder ? "bg-muted/40 flex items-center justify-center p-8" : "bg-muted"}`}>
          <img
            src={imgSrc}
            alt={item.title}
            onError={() => setImgError(true)}
            className={`${isPlaceholder ? "w-full h-full object-contain drop-shadow-sm" : "w-full h-full object-cover"} ${isUnavailable ? "grayscale brightness-60" : ""}`}
          />

          {isUnavailable && (
            <div className="absolute inset-0 bg-black/30 pointer-events-none" />
          )}

          {/* Gradients */}
          {!isPlaceholder && (
            <>
              <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/60 to-transparent pointer-events-none" />
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 to-transparent pointer-events-none" />
            </>
          )}

          {/* Unavailable or Weekend Special Badge */}
          {isUnavailable ? (
            <div className="absolute top-3 left-3 bg-black/75 border border-white/15 backdrop-blur-xs text-zinc-100 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-md flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-zinc-300" />
              <span>{unavailableLabel || "Unavailable"}</span>
            </div>
          ) : (
            item.isWeekendSpecial && (
              <div className="absolute top-3 left-3 bg-gradient-to-r from-amber-600 to-orange-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-md flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Weekend Special</span>
              </div>
            )
          )}

          {/* Close Button */}
          <button
            type="button"
            data-testid="btn-modal-close"
            onClick={onClose}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-md flex items-center justify-center text-white active:scale-90 transition-all shadow-md"
            aria-label="Close details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body — scrollable */}
        <div className="overflow-y-auto p-5 space-y-4 flex-1">
          {/* Header row: Category & Title */}
          <div>
            <div className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-primary/10 text-primary mb-1.5">
              {item.category}
            </div>
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-serif font-bold text-2xl text-foreground leading-tight">
                {item.title}
              </h2>
              <button
                type="button"
                data-testid="btn-modal-favorite"
                onClick={() => onToggleFavorite(item.id)}
                className="flex-shrink-0 w-10 h-10 rounded-full border border-border bg-card flex items-center justify-center transition-all hover:scale-105 active:scale-90 shadow-xs"
                aria-label={isFavorite ? "Remove favorite" : "Add favorite"}
              >
                <Heart
                  className={`w-5 h-5 transition-transform duration-150 ${
                    isFavorite ? "fill-red-500 text-red-500 scale-110" : "text-muted-foreground"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Tags */}
          {item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className={`text-xs font-medium px-2.5 py-1 rounded-lg border ${
                    TAG_COLORS[tag] ?? "bg-secondary text-secondary-foreground border-transparent"
                  }`}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Unavailability Banner */}
          {isUnavailable && unavailableMessage && (
            <div className="flex items-start gap-2.5 bg-zinc-900 text-zinc-100 dark:bg-zinc-950 border border-zinc-700/80 rounded-xl px-3.5 py-2.5">
              <Clock className="w-4 h-4 text-zinc-300 flex-shrink-0 mt-0.5" />
              <p className="text-xs leading-relaxed text-zinc-200">{unavailableMessage}</p>
            </div>
          )}

          {/* Description */}
          <p className="text-muted-foreground text-sm leading-relaxed">
            {item.description}
          </p>

          {/* Microcopy note */}
          {item.microcopy && (
            <div
              className={`flex items-center gap-2 border rounded-xl px-3.5 py-2.5 ${
                item.microcopy.icon === "alert"
                  ? "bg-amber-500/15 border-amber-500/35 text-amber-900 dark:text-amber-200"
                  : "bg-primary/10 border-primary/20 text-foreground"
              }`}
            >
              {item.microcopy.icon === "alert" ? (
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0" />
              ) : item.microcopy.icon === "flame" ? (
                <Flame className="w-4 h-4 text-orange-500 flex-shrink-0" />
              ) : item.microcopy.icon === "gift" ? (
                <Gift className="w-4 h-4 text-primary flex-shrink-0" />
              ) : (
                <Star className="w-4 h-4 text-amber-500 flex-shrink-0" />
              )}
              <span className="text-xs font-semibold">{item.microcopy.text}</span>
            </div>
          )}

          {/* Ingredients Tag Cloud */}
          {item.ingredients.length > 0 && (
            <div className="bg-muted/40 rounded-2xl p-3.5 border border-border/60">
              <h4 className="font-semibold text-foreground text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5 text-muted-foreground">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Ingredients
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {item.ingredients.map((ing) => (
                  <span
                    key={ing}
                    className="text-xs bg-card border border-border text-foreground font-medium px-2.5 py-1 rounded-lg shadow-2xs"
                  >
                    {ing}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Allergy Warnings */}
          {item.allergyWarnings.length > 0 ? (
            <div className="bg-amber-500/10 border border-amber-500/25 rounded-2xl p-3.5 space-y-2">
              <div className="flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                <h4 className="font-semibold text-amber-600 dark:text-amber-400 text-xs uppercase tracking-wider">
                  Allergy Information
                </h4>
              </div>
              <p className="text-amber-800/90 dark:text-amber-300/90 text-xs leading-relaxed">
                Contains or may contain: <strong>{item.allergyWarnings.join(", ")}</strong>. Please inform your server of any allergies.
              </p>
              {item.allergyWarnings.some(
                (w) => w.toLowerCase().includes("almond") || w.toLowerCase().includes("nut")
              ) && (
                <div className="pt-2 border-t border-amber-500/20 text-xs text-amber-900/95 dark:text-amber-200/95 leading-relaxed bg-amber-500/10 p-2.5 rounded-xl">
                  <strong>⚠️ Nut Disclaimer:</strong> Tallarín Verde is the <em>only</em> dish on our entire menu containing tree nuts (almonds in the traditional Peruvian pesto). All other items on our menu are prepared nut-free.
                </div>
              )}
            </div>
          ) : (
            <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-2xl p-3.5 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <p className="text-emerald-800 dark:text-emerald-300 text-xs font-medium">
                No major allergens listed. Confirm with your server upon ordering.
              </p>
            </div>
          )}
        </div>

        {/* Bottom Quick-Action Footer */}
        <div className="p-3 sm:p-4 bg-muted/40 border-t border-border flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleFavorite(item.id)}
            className={`flex-1 py-2.5 px-4 rounded-xl font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all active:scale-98 ${
              isFavorite
                ? "bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30"
                : "bg-primary text-primary-foreground shadow-sm"
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? "fill-current" : ""}`} />
            <span>{isFavorite ? "Saved to Favorites" : "Save to Favorites"}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-5 rounded-xl font-semibold text-xs sm:text-sm bg-card border border-border text-foreground hover:bg-muted active:scale-98 transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

