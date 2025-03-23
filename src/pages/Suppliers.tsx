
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
  MapPin,
  Loader2
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useSuppliers, useDeleteSupplier } from "@/hooks/useFirestore";
import { Supplier } from "@/services/firestoreService";
import SupplierDialog from "@/components/suppliers/SupplierDialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

const Suppliers: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isSupplierDialogOpen, setIsSupplierDialogOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<(Supplier & { id: string }) | undefined>(undefined);
  const [deleteSupplierID, setDeleteSupplierID] = useState<string | null>(null);
  
  const { data: suppliers = [], isLoading } = useSuppliers();
  const { mutate: deleteSupplier, isPending: isDeleting } = useDeleteSupplier();
  
  // Filter suppliers based on search term
  const filteredSuppliers = suppliers.filter((supplier) =>
    supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
    supplier.location.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const handleAddSupplier = () => {
    setSelectedSupplier(undefined);
    setIsSupplierDialogOpen(true);
  };
  
  const handleEditSupplier = (supplier: Supplier & { id: string }) => {
    setSelectedSupplier(supplier);
    setIsSupplierDialogOpen(true);
  };
  
  const closeSupplierDialog = () => {
    setIsSupplierDialogOpen(false);
  };
  
  const confirmDelete = (id: string) => {
    setDeleteSupplierID(id);
  };
  
  const handleDelete = () => {
    if (deleteSupplierID) {
      deleteSupplier(deleteSupplierID, {
        onSuccess: () => {
          setDeleteSupplierID(null);
        },
        onError: (error) => {
          toast.error(`Error deleting supplier: ${error instanceof Error ? error.message : "Unknown error"}`);
        }
      });
    }
  };
  
  const closeDeleteDialog = () => {
    setDeleteSupplierID(null);
  };
  
  // Calculate dashboard statistics
  const activeSuppliersCount = suppliers.filter(s => s.status === "Active").length;
  
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full p-20">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Supplier Management</h1>
          <p className="text-muted-foreground">Manage your suppliers and vendor relationships.</p>
        </div>
        <Button className="flex items-center gap-2" onClick={handleAddSupplier}>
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
            <div className="text-3xl font-bold">{suppliers.length}</div>
            <p className="text-sm text-muted-foreground mt-1">
              {activeSuppliersCount} active
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xl">Active Suppliers</CardTitle>
            <CardDescription>Currently active suppliers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {activeSuppliersCount}
            </div>
            <p className="text-sm text-muted-foreground mt-1">Ready for orders</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xl">Inactive Suppliers</CardTitle>
            <CardDescription>Currently inactive suppliers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{suppliers.length - activeSuppliersCount}</div>
            <p className="text-sm text-muted-foreground mt-1">Not accepting orders</p>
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
                  <TableHead>Supplier</TableHead>
                  <TableHead>Contact Person</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[80px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSuppliers.length > 0 ? (
                  filteredSuppliers.map((supplier) => (
                    <TableRow key={supplier.id}>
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
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreHorizontal className="h-4 w-4" />
                              <span className="sr-only">Open menu</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem 
                              onClick={() => handleEditSupplier(supplier)}
                              className="flex items-center"
                            >
                              <Edit className="mr-2 h-4 w-4" />
                              <span>Edit</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => confirmDelete(supplier.id)}
                              className="flex items-center text-destructive"
                            >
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
                    <TableCell colSpan={5} className="h-24 text-center">
                      {searchTerm ? "No suppliers found matching your search." : "No suppliers found."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
      
      <SupplierDialog 
        isOpen={isSupplierDialogOpen} 
        onClose={closeSupplierDialog} 
        supplier={selectedSupplier} 
      />
      
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteSupplierID} onOpenChange={closeDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the supplier from your system.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Suppliers;
