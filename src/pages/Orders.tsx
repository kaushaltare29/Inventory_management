
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent 
} from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Plus,
  Search,
  MoreHorizontal,
  Eye,
  FileText,
  Clock,
  Calendar,
  Truck,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Mock orders data
const mockOrders = [
  {
    id: "ORD-2023-001",
    customer: "Acme Corporation",
    items: 8,
    total: 1249.99,
    status: "Delivered",
    date: "2023-06-15",
    delivery: "2023-06-18"
  },
  {
    id: "ORD-2023-002",
    customer: "TechStart Inc.",
    items: 3,
    total: 459.50,
    status: "Processing",
    date: "2023-06-17",
    delivery: "Pending"
  },
  {
    id: "ORD-2023-003",
    customer: "Global Traders",
    items: 12,
    total: 2789.95,
    status: "Shipped",
    date: "2023-06-12",
    delivery: "2023-06-20"
  },
  {
    id: "ORD-2023-004",
    customer: "Local Market",
    items: 5,
    total: 599.99,
    status: "Cancelled",
    date: "2023-06-10",
    delivery: "N/A"
  },
  {
    id: "ORD-2023-005",
    customer: "City Hospital",
    items: 15,
    total: 4250.00,
    status: "Delivered",
    date: "2023-06-01",
    delivery: "2023-06-05"
  },
  {
    id: "ORD-2023-006",
    customer: "School District #5",
    items: 25,
    total: 3750.25,
    status: "Processing",
    date: "2023-06-18",
    delivery: "Pending"
  }
];

const getStatusBadge = (status: string) => {
  switch (status) {
    case "Delivered":
      return <Badge className="bg-green-500 hover:bg-green-600">Delivered</Badge>;
    case "Processing":
      return <Badge variant="outline" className="text-blue-500 border-blue-500">Processing</Badge>;
    case "Shipped":
      return <Badge className="bg-yellow-500 hover:bg-yellow-600">Shipped</Badge>;
    case "Cancelled":
      return <Badge variant="destructive">Cancelled</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

const Orders: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  
  // Filter orders based on search term
  const filteredOrders = mockOrders.filter((order) =>
    order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    order.customer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get counts for different status types
  const statusCounts = {
    processing: mockOrders.filter(o => o.status === "Processing").length,
    shipped: mockOrders.filter(o => o.status === "Shipped").length,
    delivered: mockOrders.filter(o => o.status === "Delivered").length,
    cancelled: mockOrders.filter(o => o.status === "Cancelled").length
  };
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Order Management</h1>
          <p className="text-muted-foreground">Track, process, and manage customer orders.</p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          <span>Create Order</span>
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Processing</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div className="text-2xl font-bold">{statusCounts.processing}</div>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Shipped</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div className="text-2xl font-bold">{statusCounts.shipped}</div>
            <Truck className="h-4 w-4 text-yellow-500" />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Delivered</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div className="text-2xl font-bold">{statusCounts.delivered}</div>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Cancelled</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div className="text-2xl font-bold">{statusCounts.cancelled}</div>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardContent>
        </Card>
      </div>
      
      <Tabs defaultValue="all" className="w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <TabsList>
            <TabsTrigger value="all">All Orders</TabsTrigger>
            <TabsTrigger value="processing">Processing</TabsTrigger>
            <TabsTrigger value="shipped">Shipped</TabsTrigger>
            <TabsTrigger value="delivered">Delivered</TabsTrigger>
          </TabsList>
          
          <div className="relative w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search orders..."
              className="pl-9 w-full sm:w-[300px]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <TabsContent value="all">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Order Date</TableHead>
                    <TableHead className="w-[80px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.length > 0 ? (
                    filteredOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.id}</TableCell>
                        <TableCell>{order.customer}</TableCell>
                        <TableCell>{order.items}</TableCell>
                        <TableCell>${order.total.toFixed(2)}</TableCell>
                        <TableCell>{getStatusBadge(order.status)}</TableCell>
                        <TableCell>
                          <div className="flex items-center">
                            <Calendar className="mr-2 h-4 w-4" />
                            {order.date}
                          </div>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Open menu</span>
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem className="flex items-center">
                                <Eye className="mr-2 h-4 w-4" />
                                <span>View Details</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem className="flex items-center">
                                <FileText className="mr-2 h-4 w-4" />
                                <span>Generate Invoice</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center">
                        No orders found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="processing">
          <Card>
            <CardHeader>
              <CardTitle>Processing Orders</CardTitle>
              <CardDescription>Orders currently being processed.</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Similar table structure with filtered data */}
              <p className="text-center py-6">Showing {statusCounts.processing} orders in processing status.</p>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="shipped">
          <Card>
            <CardHeader>
              <CardTitle>Shipped Orders</CardTitle>
              <CardDescription>Orders that have been shipped but not delivered yet.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-center py-6">Showing {statusCounts.shipped} orders in shipped status.</p>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="delivered">
          <Card>
            <CardHeader>
              <CardTitle>Delivered Orders</CardTitle>
              <CardDescription>Orders that have been successfully delivered.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-center py-6">Showing {statusCounts.delivered} orders in delivered status.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Orders;
