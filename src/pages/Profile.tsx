
import React from "react";
import { useAuth } from "@/context/AuthContext";
import { useProducts, useOrders } from "@/hooks/useFirestore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Box, FileText, Loader2, Package, ShoppingBag, User } from "lucide-react";

const Profile: React.FC = () => {
  const { user } = useAuth();
  const { data: products, isLoading: productsLoading } = useProducts();
  const { data: orders, isLoading: ordersLoading } = useOrders();
  
  // Get recent products (last 5)
  const recentProducts = products 
    ? [...products].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 5)
    : [];
    
  // Get recent orders (last 5)
  const recentOrders = orders 
    ? [...orders].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 5)
    : [];
    
  if (!user) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <p className="text-muted-foreground">Please log in to view your profile.</p>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">My Profile</h1>
      </div>
      
      <div className="grid gap-6 md:grid-cols-3">
        {/* User Info Card */}
        <Card className="md:col-span-1">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl">User Information</CardTitle>
            <CardDescription>Your account details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-center py-4">
              <div className="relative">
                <div className="h-24 w-24 rounded-full bg-muted flex items-center justify-center">
                  <User className="h-12 w-12 text-muted-foreground" />
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Name</span>
                <span className="font-medium">{user.name}</span>
              </div>
              
              <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Email</span>
                <span className="font-medium">{user.email}</span>
              </div>
              
              <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Role</span>
                <Badge variant="outline" className="w-fit mt-1">
                  {user.role || "User"}
                </Badge>
              </div>
              
              <div className="flex flex-col">
                <span className="text-sm text-muted-foreground">Member Since</span>
                <span className="font-medium">
                  {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
                </span>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="outline" className="w-full">Edit Profile</Button>
          </CardFooter>
        </Card>
        
        {/* Overview Tabs */}
        <Card className="md:col-span-2">
          <Tabs defaultValue="products" className="w-full">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Activity Overview</CardTitle>
                <TabsList>
                  <TabsTrigger value="products">
                    <Package className="h-4 w-4 mr-2" />
                    Products
                  </TabsTrigger>
                  <TabsTrigger value="orders">
                    <ShoppingBag className="h-4 w-4 mr-2" />
                    Orders
                  </TabsTrigger>
                </TabsList>
              </div>
              <CardDescription>
                View your recent products and orders
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <TabsContent value="products" className="mt-0">
                {productsLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : recentProducts.length > 0 ? (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead className="text-right">Stock</TableHead>
                          <TableHead className="text-right">Price</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {recentProducts.map((product) => (
                          <TableRow key={product.id}>
                            <TableCell className="font-medium">{product.name}</TableCell>
                            <TableCell>{product.category}</TableCell>
                            <TableCell className="text-right">{product.stock}</TableCell>
                            <TableCell className="text-right">₹{product.price.toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Box className="h-12 w-12 text-muted-foreground opacity-50" />
                    <h3 className="mt-4 text-lg font-medium">No products found</h3>
                    <p className="text-sm text-muted-foreground">You haven't added any products yet.</p>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="orders" className="mt-0">
                {ordersLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : recentOrders.length > 0 ? (
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Order #</TableHead>
                          <TableHead>Customer</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {recentOrders.map((order) => (
                          <TableRow key={order.id}>
                            <TableCell className="font-medium">{order.orderNumber}</TableCell>
                            <TableCell>{order.customerName}</TableCell>
                            <TableCell>
                              <Badge 
                                variant={
                                  order.status === "Delivered" ? "default" : 
                                  order.status === "Shipped" ? "secondary" :
                                  order.status === "Cancelled" ? "destructive" : "outline"
                                }
                              >
                                {order.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">₹{order.total.toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <FileText className="h-12 w-12 text-muted-foreground opacity-50" />
                    <h3 className="mt-4 text-lg font-medium">No orders found</h3>
                    <p className="text-sm text-muted-foreground">You haven't created any orders yet.</p>
                  </div>
                )}
              </TabsContent>
            </CardContent>
            
            <CardFooter className="flex justify-between">
              <TabsContent value="products" className="w-full mt-0">
                <Button variant="outline" className="w-full flex items-center justify-center">
                  View All Products
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </TabsContent>
              
              <TabsContent value="orders" className="w-full mt-0">
                <Button variant="outline" className="w-full flex items-center justify-center">
                  View All Orders
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </TabsContent>
            </CardFooter>
          </Tabs>
        </Card>
      </div>
      
      {/* Statistics Section */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {productsLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : products?.length || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Items in your inventory
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {ordersLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : orders?.length || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Orders processed
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue</CardTitle>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-muted-foreground"
            >
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {ordersLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                `₹${orders?.reduce((sum, order) => sum + order.total, 0).toFixed(2) || "0.00"}`
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Total sales amount
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Profile;
