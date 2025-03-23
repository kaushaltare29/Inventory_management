
import React from "react";
import { useAddOrder, useUpdateOrder } from "@/hooks/useFirestore";
import { OrderInput } from "@/services/firestoreService";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import OrderForm from "./OrderForm";

interface OrderDialogProps {
  isOpen: boolean;
  onClose: () => void;
  order?: OrderInput & { id: string };
}

const OrderDialog: React.FC<OrderDialogProps> = ({
  isOpen,
  onClose,
  order,
}) => {
  const { mutate: addOrder, isPending: isAddingOrder } = useAddOrder();
  const { mutate: updateOrder, isPending: isUpdatingOrder } = useUpdateOrder();

  const handleSubmit = (data: OrderInput) => {
    if (order?.id) {
      updateOrder({ id: order.id, order: data }, {
        onSuccess: () => {
          onClose();
        }
      });
    } else {
      addOrder(data, {
        onSuccess: () => {
          onClose();
        }
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>{order?.id ? "Edit Order" : "Create New Order"}</DialogTitle>
          <DialogDescription>
            {order?.id 
              ? "Update order details in your system" 
              : "Create a new order in your inventory management system"}
          </DialogDescription>
        </DialogHeader>
        <OrderForm
          initialData={order}
          onSubmit={handleSubmit}
          isSubmitting={isAddingOrder || isUpdatingOrder}
        />
      </DialogContent>
    </Dialog>
  );
};

export default OrderDialog;
