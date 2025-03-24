
import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Box, Edit, Mail, Phone, ShoppingCart, Star, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useProducts, useOrders } from "@/hooks/useFirestore";

const Profile = () => {
  const { user } = useAuth();
  const { data: products, isLoading: productsLoading } = useProducts();
  const { data: orders, isLoading: ordersLoading } = useOrders();
  
  // Get initial letter for avatar fallback
  const getInitials = () => {
    if (!user?.name) return "U";
    return user.name
      .split(" ")
      .map(part => part[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };
  
  // Format join date 
  const formatDate = (date: Date | null | undefined) => {
    if (!date) return "N/A";
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };
  
  const recentProducts = products?.slice(0, 5) || [];
  const recentOrders = orders?.slice(0, 5) || [];
  
  // Calculate total amount spent
  const totalSpent = recentOrders.reduce((sum, order) => {
    return sum + (typeof order.totalAmount === 'number' ? order.totalAmount : 0);
  }, 0);
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Profile</h1>
          <p className="text-muted-foreground">Manage your profile and view your activity</p>
        </div>
        <div>
          <Button>
            <Edit className="mr-2 h-4 w-4" />
            Edit Profile
          </Button>
        </div>
      </div>
      
      <div className="grid gap-6 md:grid-cols-7">
        {/* User Profile Overview */}
        <Card className="md:col-span-3">
          <CardHeader className="flex flex-row items-center gap-4">
            <Avatar className="h-14 w-14">
              <AvatarImage src="" alt={user?.name || "User"} />
              <AvatarFallback className="text-lg">{getInitials()}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle>{user?.name || "User Name"}</CardTitle>
              <CardDescription>{user?.role || "User Role"}</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <p>{user?.email || "email@example.com"}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <p>{user?.phone || "Not provided"}</p>
                </div>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <p>Member since {formatDate(new Date())}</p>
                </div>
              </div>
              
              <div className="border-t pt-4">
                <h3 className="font-medium text-sm mb-2">User Stats</h3>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-muted/40 p-3 rounded-md text-center">
                    <p className="text-2xl font-bold">{recentOrders.length}</p>
                    <p className="text-xs text-muted-foreground">Orders</p>
                  </div>
                  <div className="bg-muted/40 p-3 rounded-md text-center">
                    <p className="text-2xl font-bold">{recentProducts.length}</p>
                    <p className="text-xs text-muted-foreground">Products</p>
                  </div>
                  <div className="bg-muted/40 p-3 rounded-md text-center">
                    <p className="text-2xl font-bold">₹{totalSpent.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">Total Spent</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Activity Tabs */}
        <Card className="md:col-span-4">
          <CardHeader>
            <CardTitle>Activity Overview</CardTitle>
            <CardDescription>View your recent products and orders</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="products">
              <TabsList className="mb-4 w-full grid grid-cols-2">
                <TabsTrigger value="products" className="flex items-center gap-2">
                  <Box className="h-4 w-4" />
                  Products
                </TabsTrigger>
                <TabsTrigger value="orders" className="flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4" />
                  Orders
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="products">
                {productsLoading ? (
                  <div className="flex justify-center py-8">
                    <p>Loading products...</p>
                  </div>
                ) : recentProducts.length > 0 ? (
                  <div className="space-y-4">
                    {recentProducts.map((product) => (
                      <div key={product.id} className="flex items-center gap-3 p-3 rounded-md border">
                        <div className="h-10 w-10 bg-muted/30 rounded flex items-center justify-center">
                          <Box className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{product.name}</p>
                          <p className="text-sm text-muted-foreground truncate">
                            {product.category} • {product.sku}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">₹{product.price?.toLocaleString()}</p>
                          <Badge variant={product.stock > 10 ? "outline" : "destructive"} className="mt-1">
                            {product.stock} in stock
                          </Badge>
                        </div>
                      </div>
                    ))}
                    <Button variant="outline" className="w-full">
                      View All Products
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Box className="h-12 w-12 text-muted-foreground opacity-50" />
                    <h3 className="mt-4 text-lg font-medium">No products yet</h3>
                    <p className="text-sm text-muted-foreground">
                      Products you add will appear here
                    </p>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="orders">
                {ordersLoading ? (
                  <div className="flex justify-center py-8">
                    <p>Loading orders...</p>
                  </div>
                ) : recentOrders.length > 0 ? (
                  <div className="space-y-4">
                    {recentOrders.map((order) => (
                      <div key={order.id} className="flex items-center gap-3 p-3 rounded-md border">
                        <div className="h-10 w-10 bg-muted/30 rounded flex items-center justify-center">
                          <ShoppingCart className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">Order #{order.orderNumber || order.id?.substring(0, 8)}</p>
                          <p className="text-sm text-muted-foreground truncate">
                            {order.items?.length || 0} items • {formatDate(order.createdAt)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">₹{(typeof order.totalAmount === 'number' ? order.totalAmount : 0).toLocaleString()}</p>
                          <Badge className="mt-1" variant={order.status === 'completed' ? 'outline' : 'secondary'}>
                            {order.status || 'Processing'}
                          </Badge>
                        </div>
                      </div>
                    ))}
                    <Button variant="outline" className="w-full">
                      View All Orders
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <ShoppingCart className="h-12 w-12 text-muted-foreground opacity-50" />
                    <h3 className="mt-4 text-lg font-medium">No orders yet</h3>
                    <p className="text-sm text-muted-foreground">
                      Orders you place will appear here
                    </p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
