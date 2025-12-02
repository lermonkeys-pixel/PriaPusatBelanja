import { Link } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, ShoppingBag, Star } from "lucide-react";
import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
  showQuickAdd?: boolean;
}

export function ProductCard({ product, showQuickAdd = true }: ProductCardProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const addToCartMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/cart", {
        productId: product.id,
        quantity: 1,
        size: product.sizes?.[0] || null,
        color: product.colors?.[0] || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Ditambahkan ke keranjang",
        description: `${product.name} berhasil ditambahkan ke keranjang.`,
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Silakan masuk",
          description: "Anda harus masuk untuk menambahkan produk ke keranjang.",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Gagal",
        description: "Gagal menambahkan produk ke keranjang.",
        variant: "destructive",
      });
    },
  });

  const addToWishlistMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/wishlist", {
        productId: product.id,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
      toast({
        title: "Ditambahkan ke wishlist",
        description: `${product.name} berhasil ditambahkan ke wishlist.`,
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Silakan masuk",
          description: "Anda harus masuk untuk menambahkan produk ke wishlist.",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Gagal",
        description: "Gagal menambahkan produk ke wishlist.",
        variant: "destructive",
      });
    },
  });

  const formatPrice = (price: string | number) => {
    const numPrice = typeof price === "string" ? parseFloat(price) : price;
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(numPrice);
  };

  const discount = product.originalPrice
    ? Math.round(
        ((parseFloat(product.originalPrice) - parseFloat(product.price)) /
          parseFloat(product.originalPrice)) *
          100
      )
    : 0;

  return (
    <Card className="group overflow-visible border-0 bg-transparent shadow-none" data-testid={`card-product-${product.id}`}>
      <CardContent className="p-0 space-y-3">
        {/* Image Container */}
        <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-muted">
          <Link href={`/products/${product.slug}`}>
            <img
              src={product.imageUrl || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=500&fit=crop"}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              data-testid={`img-product-${product.id}`}
            />
          </Link>

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1">
            {product.isNew && (
              <Badge variant="secondary" className="text-xs" data-testid={`badge-new-${product.id}`}>
                BARU
              </Badge>
            )}
            {discount > 0 && (
              <Badge variant="destructive" className="text-xs" data-testid={`badge-discount-${product.id}`}>
                -{discount}%
              </Badge>
            )}
          </div>

          {/* Quick Actions */}
          {showQuickAdd && (
            <div className="absolute bottom-3 left-3 right-3 flex gap-2 opacity-0 translate-y-2 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
              <Button
                size="sm"
                className="flex-1"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!isAuthenticated) {
                    window.location.href = "/api/login";
                    return;
                  }
                  addToCartMutation.mutate();
                }}
                disabled={addToCartMutation.isPending}
                data-testid={`button-add-cart-${product.id}`}
              >
                <ShoppingBag className="w-4 h-4 mr-2" />
                {addToCartMutation.isPending ? "..." : "Tambah"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="bg-background/80 backdrop-blur-sm"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!isAuthenticated) {
                    window.location.href = "/api/login";
                    return;
                  }
                  addToWishlistMutation.mutate();
                }}
                disabled={addToWishlistMutation.isPending}
                data-testid={`button-wishlist-${product.id}`}
              >
                <Heart className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-1">
          <Link href={`/products/${product.slug}`}>
            <h3 className="font-medium text-sm leading-tight line-clamp-2 hover:text-primary transition-colors" data-testid={`text-product-name-${product.id}`}>
              {product.name}
            </h3>
          </Link>

          {/* Rating */}
          {parseFloat(product.rating || "0") > 0 && (
            <div className="flex items-center gap-1" data-testid={`rating-${product.id}`}>
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="text-xs text-muted-foreground">
                {parseFloat(product.rating || "0").toFixed(1)} ({product.reviewCount})
              </span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-base" data-testid={`text-price-${product.id}`}>
              {formatPrice(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-sm text-muted-foreground line-through" data-testid={`text-original-price-${product.id}`}>
                {formatPrice(product.originalPrice)}
              </span>
            )}
          </div>

          {/* Colors */}
          {product.colors && product.colors.length > 0 && (
            <div className="flex items-center gap-1 pt-1">
              {product.colors.slice(0, 4).map((color, idx) => (
                <div
                  key={idx}
                  className="w-4 h-4 rounded-full border border-border"
                  style={{ backgroundColor: color.toLowerCase() }}
                  title={color}
                  data-testid={`color-swatch-${product.id}-${idx}`}
                />
              ))}
              {product.colors.length > 4 && (
                <span className="text-xs text-muted-foreground ml-1">
                  +{product.colors.length - 4}
                </span>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
