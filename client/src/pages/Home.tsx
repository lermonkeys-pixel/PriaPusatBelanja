import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ProductCard } from "@/components/ProductCard";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ArrowRight, Sparkles, TrendingUp, Clock, Package, Heart } from "lucide-react";
import type { Product, Category, Order } from "@shared/schema";

export default function Home() {
  const { user } = useAuth();

  const { data: featuredProducts, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products", { featured: true, limit: 8 }],
  });

  const { data: newProducts, isLoading: newLoading } = useQuery<Product[]>({
    queryKey: ["/api/products", { isNew: true, limit: 4 }],
  });

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: recentOrders } = useQuery<Order[]>({
    queryKey: ["/api/orders", { limit: 3 }],
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Welcome Section */}
        <section className="bg-gradient-to-br from-primary/10 via-background to-accent/10 py-12">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <p className="text-muted-foreground mb-1">Selamat datang kembali,</p>
                <h1 className="text-3xl md:text-4xl font-bold" data-testid="text-welcome">
                  {user?.firstName || "Pelanggan"} {user?.lastName || ""}
                </h1>
                <p className="text-muted-foreground mt-2">
                  Temukan produk terbaru yang sesuai dengan gaya Anda
                </p>
              </div>
              <div className="flex gap-3">
                <Link href="/products">
                  <Button data-testid="button-browse">
                    Jelajahi Produk
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/orders">
                  <Button variant="outline" data-testid="button-my-orders">
                    <Package className="mr-2 w-4 h-4" />
                    Pesanan Saya
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Stats */}
        {recentOrders && recentOrders.length > 0 && (
          <section className="py-8 border-b">
            <div className="container mx-auto px-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="hover-elevate">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <Package className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Pesanan Aktif</p>
                      <p className="text-2xl font-bold" data-testid="text-active-orders">
                        {recentOrders.filter(o => o.status !== 'completed' && o.status !== 'cancelled').length}
                      </p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="hover-elevate">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <Clock className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Pesanan</p>
                      <p className="text-2xl font-bold" data-testid="text-total-orders">
                        {recentOrders.length}
                      </p>
                    </div>
                  </CardContent>
                </Card>
                <Link href="/wishlist">
                  <Card className="hover-elevate cursor-pointer h-full">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <Heart className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Wishlist</p>
                        <p className="text-lg font-medium">Lihat Wishlist Anda</p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Categories */}
        <section className="py-12 bg-background">
          <div className="container mx-auto px-4">
            <h2 className="text-2xl font-bold mb-6" data-testid="text-categories">Kategori</h2>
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
                        <h3 className="text-white font-semibold text-lg">
                          {category.name}
                        </h3>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Products */}
        <section className="py-12 bg-muted/50">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  <span className="text-sm font-medium text-primary">TRENDING</span>
                </div>
                <h2 className="text-2xl font-bold" data-testid="text-featured">Produk Unggulan</h2>
              </div>
              <Button variant="outline" asChild>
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
        <section className="py-12 bg-background">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <span className="text-sm font-medium text-primary">BARU</span>
                </div>
                <h2 className="text-2xl font-bold" data-testid="text-new-arrivals">Produk Terbaru</h2>
              </div>
              <Button variant="outline" asChild>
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
      </main>

      <Footer />
    </div>
  );
}
