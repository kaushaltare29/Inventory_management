
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { 
  productService, 
  supplierService, 
  orderService,
  Product,
  ProductInput,
  Supplier,
  SupplierInput,
  Order,
  OrderInput
} from "@/services/firestoreService";

// Products hooks
export const useProducts = () => {
  return useQuery({
    queryKey: ["products"],
    queryFn: productService.getProducts
  });
};

export const useProduct = (id: string) => {
  return useQuery({
    queryKey: ["products", id],
    queryFn: () => productService.getProduct(id),
    enabled: !!id // Only run if id is provided
  });
};

export const useAddProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (product: ProductInput) => productService.addProduct(product),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product added successfully");
    },
    onError: (error) => {
      toast.error(`Failed to add product: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  });
};

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, product }: { id: string, product: Partial<ProductInput> }) => 
      productService.updateProduct(id, product),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["products", variables.id] });
      toast.success("Product updated successfully");
    },
    onError: (error) => {
      toast.error(`Failed to update product: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  });
};

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => productService.deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product deleted successfully");
    },
    onError: (error) => {
      toast.error(`Failed to delete product: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  });
};

export const useLowStockProducts = () => {
  return useQuery({
    queryKey: ["products", "low-stock"],
    queryFn: productService.getLowStockProducts
  });
};

// Suppliers hooks
export const useSuppliers = () => {
  return useQuery({
    queryKey: ["suppliers"],
    queryFn: supplierService.getSuppliers
  });
};

export const useSupplier = (id: string) => {
  return useQuery({
    queryKey: ["suppliers", id],
    queryFn: () => supplierService.getSupplier(id),
    enabled: !!id
  });
};

export const useAddSupplier = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (supplier: SupplierInput) => supplierService.addSupplier(supplier),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      toast.success("Supplier added successfully");
    },
    onError: (error) => {
      toast.error(`Failed to add supplier: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  });
};

export const useUpdateSupplier = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, supplier }: { id: string, supplier: Partial<SupplierInput> }) => 
      supplierService.updateSupplier(id, supplier),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      queryClient.invalidateQueries({ queryKey: ["suppliers", variables.id] });
      toast.success("Supplier updated successfully");
    },
    onError: (error) => {
      toast.error(`Failed to update supplier: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  });
};

export const useDeleteSupplier = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => supplierService.deleteSupplier(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      toast.success("Supplier deleted successfully");
    },
    onError: (error) => {
      toast.error(`Failed to delete supplier: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  });
};

// Orders hooks
export const useOrders = () => {
  return useQuery({
    queryKey: ["orders"],
    queryFn: orderService.getOrders
  });
};

export const useOrder = (id: string) => {
  return useQuery({
    queryKey: ["orders", id],
    queryFn: () => orderService.getOrder(id),
    enabled: !!id
  });
};

export const useAddOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (order: OrderInput) => orderService.addOrder(order),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order added successfully");
    },
    onError: (error) => {
      toast.error(`Failed to add order: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  });
};

export const useUpdateOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, order }: { id: string, order: Partial<OrderInput> }) => 
      orderService.updateOrder(id, order),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["orders", variables.id] });
      toast.success("Order updated successfully");
    },
    onError: (error) => {
      toast.error(`Failed to update order: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  });
};

export const useDeleteOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => orderService.deleteOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order deleted successfully");
    },
    onError: (error) => {
      toast.error(`Failed to delete order: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  });
};
