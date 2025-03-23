
import React from "react";
import { useAddSupplier, useUpdateSupplier } from "@/hooks/useFirestore";
import { SupplierInput } from "@/services/firestoreService";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import SupplierForm from "./SupplierForm";

interface SupplierDialogProps {
  isOpen: boolean;
  onClose: () => void;
  supplier?: SupplierInput & { id: string };
}

const SupplierDialog: React.FC<SupplierDialogProps> = ({
  isOpen,
  onClose,
  supplier,
}) => {
  const { mutate: addSupplier, isPending: isAddingSupplier } = useAddSupplier();
  const { mutate: updateSupplier, isPending: isUpdatingSupplier } = useUpdateSupplier();

  const handleSubmit = (data: SupplierInput) => {
    if (supplier?.id) {
      updateSupplier({ id: supplier.id, supplier: data }, {
        onSuccess: () => {
          onClose();
        }
      });
    } else {
      addSupplier(data, {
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
          <DialogTitle>{supplier?.id ? "Edit Supplier" : "Add New Supplier"}</DialogTitle>
          <DialogDescription>
            {supplier?.id 
              ? "Update supplier details in your system" 
              : "Add a new supplier to your inventory management system"}
          </DialogDescription>
        </DialogHeader>
        <SupplierForm
          initialData={supplier}
          onSubmit={handleSubmit}
          isSubmitting={isAddingSupplier || isUpdatingSupplier}
        />
      </DialogContent>
    </Dialog>
  );
};

export default SupplierDialog;
