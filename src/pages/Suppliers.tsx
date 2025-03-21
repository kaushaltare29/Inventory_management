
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
  Edit,
  Trash,
  Phone,
  Mail,
  MapPin
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

// Mock suppliers data
const mockSuppliers = [
  {
    id: "SUP001",
    name: "Tech Solutions Inc.",
    contactPerson: "John Smith",
    email: "john@techsolutions.com",
    phone: "555-123-4567",
    location: "New York, NY",
    status: "Active",
    productsSupplied: 12
  },
  {
    id: "SUP002",
    name: "Global Electronics",
    contactPerson: "Sarah Johnson",
    email: "sarah@globalelectronics.com",
    phone: "555-987-6543",
    location: "San Francisco, CA",
    status: "Active",
    productsSupplied: 28
  },
  {
    id: "SUP003",
    name: "Quality Hardware Ltd.",
    contactPerson: "Michael Brown",
    email: "michael@qualityhardware.com",
    phone: "555-456-7890",
    location: "Chicago, IL",
    status: "Inactive",
    productsSupplied: 7
  },
  {
    id: "SUP004",
    name: "Rapid Logistics",
    contactPerson: "Emma Davis",
    email: "emma@rapidlogistics.com",
    phone: "555-789-0123",
    location: "Austin, TX",
    status: "Active",
    productsSupplied: 15
  },
  {
    id: "SUP005",
    name: "Premium Components",
    contactPerson: "Robert Wilson",
    email: "robert@premiumcomponents.com",
    phone: "555-234-5678",
    location: "Seattle, WA",
    status: "Active",
    productsSupplied: 22
  }
];

const Suppliers: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  
  // Filter suppliers based on search term
  const filteredSuppliers = mockSuppliers.filter((supplier) =>
    supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.location.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Supplier Management</h1>
          <p className="text-muted-foreground">Manage your suppliers and vendor relationships.</p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          <span>Add Supplier</span>
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xl">Total Suppliers</CardTitle>
            <CardDescription>Active and inactive suppliers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{mockSuppliers.length}</div>
            <p className="text-sm text-muted-foreground mt-1">
              {mockSuppliers.filter(s => s.status === "Active").length} active
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xl">Products Supplied</CardTitle>
            <CardDescription>Total unique products</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {mockSuppliers.reduce((sum, supplier) => sum + supplier.productsSupplied, 0)}
            </div>
            <p className="text-sm text-muted-foreground mt-1">Across all suppliers</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xl">New This Month</CardTitle>
            <CardDescription>Recently added suppliers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">2</div>
            <p className="text-sm text-muted-foreground mt-1">+2 from last month</p>
          </CardContent>
        </Card>
      </div>
      
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search suppliers..."
              className="pl-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Contact Person</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Products</TableHead>
                  <TableHead className="w-[80px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSuppliers.length > 0 ? (
                  filteredSuppliers.map((supplier) => (
                    <TableRow key={supplier.id}>
                      <TableCell className="font-medium">{supplier.id}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{supplier.name}</div>
                          <div className="flex items-center text-xs text-muted-foreground mt-1">
                            <Mail className="h-3 w-3 mr-1" />
                            {supplier.email}
                          </div>
                          <div className="flex items-center text-xs text-muted-foreground mt-1">
                            <Phone className="h-3 w-3 mr-1" />
                            {supplier.phone}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{supplier.contactPerson}</TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <MapPin className="h-3 w-3 mr-1" />
                          {supplier.location}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={supplier.status === "Active" ? "default" : "outline"}
                        >
                          {supplier.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{supplier.productsSupplied}</TableCell>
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
                              <Edit className="mr-2 h-4 w-4" />
                              <span>Edit</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem className="flex items-center text-destructive">
                              <Trash className="mr-2 h-4 w-4" />
                              <span>Delete</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      No suppliers found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Suppliers;
