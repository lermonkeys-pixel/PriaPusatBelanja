import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Search, SlidersHorizontal, X, Grid3X3, LayoutGrid } from "lucide-react";
import type { Product, Category } from "@shared/schema";

export default function Products() {
  const search = useSearch();
  const [, setLocation] = useLocation();
  const params = new URLSearchParams(search);

  const [searchQuery, setSearchQuery] = useState(params.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState(params.get("category") || "");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 5000000]);
  const [sortBy, setSortBy] = useState(params.get("sort") || "newest");
  const [showFeatured, setShowFeatured] = useState(params.get("featured") === "true");
  const [showNew, setShowNew] = useState(params.get("new") === "true");
  const [gridCols, setGridCols] = useState<3 | 4>(4);
  const [filterOpen, setFilterOpen] = useState(false);

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products", { 
      search: searchQuery, 
      category: selectedCategory,
      featured: showFeatured,
      isNew: showNew,
      sort: sortBy,
    }],
  });

  const filteredProducts = products?.filter((product) => {
    const price = parseFloat(product.price);
    if (price < priceRange[0] || price > priceRange[1]) return false;
    return true;
  });

  const sortedProducts = [...(filteredProducts || [])].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return parseFloat(a.price) - parseFloat(b.price);
      case "price-high":
        return parseFloat(b.price) - parseFloat(a.price);
      case "name-asc":
        return a.name.localeCompare(b.name);
      case "name-desc":
        return b.name.localeCompare(a.name);
      case "newest":
      default:
        return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    }
  });

  const updateUrl = () => {
    const newParams = new URLSearchParams();
    if (searchQuery) newParams.set("search", searchQuery);
    if (selectedCategory) newParams.set("category", selectedCategory);
    if (sortBy !== "newest") newParams.set("sort", sortBy);
    if (showFeatured) newParams.set("featured", "true");
    if (showNew) newParams.set("new", "true");
    
    const queryString = newParams.toString();
    setLocation(queryString ? `/products?${queryString}` : "/products");
  };

  useEffect(() => {
    updateUrl();
  }, [selectedCategory, sortBy, showFeatured, showNew]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateUrl();
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("");
    setPriceRange([0, 5000000]);
    setSortBy("newest");
    setShowFeatured(false);
    setShowNew(false);
    setLocation("/products");
  };

  const hasActiveFilters = searchQuery || selectedCategory || showFeatured || showNew || priceRange[0] > 0 || priceRange[1] < 5000000;

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <Label className="text-sm font-medium">Pencarian</Label>
        <form onSubmit={handleSearch} className="mt-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Cari produk..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
              data-testid="input-search-products"
            />
          </div>
        </form>
      </div>

      <Separator />

      {/* Categories */}
      <Accordion type="single" collapsible defaultValue="categories">
        <AccordionItem value="categories" className="border-0">
          <AccordionTrigger className="py-2 text-sm font-medium">
            Kategori
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="all-categories"
                  checked={!selectedCategory}
                  onCheckedChange={() => setSelectedCategory("")}
                  data-testid="checkbox-all-categories"
                />
                <Label htmlFor="all-categories" className="text-sm cursor-pointer">
                  Semua Kategori
                </Label>
              </div>
              {categories?.map((category) => (
                <div key={category.id} className="flex items-center gap-2">
                  <Checkbox
                    id={`category-${category.id}`}
                    checked={selectedCategory === category.slug}
                    onCheckedChange={() => 
                      setSelectedCategory(selectedCategory === category.slug ? "" : category.slug)
                    }
                    data-testid={`checkbox-category-${category.slug}`}
                  />
                  <Label htmlFor={`category-${category.id}`} className="text-sm cursor-pointer">
                    {category.name}
                  </Label>
                </div>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <Separator />

      {/* Price Range */}
      <Accordion type="single" collapsible defaultValue="price">
        <AccordionItem value="price" className="border-0">
          <AccordionTrigger className="py-2 text-sm font-medium">
            Rentang Harga
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-4">
              <Slider
                min={0}
                max={5000000}
                step={100000}
                value={priceRange}
                onValueChange={(value) => setPriceRange(value as [number, number])}
                className="mt-2"
                data-testid="slider-price"
              />
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{formatPrice(priceRange[0])}</span>
                <span className="text-muted-foreground">{formatPrice(priceRange[1])}</span>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <Separator />

      {/* Quick Filters */}
      <div className="space-y-3">
        <Label className="text-sm font-medium">Filter Lainnya</Label>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Checkbox
              id="featured"
              checked={showFeatured}
              onCheckedChange={(checked) => setShowFeatured(!!checked)}
              data-testid="checkbox-featured"
            />
            <Label htmlFor="featured" className="text-sm cursor-pointer">
              Produk Unggulan
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="new"
              checked={showNew}
              onCheckedChange={(checked) => setShowNew(!!checked)}
              data-testid="checkbox-new"
            />
            <Label htmlFor="new" className="text-sm cursor-pointer">
              Produk Baru
            </Label>
          </div>
        </div>
      </div>

      {hasActiveFilters && (
        <>
          <Separator />
          <Button variant="outline" className="w-full" onClick={clearFilters} data-testid="button-clear-filters">
            <X className="w-4 h-4 mr-2" />
            Hapus Filter
          </Button>
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-background">
        <div className="container mx-auto px-4 py-8">
          {/* Page Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold" data-testid="text-page-title">
                {selectedCategory 
                  ? categories?.find(c => c.slug === selectedCategory)?.name || "Produk"
                  : showFeatured 
                    ? "Produk Unggulan"
                    : showNew
                      ? "Produk Terbaru"
                      : "Semua Produk"}
              </h1>
              <p className="text-muted-foreground mt-1" data-testid="text-product-count">
                {sortedProducts?.length || 0} produk ditemukan
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Mobile Filter */}
              <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden" data-testid="button-mobile-filter">
                    <SlidersHorizontal className="w-4 h-4 mr-2" />
                    Filter
                    {hasActiveFilters && (
                      <Badge variant="secondary" className="ml-2">
                        {(searchQuery ? 1 : 0) + (selectedCategory ? 1 : 0) + (showFeatured ? 1 : 0) + (showNew ? 1 : 0)}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[300px]">
                  <SheetHeader>
                    <SheetTitle>Filter Produk</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6">
                    <FilterContent />
                  </div>
                </SheetContent>
              </Sheet>

              {/* Sort */}
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[180px]" data-testid="select-sort">
                  <SelectValue placeholder="Urutkan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Terbaru</SelectItem>
                  <SelectItem value="price-low">Harga: Rendah ke Tinggi</SelectItem>
                  <SelectItem value="price-high">Harga: Tinggi ke Rendah</SelectItem>
                  <SelectItem value="name-asc">Nama: A-Z</SelectItem>
                  <SelectItem value="name-desc">Nama: Z-A</SelectItem>
                </SelectContent>
              </Select>

              {/* Grid Toggle */}
              <div className="hidden md:flex items-center gap-1 border rounded-lg p-1">
                <Button
                  variant={gridCols === 3 ? "secondary" : "ghost"}
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setGridCols(3)}
                  data-testid="button-grid-3"
                >
                  <Grid3X3 className="w-4 h-4" />
                </Button>
                <Button
                  variant={gridCols === 4 ? "secondary" : "ghost"}
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setGridCols(4)}
                  data-testid="button-grid-4"
                >
                  <LayoutGrid className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Active Filters */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 mb-6">
              <span className="text-sm text-muted-foreground">Filter aktif:</span>
              {searchQuery && (
                <Badge variant="secondary" className="gap-1">
                  Pencarian: {searchQuery}
                  <X
                    className="w-3 h-3 cursor-pointer"
                    onClick={() => setSearchQuery("")}
                  />
                </Badge>
              )}
              {selectedCategory && (
                <Badge variant="secondary" className="gap-1">
                  {categories?.find(c => c.slug === selectedCategory)?.name}
                  <X
                    className="w-3 h-3 cursor-pointer"
                    onClick={() => setSelectedCategory("")}
                  />
                </Badge>
              )}
              {showFeatured && (
                <Badge variant="secondary" className="gap-1">
                  Unggulan
                  <X
                    className="w-3 h-3 cursor-pointer"
                    onClick={() => setShowFeatured(false)}
                  />
                </Badge>
              )}
              {showNew && (
                <Badge variant="secondary" className="gap-1">
                  Baru
                  <X
                    className="w-3 h-3 cursor-pointer"
                    onClick={() => setShowNew(false)}
                  />
                </Badge>
              )}
            </div>
          )}

          <div className="flex gap-8">
            {/* Desktop Sidebar */}
            <aside className="hidden lg:block w-64 flex-shrink-0">
              <div className="sticky top-24">
                <FilterContent />
              </div>
            </aside>

            {/* Products Grid */}
            <div className="flex-1">
              {isLoading ? (
                <div className={`grid gap-6 ${gridCols === 3 ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'}`}>
                  {[...Array(12)].map((_, i) => (
                    <div key={i} className="space-y-3">
                      <Skeleton className="aspect-[3/4] rounded-lg" />
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                  ))}
                </div>
              ) : sortedProducts && sortedProducts.length > 0 ? (
                <div className={`grid gap-6 ${gridCols === 3 ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'}`}>
                  {sortedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2" data-testid="text-no-products">
                    Tidak ada produk ditemukan
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    Coba ubah filter atau kata kunci pencarian Anda
                  </p>
                  <Button variant="outline" onClick={clearFilters} data-testid="button-reset-filters">
                    Reset Filter
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
