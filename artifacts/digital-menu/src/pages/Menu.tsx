import { useState, useMemo, useEffect } from "react";
import { Link } from "wouter";
import { Heart, UtensilsCrossed, Wine, ArrowUp, RotateCcw, Sparkles, Calendar } from "lucide-react";
import menuData from "@/data/menuData.json";
import type { MenuItem } from "@/types/menu";
import FilterBar, {
  type Section,
  type FoodCategory,
  type DrinkCategory,
  type DietaryTag,
} from "@/components/FilterBar";
import MenuCard from "@/components/MenuCard";
import ItemModal from "@/components/ItemModal";
import WeekendSpecials from "@/components/WeekendSpecials";
import { useFavorites } from "@/hooks/useFavorites";

const items = menuData as MenuItem[];

const FOOD_CATEGORIES = ["Appetizers", "Salads", "Soups", "Ceviches", "Entrees", "To Share", "Desserts"];
const DRINKS_CATEGORIES = ["Drinks", "Coffee", "Tea"];

export default function MenuPage() {
  const [activeSection, setActiveSection] = useState<Section>("Food");
  const [activeFoodCategory, setActiveFoodCategory] = useState<FoodCategory>("All");
  const [activeDrinkCategory, setActiveDrinkCategory] = useState<DrinkCategory>("All");
  const [activeTags, setActiveTags] = useState<DietaryTag[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const { favorites, toggleFavorite } = useFavorites();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSectionChange = (s: Section) => {
    setActiveSection(s);
    setActiveFoodCategory("All");
    setActiveDrinkCategory("All");
    setActiveTags([]);
    setSearchQuery("");
  };

  const handleTagToggle = (tag: DietaryTag) => {
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleResetFilters = () => {
    setActiveFoodCategory("All");
    setActiveDrinkCategory("All");
    setActiveTags([]);
    setSearchQuery("");
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const weekendSpecials = useMemo(() => items.filter((i) => i.isWeekendSpecial), []);

  const filteredItems = useMemo(() => {
    let filtered = items;

    // 1. Section filtering
    if (activeSection === "Favorites") {
      filtered = filtered.filter((i) => favorites.has(i.id));
    } else if (activeSection === "Food") {
      filtered = filtered.filter((i) => FOOD_CATEGORIES.includes(i.category));
      if (activeFoodCategory !== "All") {
        filtered = filtered.filter((i) => i.category === activeFoodCategory);
      }
    } else {
      // Drinks
      filtered = filtered.filter((i) => DRINKS_CATEGORIES.includes(i.category));
      if (activeDrinkCategory !== "All") {
        filtered = filtered.filter((i) => i.category === activeDrinkCategory);
      }
    }

    // 2. Dietary Tag filtering
    if (activeTags.length > 0) {
      filtered = filtered.filter((i) => activeTags.every((tag) => i.tags.includes(tag)));
    }

    // 3. Search query filtering
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      filtered = filtered.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.description.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q) ||
          i.ingredients.some((ing) => ing.toLowerCase().includes(q))
      );
    }

    return filtered;
  }, [
    activeSection,
    activeFoodCategory,
    activeDrinkCategory,
    activeTags,
    searchQuery,
    favorites,
  ]);

  const groupedItems = useMemo(() => {
    if (activeSection === "Favorites") {
      const groups: Record<string, MenuItem[]> = {};
      const allCats = [...FOOD_CATEGORIES, ...DRINKS_CATEGORIES];
      for (const cat of allCats) {
        const catItems = filteredItems.filter((i) => i.category === cat);
        if (catItems.length > 0) groups[cat] = catItems;
      }
      return groups;
    }

    if (activeSection === "Drinks") {
      if (activeDrinkCategory !== "All") {
        return { [activeDrinkCategory]: filteredItems };
      }
      const groups: Record<string, MenuItem[]> = {};
      for (const cat of DRINKS_CATEGORIES) {
        const catItems = filteredItems.filter((i) => i.category === cat);
        if (catItems.length > 0) groups[cat] = catItems;
      }
      return groups;
    }

    // Food section
    if (activeFoodCategory !== "All") {
      return { [activeFoodCategory]: filteredItems };
    }

    const groups: Record<string, MenuItem[]> = {};
    for (const cat of FOOD_CATEGORIES) {
      const catItems = filteredItems.filter((i) => i.category === cat);
      if (catItems.length > 0) groups[cat] = catItems;
    }
    return groups;
  }, [activeSection, activeFoodCategory, activeDrinkCategory, filteredItems]);

  const showWeekendSpecials =
    activeSection === "Food" &&
    activeFoodCategory === "All" &&
    activeTags.length === 0 &&
    !searchQuery.trim() &&
    weekendSpecials.length > 0;

  const categoryDisplayNames: Record<string, string> = {
    Drinks: "Signature Cocktails & Spirits",
    Coffee: "Artisanal Coffee",
    Tea: "Infusions & Hot Teas",
    Appetizers: "Appetizers (Entradas)",
    Salads: "Salads (Ensaladas)",
    Soups: "Traditional Soups",
    Ceviches: "Classic Peruvian Ceviches",
    Entrees: "Main Courses (Segundos)",
    "To Share": "Platters To Share",
    Desserts: "Traditional Desserts (Postres)",
  };

  return (
    <div className="min-h-dvh bg-background text-foreground flex flex-col selection:bg-primary/20" data-testid="page-menu">
      {/* Brand Hero Header */}
      <header className="px-4 pt-6 pb-3 text-center bg-gradient-to-b from-card/80 to-background border-b border-border/40" data-testid="header-menu">
        <div className="max-w-md mx-auto">
          <img
            src="./InkaLogo.png"
            alt="El Inka Peruvian Cuisine Logo"
            className="mx-auto mb-2 h-14 sm:h-16 w-auto object-contain drop-shadow-xs"
          />
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 mb-1.5">
            <Sparkles className="w-3 h-3 text-primary" />
            <span className="text-[11px] font-semibold tracking-wider uppercase">Authentic Peruvian Cuisine</span>
          </div>
          <p className="text-muted-foreground text-xs leading-relaxed max-w-xs mx-auto">
            Family-owned since 2018, bringing Peru's bold flavors to your table in a warm, casual setting.
          </p>
          <div className="mt-3 flex items-center justify-center gap-2">
            <Link href="/reserve">
              <button
                type="button"
                className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-xs hover:bg-primary/95 active:scale-95 transition-all flex items-center gap-1.5"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Reserve a Table</span>
              </button>
            </Link>
          </div>
        </div>
      </header>

      {/* Persistent Sticky Filter Bar (Always visible) */}
      <FilterBar
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
        activeFoodCategory={activeFoodCategory}
        onFoodCategoryChange={setActiveFoodCategory}
        activeDrinkCategory={activeDrinkCategory}
        onDrinkCategoryChange={setActiveDrinkCategory}
        activeTags={activeTags}
        onTagToggle={handleTagToggle}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        favoritesCount={favorites.size}
        onResetFilters={handleResetFilters}
        totalResultsCount={filteredItems.length}
      />

      {/* Main Menu Grid & Content */}
      <main className="flex-1 pb-20">
        {/* Weekend Specials Carousel */}
        {showWeekendSpecials && (
          <div className="mt-4 mb-2">
            <WeekendSpecials
              items={weekendSpecials}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              onItemClick={setSelectedItem}
            />
          </div>
        )}

        {/* Grouped item grids */}
        {Object.entries(groupedItems).map(([category, catItems]) => {
          const showHeading =
            activeSection === "Favorites" ||
            activeSection === "Drinks" ||
            (activeSection === "Food" && activeFoodCategory === "All");

          const title = categoryDisplayNames[category] || category;

          return (
            <section
              key={category}
              className="mt-5 px-3.5 sm:px-6 max-w-5xl mx-auto"
              data-testid={`section-${category.toLowerCase().replace(/\s+/g, "-")}`}
            >
              {showHeading && (
                <div className="flex items-baseline justify-between gap-2 mb-3 pb-1 border-b border-border/60">
                  <h2 className="font-serif font-bold text-lg sm:text-xl text-foreground">
                    {title}
                  </h2>
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {catItems.length} {catItems.length === 1 ? "item" : "items"}
                  </span>
                </div>
              )}

              {/* Responsive Mobile-Optimized Grid */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                {catItems.map((item) => (
                  <MenuCard
                    key={item.id}
                    item={item}
                    isFavorite={favorites.has(item.id)}
                    onToggleFavorite={toggleFavorite}
                    onClick={() => setSelectedItem(item)}
                  />
                ))}
              </div>
            </section>
          );
        })}

        {/* Empty States */}
        {filteredItems.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 px-6 text-center max-w-sm mx-auto" data-testid="empty-state">
            {activeSection === "Favorites" ? (
              <>
                <div className="w-14 h-14 rounded-full bg-red-500/10 flex items-center justify-center mb-3 text-red-500">
                  <Heart className="w-7 h-7" />
                </div>
                <h3 className="font-serif font-bold text-xl text-foreground mb-1.5">No favorites saved yet</h3>
                <p className="text-muted-foreground text-xs leading-relaxed mb-4">
                  Tap the heart icon on any dish or cocktail to save it for quick ordering.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveSection("Food")}
                  className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-semibold shadow-sm active:scale-95 transition-transform"
                >
                  Explore Food Menu
                </button>
              </>
            ) : (
              <>
                <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-3 text-muted-foreground">
                  {activeSection === "Drinks" ? <Wine className="w-7 h-7" /> : <UtensilsCrossed className="w-7 h-7" />}
                </div>
                <h3 className="font-serif font-bold text-xl text-foreground mb-1.5">No items found</h3>
                <p className="text-muted-foreground text-xs leading-relaxed mb-4">
                  We couldn&apos;t find any items matching your active filters or search.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-secondary text-secondary-foreground border border-border text-xs font-semibold hover:bg-secondary/80 active:scale-95 transition-all"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset all filters</span>
                </button>
              </>
            )}
          </div>
        )}
      </main>

      {/* Brand Footer */}
      <footer className="mt-auto border-t border-border bg-card/60 backdrop-blur-xs py-8 px-4 text-center">
        <div className="max-w-md mx-auto space-y-3">
          <div className="flex items-center justify-center gap-2">
            <img src="./InkaLogo.png" alt="El Inka" className="h-6 w-auto object-contain" />
            <span className="font-serif font-bold text-sm text-foreground">El Inka Peruvian Cuisine</span>
          </div>
          <p className="text-muted-foreground text-xs leading-relaxed">
            Authentic ceviches, lomo saltado, and traditional pisco specialties.
          </p>
          <div className="flex items-center justify-center gap-3 text-xs font-medium pt-1">
            <Link href="/reserve">
              <span className="text-primary hover:underline cursor-pointer">Table Reservations</span>
            </Link>
            <span className="text-border">•</span>
            <Link href="/staff">
              <span className="text-muted-foreground hover:text-foreground cursor-pointer">Staff Portal</span>
            </Link>
          </div>
          <p className="text-[10px] text-muted-foreground pt-1">
            © {new Date().getFullYear()} El Inka. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Floating Back to Top Button */}
      {showBackToTop && (
        <button
          type="button"
          onClick={scrollToTop}
          className="fixed bottom-6 right-4 z-40 w-10 h-10 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center active:scale-90 transition-all animate-in fade-in zoom-in duration-200"
          aria-label="Scroll back to top"
        >
          <ArrowUp className="w-5 h-5" />
        </button>
      )}

      {/* Mobile-Optimized Item Modal Sheet */}
      <ItemModal
        item={selectedItem}
        isFavorite={selectedItem ? favorites.has(selectedItem.id) : false}
        onToggleFavorite={toggleFavorite}
        onClose={() => setSelectedItem(null)}
      />
    </div>
  );
}

