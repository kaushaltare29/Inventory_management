
import React from "react";
import { useAddProduct, useUpdateProduct } from "@/hooks/useFirestore";
import { ProductInput } from "@/services/firestoreService";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import ProductForm from "./ProductForm";

interface ProductDialogProps {
  isOpen: boolean;
  onClose: () => void;
  product?: ProductInput & { id: string };
}

const ProductDialog: React.FC<ProductDialogProps> = ({
  isOpen,
  onClose,
  product,
}) => {
  const { mutate: addProduct, isPending: isAddingProduct } = useAddProduct();
  const { mutate: updateProduct, isPending: isUpdatingProduct } = useUpdateProduct();

  const handleSubmit = (data: ProductInput) => {
    if (product?.id) {
      updateProduct({ id: product.id, product: data }, {
        onSuccess: () => {
          onClose();
        }
      });
    } else {
      addProduct(data, {
        onSuccess: () => {
          onClose();
        }
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{product?.id ? "Edit Product" : "Add New Product"}</DialogTitle>
          <DialogDescription>
            {product?.id 
              ? "Update product details in the inventory" 
              : "Add a new product to your inventory management system"}
          </DialogDescription>
        </DialogHeader>
        <ProductForm
          initialData={product}
          onSubmit={handleSubmit}
          isSubmitting={isAddingProduct || isUpdatingProduct}
        />
      </DialogContent>
    </Dialog>
  );
};

export default ProductDialog;
