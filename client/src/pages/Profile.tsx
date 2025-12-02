import { useEffect } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  User,
  Mail,
  Package,
  Heart,
  MapPin,
  Settings,
  LogOut,
  ChevronRight,
  ShoppingBag,
} from "lucide-react";
import type { Order, Address } from "@shared/schema";

export default function Profile() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Silakan masuk",
        description: "Anda harus masuk untuk melihat profil.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: recentOrders, isLoading: ordersLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders", { limit: 3 }],
    enabled: isAuthenticated,
  });

  const { data: addresses } = useQuery<Address[]>({
    queryKey: ["/api/addresses"],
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
      month: "short",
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

  const menuItems = [
    { href: "/orders", icon: Package, label: "Pesanan Saya", description: "Lihat riwayat pesanan" },
    { href: "/wishlist", icon: Heart, label: "Wishlist", description: "Produk yang disimpan" },
    { href: "/addresses", icon: MapPin, label: "Alamat", description: "Kelola alamat pengiriman" },
    { href: "/settings", icon: Settings, label: "Pengaturan", description: "Pengaturan akun" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Profile Card */}
            <div className="lg:col-span-1">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex flex-col items-center text-center">
                    <Avatar className="w-24 h-24 mb-4">
                      <AvatarImage src={user?.profileImageUrl || undefined} className="object-cover" />
                      <AvatarFallback className="text-2xl">
                        {user?.firstName?.[0] || user?.email?.[0]?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <h1 className="text-xl font-bold" data-testid="text-user-name">
                      {user?.firstName} {user?.lastName}
                    </h1>
                    <p className="text-sm text-muted-foreground" data-testid="text-user-email">
                      {user?.email}
                    </p>
                    {user?.isAdmin && (
                      <Badge variant="secondary" className="mt-2">
                        Admin
                      </Badge>
                    )}
                  </div>

                  <Separator className="my-6" />

                  <nav className="space-y-1">
                    {menuItems.map((item) => (
                      <Link key={item.href} href={item.href}>
                        <div className="flex items-center justify-between p-3 rounded-lg hover-elevate cursor-pointer" data-testid={`link-${item.label.toLowerCase().replace(/\s+/g, '-')}`}>
                          <div className="flex items-center gap-3">
                            <item.icon className="w-5 h-5 text-muted-foreground" />
                            <div>
                              <p className="font-medium text-sm">{item.label}</p>
                              <p className="text-xs text-muted-foreground">{item.description}</p>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        </div>
                      </Link>
                    ))}
                  </nav>

                  <Separator className="my-6" />

                  <Button variant="outline" className="w-full" asChild data-testid="button-logout">
                    <a href="/api/logout">
                      <LogOut className="w-4 h-4 mr-2" />
                      Keluar
                    </a>
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <Package className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <p className="text-2xl font-bold" data-testid="text-total-orders">
                      {recentOrders?.length || 0}
                    </p>
                    <p className="text-xs text-muted-foreground">Total Pesanan</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <ShoppingBag className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <p className="text-2xl font-bold">
                      {recentOrders?.filter(o => o.status === 'processing' || o.status === 'shipped').length || 0}
                    </p>
                    <p className="text-xs text-muted-foreground">Dalam Proses</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <Heart className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <p className="text-2xl font-bold">-</p>
                    <p className="text-xs text-muted-foreground">Wishlist</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <MapPin className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <p className="text-2xl font-bold">{addresses?.length || 0}</p>
                    <p className="text-xs text-muted-foreground">Alamat</p>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Orders */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Pesanan Terbaru</CardTitle>
                    <CardDescription>Riwayat pesanan terakhir Anda</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" asChild data-testid="button-view-all-orders">
                    <Link href="/orders">Lihat Semua</Link>
                  </Button>
                </CardHeader>
                <CardContent>
                  {ordersLoading ? (
                    <div className="space-y-4">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="flex justify-between items-center">
                          <div className="space-y-2">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-3 w-24" />
                          </div>
                          <Skeleton className="h-6 w-20" />
                        </div>
                      ))}
                    </div>
                  ) : !recentOrders || recentOrders.length === 0 ? (
                    <div className="text-center py-8">
                      <Package className="w-12 h-12 mx-auto mb-3 text-muted-foreground" />
                      <p className="text-muted-foreground">Belum ada pesanan</p>
                      <Button variant="outline" size="sm" className="mt-3" asChild>
                        <Link href="/products">Mulai Belanja</Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {recentOrders.map((order) => (
                        <div key={order.id} className="flex justify-between items-center p-3 rounded-lg hover-elevate cursor-pointer" data-testid={`order-item-${order.id}`}>
                          <Link href={`/orders/${order.id}`} className="flex-1">
                            <div>
                              <p className="font-medium">#{order.orderNumber}</p>
                              <p className="text-sm text-muted-foreground">
                                {formatDate(order.createdAt)}
                              </p>
                            </div>
                          </Link>
                          <div className="text-right">
                            <p className="font-semibold">{formatPrice(order.total)}</p>
                            <Badge variant={
                              order.status === 'completed' ? 'outline' :
                              order.status === 'cancelled' ? 'destructive' : 'secondary'
                            } className="text-xs">
                              {order.status === 'pending' ? 'Menunggu' :
                               order.status === 'processing' ? 'Diproses' :
                               order.status === 'shipped' ? 'Dikirim' :
                               order.status === 'completed' ? 'Selesai' : 'Dibatalkan'}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Default Address */}
              {addresses && addresses.length > 0 && (
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Alamat Utama</CardTitle>
                      <CardDescription>Alamat pengiriman default</CardDescription>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link href="/addresses">Kelola</Link>
                    </Button>
                  </CardHeader>
                  <CardContent>
                    {(() => {
                      const defaultAddress = addresses.find(a => a.isDefault) || addresses[0];
                      return (
                        <div className="p-4 rounded-lg border">
                          <p className="font-medium">{defaultAddress.fullName}</p>
                          <p className="text-sm text-muted-foreground">{defaultAddress.phone}</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            {defaultAddress.street}, {defaultAddress.city}, {defaultAddress.province} {defaultAddress.postalCode}
                          </p>
                          {defaultAddress.isDefault && (
                            <Badge variant="secondary" className="mt-2">Utama</Badge>
                          )}
                        </div>
                      );
                    })()}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
