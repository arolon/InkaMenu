import { useState, useRef, useEffect } from "react";
import {
  Leaf,
  Wheat,
  Nut,
  UtensilsCrossed,
  IceCream,
  ChefHat,
  Heart,
  Fish,
  Sprout,
  Wine,
  WineOff,
  Soup,
  Salad,
  LayoutGrid,
  Users,
  Search,
  X,
  Coffee,
  CupSoda,
  RotateCcw,
} from "lucide-react";

export type Section = "Food" | "Drinks" | "Favorites";
export type FoodCategory =
  | "All"
  | "Appetizers"
  | "Salads"
  | "Soups"
  | "Ceviches"
  | "Entrees"
  | "To Share"
  | "Desserts";
export type DrinkCategory = "All" | "Drinks" | "Coffee" | "Tea";
export type DietaryTag =
  | "Gluten-Free"
  | "Vegetarian"
  | "Vegan"
  | "Nut-Free"
  | "Seafood"
  | "Alcoholic"
  | "Non-Alcoholic";

interface FilterBarProps {
  activeSection: Section;
  onSectionChange: (s: Section) => void;
  activeFoodCategory: FoodCategory;
  onFoodCategoryChange: (c: FoodCategory) => void;
  activeDrinkCategory: DrinkCategory;
  onDrinkCategoryChange: (c: DrinkCategory) => void;
  activeTags: DietaryTag[];
  onTagToggle: (t: DietaryTag) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  favoritesCount: number;
  onResetFilters: () => void;
  totalResultsCount: number;
}

const FOOD_CATEGORIES: { label: FoodCategory; icon: React.ReactNode }[] = [
  { label: "All", icon: <LayoutGrid className="w-3.5 h-3.5" /> },
  { label: "Appetizers", icon: <ChefHat className="w-3.5 h-3.5" /> },
  { label: "Salads", icon: <Salad className="w-3.5 h-3.5" /> },
  { label: "Soups", icon: <Soup className="w-3.5 h-3.5" /> },
  { label: "Ceviches", icon: <Fish className="w-3.5 h-3.5" /> },
  { label: "Entrees", icon: <UtensilsCrossed className="w-3.5 h-3.5" /> },
  { label: "To Share", icon: <Users className="w-3.5 h-3.5" /> },
  { label: "Desserts", icon: <IceCream className="w-3.5 h-3.5" /> },
];

const DRINK_CATEGORIES: { label: DrinkCategory; display: string; icon: React.ReactNode }[] = [
  { label: "All", display: "All Drinks", icon: <LayoutGrid className="w-3.5 h-3.5" /> },
  { label: "Drinks", display: "Cocktails", icon: <Wine className="w-3.5 h-3.5" /> },
  { label: "Coffee", display: "Coffee", icon: <Coffee className="w-3.5 h-3.5" /> },
  { label: "Tea", display: "Teas", icon: <CupSoda className="w-3.5 h-3.5" /> },
];

const FOOD_TAGS: { label: DietaryTag; icon: React.ReactNode; activeClass: string }[] = [
  {
    label: "Gluten-Free",
    icon: <Wheat className="w-3 h-3" />,
    activeClass: "bg-emerald-600 text-white border-emerald-600 shadow-xs",
  },
  {
    label: "Vegetarian",
    icon: <Leaf className="w-3 h-3" />,
    activeClass: "bg-green-600 text-white border-green-600 shadow-xs",
  },
  {
    label: "Vegan",
    icon: <Sprout className="w-3 h-3" />,
    activeClass: "bg-lime-600 text-white border-lime-600 shadow-xs",
  },
  {
    label: "Nut-Free",
    icon: <Nut className="w-3 h-3" />,
    activeClass: "bg-amber-600 text-white border-amber-600 shadow-xs",
  },
  {
    label: "Seafood",
    icon: <Fish className="w-3 h-3" />,
    activeClass: "bg-blue-600 text-white border-blue-600 shadow-xs",
  },
];

const DRINK_TAGS: { label: DietaryTag; icon: React.ReactNode; activeClass: string }[] = [
  {
    label: "Alcoholic",
    icon: <Wine className="w-3 h-3" />,
    activeClass: "bg-purple-600 text-white border-purple-600 shadow-xs",
  },
  {
    label: "Non-Alcoholic",
    icon: <WineOff className="w-3 h-3" />,
    activeClass: "bg-teal-600 text-white border-teal-600 shadow-xs",
  },
];

const ALL_TAGS: { label: DietaryTag; icon: React.ReactNode; activeClass: string }[] = [
  ...FOOD_TAGS,
  ...DRINK_TAGS,
];

export default function FilterBar({
  activeSection,
  onSectionChange,
  activeFoodCategory,
  onFoodCategoryChange,
  activeDrinkCategory,
  onDrinkCategoryChange,
  activeTags,
  onTagToggle,
  searchQuery,
  onSearchChange,
  favoritesCount,
  onResetFilters,
  totalResultsCount,
}: FilterBarProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const visibleTags =
    activeSection === "Food"
      ? FOOD_TAGS
      : activeSection === "Drinks"
      ? DRINK_TAGS
      : ALL_TAGS;

  const hasActiveFilters =
    activeTags.length > 0 ||
    searchQuery.trim().length > 0 ||
    (activeSection === "Food" && activeFoodCategory !== "All") ||
    (activeSection === "Drinks" && activeDrinkCategory !== "All");

  return (
    <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border shadow-xs transition-all">
      {/* 1. Main Navigation Row: Tabs & Search Toggle */}
      <div className="px-3 pt-2.5 pb-2">
        <div className="flex items-center gap-1.5">
          {/* Segmented Control */}
          <div className="flex-1 flex rounded-xl border border-border bg-muted/60 p-0.5 gap-0.5">
            {(["Food", "Drinks", "Favorites"] as Section[]).map((section) => {
              const isActive = activeSection === section;
              return (
                <button
                  key={section}
                  data-testid={`section-tab-${section.toLowerCase()}`}
                  onClick={() => {
                    onSectionChange(section);
                  }}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all duration-150 relative ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-xs scale-[1.01]"
                      : "text-muted-foreground hover:text-foreground active:scale-95"
                  }`}
                >
                  {section === "Food" && <UtensilsCrossed className="w-3.5 h-3.5 flex-shrink-0" />}
                  {section === "Drinks" && <Wine className="w-3.5 h-3.5 flex-shrink-0" />}
                  {section === "Favorites" && (
                    <Heart
                      className={`w-3.5 h-3.5 flex-shrink-0 ${
                        isActive ? "fill-current" : favoritesCount > 0 ? "fill-red-500 text-red-500" : ""
                      }`}
                    />
                  )}
                  <span>{section}</span>

                  {section === "Favorites" && favoritesCount > 0 && (
                    <span
                      className={`ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold leading-none ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-primary text-primary-foreground"
                      }`}
                    >
                      {favoritesCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Search Toggle Button */}
          <button
            type="button"
            onClick={() => {
              setIsSearchOpen((prev) => !prev);
              if (isSearchOpen && searchQuery) {
                onSearchChange("");
              }
            }}
            className={`flex-shrink-0 w-9 h-9 rounded-xl border flex items-center justify-center transition-all ${
              isSearchOpen || searchQuery
                ? "bg-primary text-primary-foreground border-primary shadow-xs"
                : "bg-muted/60 text-muted-foreground border-border hover:text-foreground"
            }`}
            aria-label="Toggle search"
          >
            {isSearchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
          </button>
        </div>

        {/* Expandable Search Input */}
        {isSearchOpen && (
          <div className="mt-2 relative animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="relative flex items-center">
              <Search className="absolute left-3 w-4 h-4 text-muted-foreground pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search dish, cocktail, or ingredient..."
                className="w-full h-9 pl-9 pr-8 text-xs sm:text-sm bg-card border border-border rounded-xl placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  className="absolute right-2.5 w-5 h-5 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 2. Sub-Category Row: Food or Drinks */}
      {activeSection === "Food" && (
        <div className="flex gap-1.5 px-3 pb-1.5 overflow-x-auto no-scrollbar">
          {FOOD_CATEGORIES.map(({ label, icon }) => {
            const isCatActive = activeFoodCategory === label;
            return (
              <button
                key={label}
                data-testid={`filter-category-${label.toLowerCase().replace(/\s+/g, "-")}`}
                onClick={() => onFoodCategoryChange(label)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap filter-pill border transition-all ${
                  isCatActive
                    ? "bg-primary text-primary-foreground border-primary shadow-xs"
                    : "bg-card text-muted-foreground border-border/80 hover:border-primary/40 hover:text-foreground active:scale-95"
                }`}
              >
                <span className={isCatActive ? "text-primary-foreground" : "text-muted-foreground"}>
                  {icon}
                </span>
                {label}
              </button>
            );
          })}
        </div>
      )}

      {activeSection === "Drinks" && (
        <div className="flex gap-1.5 px-3 pb-1.5 overflow-x-auto no-scrollbar">
          {DRINK_CATEGORIES.map(({ label, display, icon }) => {
            const isCatActive = activeDrinkCategory === label;
            return (
              <button
                key={label}
                data-testid={`filter-drink-${label.toLowerCase()}`}
                onClick={() => onDrinkCategoryChange(label)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap filter-pill border transition-all ${
                  isCatActive
                    ? "bg-primary text-primary-foreground border-primary shadow-xs"
                    : "bg-card text-muted-foreground border-border/80 hover:border-primary/40 hover:text-foreground active:scale-95"
                }`}
              >
                <span className={isCatActive ? "text-primary-foreground" : "text-muted-foreground"}>
                  {icon}
                </span>
                {display}
              </button>
            );
          })}
        </div>
      )}

      {/* 3. Dietary / Characteristics Tag Row & Reset */}
      <div className="flex items-center gap-1.5 px-3 pb-2.5 overflow-x-auto no-scrollbar">
        {/* Reset / Clear Button when filters are applied */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="flex items-center gap-1 px-2.5 py-0.8 rounded-full text-[11px] font-semibold bg-destructive/10 text-destructive border border-destructive/30 hover:bg-destructive/20 whitespace-nowrap transition-all active:scale-95"
            title="Reset all active filters"
          >
            <RotateCcw className="w-2.8 h-2.8" />
            <span>Reset</span>
          </button>
        )}

        {/* Tags */}
        {visibleTags.map(({ label, icon, activeClass }) => {
          const isActive = activeTags.includes(label);
          return (
            <button
              key={label}
              data-testid={`filter-tag-${label.toLowerCase().replace(/[^a-z]/g, "")}`}
              onClick={() => onTagToggle(label)}
              className={`flex items-center gap-1 px-2.5 py-0.8 rounded-full text-[11px] font-medium whitespace-nowrap filter-pill border transition-all ${
                isActive
                  ? activeClass
                  : "bg-card/80 text-muted-foreground border-border/80 hover:border-muted-foreground/40 active:scale-95"
              }`}
            >
              {icon}
              {label}
            </button>
          );
        })}

        {/* Result Counter badge if filtered */}
        {hasActiveFilters && (
          <span className="text-[11px] text-muted-foreground/80 font-medium whitespace-nowrap pl-1">
            ({totalResultsCount} {totalResultsCount === 1 ? "result" : "results"})
          </span>
        )}
      </div>
    </div>
  );
}
