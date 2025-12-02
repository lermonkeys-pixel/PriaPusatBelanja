import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCard } from "@/components/ProductCard";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ArrowRight, Sparkles, TrendingUp, Award, Zap } from "lucide-react";
import type { Product, Category } from "@shared/schema";

export default function Landing() {
  const { data: featuredProducts, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products", { featured: true, limit: 8 }],
  });

  const { data: newProducts, isLoading: newLoading } = useQuery<Product[]>({
    queryKey: ["/api/products", { isNew: true, limit: 4 }],
  });

  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative h-[600px] md:h-[700px] overflow-hidden">
          <div className="absolute inset-0">
            <img
              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1920&h=1080&fit=crop"
              alt="Men's Fashion"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent" />
          </div>
          <div className="relative container mx-auto px-4 h-full flex items-center">
            <div className="max-w-xl space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span className="text-sm text-white/90">Koleksi Terbaru 2024</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-bold text-white leading-tight" data-testid="text-hero-title">
                Gaya Premium untuk{" "}
                <span className="text-amber-400">Pria Modern</span>
              </h1>
              <p className="text-lg text-white/80 max-w-md" data-testid="text-hero-description">
                Temukan koleksi eksklusif fashion pria berkualitas tinggi. 
                Dari pakaian kasual hingga formal, semua tersedia untuk Anda.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="bg-white text-black hover:bg-white/90" asChild data-testid="button-shop-now">
                  <Link href="/products">
                    Belanja Sekarang
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="border-white/30 text-white bg-white/10 backdrop-blur-sm hover:bg-white/20" asChild data-testid="button-view-collection">
                  <Link href="/products?new=true">
                    Lihat Koleksi Baru
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-3" data-testid="text-categories-title">Kategori Produk</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Jelajahi berbagai kategori produk pria premium kami
              </p>
            </div>
            
            {categoriesLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="aspect-square rounded-lg" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {categories?.map((category) => (
                  <Link key={category.id} href={`/products?category=${category.slug}`}>
                    <Card className="group overflow-hidden hover-elevate cursor-pointer h-full" data-testid={`card-category-${category.id}`}>
                      <CardContent className="p-0 relative aspect-square">
                        <img
                          src={category.imageUrl || `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop`}
                          alt={category.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                        <div className="absolute bottom-0 left-0 right-0 p-4">
                          <h3 className="text-white font-semibold text-lg" data-testid={`text-category-name-${category.id}`}>
                            {category.name}
                          </h3>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Featured Products */}
        <section className="py-16 bg-muted/50">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  <span className="text-sm font-medium text-primary">TRENDING</span>
                </div>
                <h2 className="text-3xl font-bold" data-testid="text-featured-title">Produk Unggulan</h2>
              </div>
              <Button variant="outline" asChild data-testid="button-view-all-featured">
                <Link href="/products?featured=true">
                  Lihat Semua
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </div>

            {productsLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="space-y-3">
                    <Skeleton className="aspect-[3/4] rounded-lg" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {featuredProducts?.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* New Arrivals */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <span className="text-sm font-medium text-primary">BARU TIBA</span>
                </div>
                <h2 className="text-3xl font-bold" data-testid="text-new-title">Produk Terbaru</h2>
              </div>
              <Button variant="outline" asChild data-testid="button-view-all-new">
                <Link href="/products?new=true">
                  Lihat Semua
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </div>

            {newLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="space-y-3">
                    <Skeleton className="aspect-[3/4] rounded-lg" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {newProducts?.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Why Choose Us */}
        <section className="py-16 bg-card">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-3" data-testid="text-why-title">Mengapa GENTLEMAN?</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Kami berkomitmen memberikan pengalaman belanja terbaik untuk Anda
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                  <Award className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Produk Berkualitas</h3>
                <p className="text-muted-foreground">
                  Semua produk kami dipilih dengan standar kualitas tinggi dan dijamin keasliannya
                </p>
              </div>
              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                  <Zap className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Pengiriman Cepat</h3>
                <p className="text-muted-foreground">
                  Proses pengiriman cepat dan aman ke seluruh Indonesia dengan tracking realtime
                </p>
              </div>
              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                  <Sparkles className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Layanan Premium</h3>
                <p className="text-muted-foreground">
                  Tim customer service siap membantu Anda 24/7 untuk pengalaman belanja terbaik
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-4" data-testid="text-cta-title">
              Siap untuk Tampil Lebih Stylish?
            </h2>
            <p className="text-lg opacity-90 mb-8 max-w-2xl mx-auto">
              Bergabunglah dengan ribuan pelanggan puas kami dan temukan gaya sempurna Anda hari ini
            </p>
            <Button size="lg" variant="secondary" asChild data-testid="button-cta-login">
              <a href="/api/login">
                Mulai Belanja
                <ArrowRight className="ml-2 w-5 h-5" />
              </a>
            </Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
