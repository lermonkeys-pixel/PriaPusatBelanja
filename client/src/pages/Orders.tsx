import { useEffect } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Package, ArrowRight, ShoppingBag, Clock, CheckCircle, XCircle, Truck } from "lucide-react";
import type { OrderWithItems } from "@shared/schema";

const statusConfig: Record<string, { label: string; icon: React.ReactNode; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "Menunggu Pembayaran", icon: <Clock className="w-4 h-4" />, variant: "secondary" },
  processing: { label: "Diproses", icon: <Package className="w-4 h-4" />, variant: "default" },
  shipped: { label: "Dikirim", icon: <Truck className="w-4 h-4" />, variant: "default" },
  completed: { label: "Selesai", icon: <CheckCircle className="w-4 h-4" />, variant: "outline" },
  cancelled: { label: "Dibatalkan", icon: <XCircle className="w-4 h-4" />, variant: "destructive" },
};

export default function Orders() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Silakan masuk",
        description: "Anda harus masuk untuk melihat pesanan.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: orders, isLoading } = useQuery<OrderWithItems[]>({
    queryKey: ["/api/orders"],
    enabled: isAuthenticated,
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

  const formatDate = (date: string | Date | null) => {
    if (!date) return "-";
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(date));
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 bg-background flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground">Memuat...</div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-background">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-8" data-testid="text-page-title">Pesanan Saya</h1>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <div className="flex justify-between">
                      <Skeleton className="h-5 w-32" />
                      <Skeleton className="h-6 w-24" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex gap-4">
                        <Skeleton className="w-16 h-16 rounded-lg" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-4 w-1/2" />
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : !orders || orders.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <ShoppingBag className="w-8 h-8 text-muted-foreground" />
              </div>
              <h2 className="text-xl font-semibold mb-2" data-testid="text-no-orders">
                Belum ada pesanan
              </h2>
              <p className="text-muted-foreground mb-6">
                Anda belum memiliki pesanan. Yuk mulai belanja!
              </p>
              <Button asChild data-testid="button-start-shopping">
                <Link href="/products">
                  Mulai Belanja
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const status = statusConfig[order.status || "pending"];
                return (
                  <Card key={order.id} data-testid={`card-order-${order.id}`}>
                    <CardHeader className="pb-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="space-y-1">
                          <p className="font-mono text-sm text-muted-foreground">
                            Order #{order.orderNumber}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {formatDate(order.createdAt)}
                          </p>
                        </div>
                        <Badge variant={status.variant} className="gap-1 w-fit">
                          {status.icon}
                          {status.label}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Order Items */}
                      <div className="space-y-3">
                        {order.items?.slice(0, 2).map((item) => (
                          <div key={item.id} className="flex gap-3">
                            <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                              <img
                                src={item.productImage || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop"}
                                alt={item.productName}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium line-clamp-1">{item.productName}</p>
                              <p className="text-sm text-muted-foreground">
                                {item.size && `Ukuran: ${item.size}`}
                                {item.size && item.color && " · "}
                                {item.color && `Warna: ${item.color}`}
                              </p>
                              <div className="flex justify-between mt-1">
                                <span className="text-sm text-muted-foreground">
                                  x{item.quantity}
                                </span>
                                <span className="text-sm font-medium">
                                  {formatPrice(parseFloat(item.price) * item.quantity)}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                        {order.items && order.items.length > 2 && (
                          <p className="text-sm text-muted-foreground">
                            +{order.items.length - 2} produk lainnya
                          </p>
                        )}
                      </div>

                      <Separator />

                      {/* Order Total */}
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Total Pesanan</span>
                        <span className="text-lg font-bold" data-testid={`text-order-total-${order.id}`}>
                          {formatPrice(order.total)}
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" asChild data-testid={`button-view-order-${order.id}`}>
                          <Link href={`/orders/${order.id}`}>Lihat Detail</Link>
                        </Button>
                        {order.status === "completed" && (
                          <Button variant="outline" size="sm" data-testid={`button-reorder-${order.id}`}>
                            Pesan Lagi
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
