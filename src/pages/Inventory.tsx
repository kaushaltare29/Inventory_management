
import React, { useState } from "react";
import { InventoryTable } from "@/components/inventory/InventoryTable";
import { Button } from "@/components/ui/button";
import { 
  PlusCircle, 
  Download,
  Filter,
  Loader2
} from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProducts, useLowStockProducts } from "@/hooks/useFirestore";
import ProductDialog from "@/components/inventory/ProductDialog";
import { ProductInput } from "@/services/firestoreService";

const Inventory: React.FC = () => {
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<(ProductInput & { id: string }) | undefined>(undefined);
  
  const { data: products, isLoading: productsLoading } = useProducts();
  const { data: lowStockProducts, isLoading: lowStockLoading } = useLowStockProducts();
  
  const handleAddProduct = () => {
    setSelectedProduct(undefined);
    setIsProductDialogOpen(true);
  };
  
  const handleEditProduct = (product: ProductInput & { id: string }) => {
    setSelectedProduct(product);
    setIsProductDialogOpen(true);
  };
  
  const closeProductDialog = () => {
    setIsProductDialogOpen(false);
  };
  
  // Filter out-of-stock products
  const outOfStockProducts = products?.filter(product => product.stock === 0) || [];
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Inventory Management</h1>
          <p className="text-muted-foreground">Manage your product inventory, track stock levels, and more.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={handleAddProduct}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Product
          </Button>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>
      
      <Tabs defaultValue="all" className="w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <TabsList>
            <TabsTrigger value="all">
              All Products
              {productsLoading && <Loader2 className="ml-2 h-3 w-3 animate-spin" />}
            </TabsTrigger>
            <TabsTrigger value="low-stock">
              Low Stock
              {lowStockLoading && <Loader2 className="ml-2 h-3 w-3 animate-spin" />}
            </TabsTrigger>
            <TabsTrigger value="out-of-stock">Out of Stock</TabsTrigger>
          </TabsList>
          
          <Button variant="outline" size="sm" className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            <span>Filter</span>
          </Button>
        </div>
        
        <TabsContent value="all" className="space-y-4">
          <InventoryTable 
            products={products} 
            isLoading={productsLoading} 
            onEdit={handleEditProduct} 
          />
        </TabsContent>
        
        <TabsContent value="low-stock">
          {lowStockLoading ? (
            <div className="flex justify-center items-center p-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <InventoryTable 
              products={lowStockProducts} 
              isLoading={lowStockLoading} 
              onEdit={handleEditProduct} 
            />
          )}
        </TabsContent>
        
        <TabsContent value="out-of-stock">
          <InventoryTable 
            products={outOfStockProducts} 
            isLoading={productsLoading} 
            onEdit={handleEditProduct} 
          />
        </TabsContent>
      </Tabs>
      
      <ProductDialog 
        isOpen={isProductDialogOpen} 
        onClose={closeProductDialog} 
        product={selectedProduct} 
      />
    </div>
  );
};

export default Inventory;
