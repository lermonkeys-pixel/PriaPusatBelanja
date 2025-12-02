import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Truck, CreditCard, ShieldCheck, ArrowLeft, CheckCircle } from "lucide-react";
import type { CartItemWithProduct, Address } from "@shared/schema";

const checkoutSchema = z.object({
  fullName: z.string().min(3, "Nama lengkap minimal 3 karakter"),
  phone: z.string().min(10, "Nomor telepon tidak valid"),
  street: z.string().min(10, "Alamat minimal 10 karakter"),
  city: z.string().min(2, "Kota tidak valid"),
  province: z.string().min(2, "Provinsi tidak valid"),
  postalCode: z.string().min(5, "Kode pos tidak valid"),
  shippingMethod: z.enum(["regular", "express"]),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

const provinces = [
  "DKI Jakarta",
  "Jawa Barat",
  "Jawa Tengah",
  "Jawa Timur",
  "Banten",
  "Yogyakarta",
  "Bali",
  "Sumatera Utara",
  "Sumatera Selatan",
  "Kalimantan Timur",
  "Sulawesi Selatan",
];

export default function Checkout() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Silakan masuk",
        description: "Anda harus masuk untuk melakukan checkout.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: cartItems, isLoading } = useQuery<CartItemWithProduct[]>({
    queryKey: ["/api/cart"],
    enabled: isAuthenticated,
  });

  const { data: addresses } = useQuery<Address[]>({
    queryKey: ["/api/addresses"],
    enabled: isAuthenticated,
  });

  const defaultAddress = addresses?.find((a) => a.isDefault) || addresses?.[0];

  const form = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      street: "",
      city: "",
      province: "",
      postalCode: "",
      shippingMethod: "regular",
    },
  });

  useEffect(() => {
    if (defaultAddress) {
      form.reset({
        fullName: defaultAddress.fullName,
        phone: defaultAddress.phone,
        street: defaultAddress.street,
        city: defaultAddress.city,
        province: defaultAddress.province,
        postalCode: defaultAddress.postalCode,
        shippingMethod: "regular",
      });
    } else if (user) {
      form.setValue("fullName", `${user.firstName || ""} ${user.lastName || ""}`.trim());
    }
  }, [defaultAddress, user, form]);

  const createOrderMutation = useMutation({
    mutationFn: async (data: CheckoutForm) => {
      const response = await apiRequest("POST", "/api/orders", {
        shippingAddress: {
          fullName: data.fullName,
          phone: data.phone,
          street: data.street,
          city: data.city,
          province: data.province,
          postalCode: data.postalCode,
        },
        shippingMethod: data.shippingMethod,
      });
      return response as { orderNumber: string; clientSecret?: string };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      setOrderNumber(data.orderNumber);
      setOrderSuccess(true);
    },
    onError: (error: Error) => {
      toast({
        title: "Gagal membuat pesanan",
        description: error.message || "Terjadi kesalahan saat membuat pesanan.",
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

  const subtotal =
    cartItems?.reduce((sum, item) => {
      return sum + parseFloat(item.product.price) * (item.quantity || 1);
    }, 0) || 0;

  const shippingMethod = form.watch("shippingMethod");
  const shippingCost =
    shippingMethod === "express"
      ? 50000
      : subtotal >= 500000
      ? 0
      : 25000;
  const total = subtotal + shippingCost;

  const onSubmit = (data: CheckoutForm) => {
    createOrderMutation.mutate(data);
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

  if (orderSuccess) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 bg-background flex items-center justify-center py-16">
          <div className="text-center max-w-md mx-auto px-4">
            <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
            </div>
            <h1 className="text-2xl font-bold mb-2" data-testid="text-order-success">
              Pesanan Berhasil Dibuat!
            </h1>
            <p className="text-muted-foreground mb-4">
              Terima kasih atas pesanan Anda. Nomor pesanan Anda adalah:
            </p>
            <p className="text-xl font-mono font-bold mb-6" data-testid="text-order-number">
              {orderNumber}
            </p>
            <p className="text-sm text-muted-foreground mb-8">
              Kami akan segera memproses pesanan Anda dan mengirimkan notifikasi
              melalui email.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild data-testid="button-view-orders">
                <Link href="/orders">Lihat Pesanan</Link>
              </Button>
              <Button variant="outline" asChild data-testid="button-continue">
                <Link href="/products">Lanjut Belanja</Link>
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 bg-background flex items-center justify-center py-16">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Keranjang Kosong</h1>
            <p className="text-muted-foreground mb-6">
              Tidak ada produk di keranjang untuk di-checkout.
            </p>
            <Button asChild>
              <Link href="/products">Mulai Belanja</Link>
            </Button>
          </div>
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
          <div className="flex items-center gap-4 mb-8">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/cart">
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
            <h1 className="text-3xl font-bold" data-testid="text-page-title">Checkout</h1>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="grid lg:grid-cols-3 gap-8">
                {/* Checkout Form */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Shipping Address */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Truck className="w-5 h-5" />
                        Alamat Pengiriman
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="fullName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Nama Lengkap</FormLabel>
                              <FormControl>
                                <Input placeholder="Nama penerima" {...field} data-testid="input-fullname" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Nomor Telepon</FormLabel>
                              <FormControl>
                                <Input placeholder="08xxxxxxxxxx" {...field} data-testid="input-phone" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={form.control}
                        name="street"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Alamat Lengkap</FormLabel>
                            <FormControl>
                              <Input placeholder="Jl. Contoh No. 123, RT/RW" {...field} data-testid="input-street" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid sm:grid-cols-3 gap-4">
                        <FormField
                          control={form.control}
                          name="city"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Kota</FormLabel>
                              <FormControl>
                                <Input placeholder="Kota" {...field} data-testid="input-city" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="province"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Provinsi</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-province">
                                    <SelectValue placeholder="Pilih provinsi" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {provinces.map((province) => (
                                    <SelectItem key={province} value={province}>
                                      {province}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="postalCode"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Kode Pos</FormLabel>
                              <FormControl>
                                <Input placeholder="12345" {...field} data-testid="input-postalcode" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Shipping Method */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Truck className="w-5 h-5" />
                        Metode Pengiriman
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <FormField
                        control={form.control}
                        name="shippingMethod"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <RadioGroup
                                onValueChange={field.onChange}
                                value={field.value}
                                className="space-y-3"
                              >
                                <div className="flex items-center space-x-3 border rounded-lg p-4 cursor-pointer hover-elevate" data-testid="radio-regular">
                                  <RadioGroupItem value="regular" id="regular" />
                                  <Label htmlFor="regular" className="flex-1 cursor-pointer">
                                    <div className="flex justify-between items-center">
                                      <div>
                                        <p className="font-medium">Pengiriman Reguler</p>
                                        <p className="text-sm text-muted-foreground">
                                          Estimasi 3-5 hari kerja
                                        </p>
                                      </div>
                                      <span className="font-semibold">
                                        {subtotal >= 500000 ? "Gratis" : formatPrice(25000)}
                                      </span>
                                    </div>
                                  </Label>
                                </div>
                                <div className="flex items-center space-x-3 border rounded-lg p-4 cursor-pointer hover-elevate" data-testid="radio-express">
                                  <RadioGroupItem value="express" id="express" />
                                  <Label htmlFor="express" className="flex-1 cursor-pointer">
                                    <div className="flex justify-between items-center">
                                      <div>
                                        <p className="font-medium">Pengiriman Ekspres</p>
                                        <p className="text-sm text-muted-foreground">
                                          Estimasi 1-2 hari kerja
                                        </p>
                                      </div>
                                      <span className="font-semibold">{formatPrice(50000)}</span>
                                    </div>
                                  </Label>
                                </div>
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>

                  {/* Payment Method */}
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <CreditCard className="w-5 h-5" />
                        Metode Pembayaran
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="border rounded-lg p-4 bg-muted/50">
                        <div className="flex items-center gap-3 mb-3">
                          <ShieldCheck className="w-5 h-5 text-green-600" />
                          <span className="font-medium">Pembayaran Aman dengan Stripe</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Pembayaran akan diproses setelah Anda mengklik tombol "Bayar Sekarang".
                          Kami menerima Visa, Mastercard, dan berbagai metode pembayaran lainnya.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Order Summary */}
                <div>
                  <Card className="sticky top-24">
                    <CardHeader>
                      <CardTitle>Ringkasan Pesanan</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Items */}
                      <div className="space-y-3 max-h-64 overflow-y-auto">
                        {cartItems.map((item) => (
                          <div key={item.id} className="flex gap-3">
                            <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                              <img
                                src={item.product.imageUrl || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop"}
                                alt={item.product.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium line-clamp-1">{item.product.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {item.size && `${item.size}`}
                                {item.size && item.color && " / "}
                                {item.color && `${item.color}`}
                              </p>
                              <div className="flex justify-between mt-1">
                                <span className="text-xs text-muted-foreground">
                                  x{item.quantity || 1}
                                </span>
                                <span className="text-sm font-medium">
                                  {formatPrice(parseFloat(item.product.price) * (item.quantity || 1))}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <Separator />

                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Subtotal</span>
                          <span>{formatPrice(subtotal)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Ongkos Kirim</span>
                          <span>
                            {shippingCost === 0 ? (
                              <span className="text-green-600 dark:text-green-400">Gratis</span>
                            ) : (
                              formatPrice(shippingCost)
                            )}
                          </span>
                        </div>
                      </div>

                      <Separator />

                      <div className="flex justify-between text-lg font-semibold">
                        <span>Total</span>
                        <span data-testid="text-total">{formatPrice(total)}</span>
                      </div>

                      <Button
                        type="submit"
                        className="w-full"
                        size="lg"
                        disabled={createOrderMutation.isPending}
                        data-testid="button-pay"
                      >
                        {createOrderMutation.isPending ? "Memproses..." : "Bayar Sekarang"}
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </form>
          </Form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
