
import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  Timestamp,
  serverTimestamp
} from "firebase/firestore";
import { db } from "@/lib/firebase";

// Product types
export type Product = {
  id: string;
  name: string;
  category: string;
  sku: string;
  price: number;
  stock: number;
  lowStockThreshold: number;
  supplierId: string;
  createdAt: Date;
  updatedAt: Date;
};

export type ProductInput = Omit<Product, "id" | "createdAt" | "updatedAt">;

// Supplier types
export type Supplier = {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  location: string;
  status: "Active" | "Inactive";
  createdAt: Date;
  updatedAt: Date;
};

export type SupplierInput = Omit<Supplier, "id" | "createdAt" | "updatedAt">;

// Order types
export type Order = {
  id: string;
  orderNumber: string;
  customerName: string;
  status: "Pending" | "Shipped" | "Delivered" | "Cancelled";
  total: number;
  items: OrderItem[];
  createdAt: Date;
  updatedAt: Date;
};

export type OrderItem = {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
};

export type OrderInput = Omit<Order, "id" | "createdAt" | "updatedAt">;

// Firestore timestamp converter
const dateConverter = {
  fromFirestore: (timestamp: Timestamp) => timestamp.toDate(),
  toFirestore: (date: Date) => date
};

// Product services
export const productService = {
  async getProducts(): Promise<Product[]> {
    const productsRef = collection(db, "products");
    const snapshot = await getDocs(productsRef);
    
    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date()
      } as Product;
    });
  },
  
  async getProduct(id: string): Promise<Product | null> {
    const docRef = doc(db, "products", id);
    const snapshot = await getDoc(docRef);
    
    if (!snapshot.exists()) return null;
    
    const data = snapshot.data();
    return {
      id: snapshot.id,
      ...data,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date()
    } as Product;
  },
  
  async addProduct(product: ProductInput): Promise<string> {
    const productsRef = collection(db, "products");
    const docRef = await addDoc(productsRef, {
      ...product,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    return docRef.id;
  },
  
  async updateProduct(id: string, product: Partial<ProductInput>): Promise<void> {
    const docRef = doc(db, "products", id);
    await updateDoc(docRef, {
      ...product,
      updatedAt: serverTimestamp()
    });
  },
  
  async deleteProduct(id: string): Promise<void> {
    const docRef = doc(db, "products", id);
    await deleteDoc(docRef);
  },
  
  async getLowStockProducts(): Promise<Product[]> {
    const productsRef = collection(db, "products");
    const q = query(productsRef, where("stock", "<=", "lowStockThreshold"));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date()
      } as Product;
    });
  }
};

// Supplier services
export const supplierService = {
  async getSuppliers(): Promise<Supplier[]> {
    const suppliersRef = collection(db, "suppliers");
    const snapshot = await getDocs(suppliersRef);
    
    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date()
      } as Supplier;
    });
  },
  
  async getSupplier(id: string): Promise<Supplier | null> {
    const docRef = doc(db, "suppliers", id);
    const snapshot = await getDoc(docRef);
    
    if (!snapshot.exists()) return null;
    
    const data = snapshot.data();
    return {
      id: snapshot.id,
      ...data,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date()
    } as Supplier;
  },
  
  async addSupplier(supplier: SupplierInput): Promise<string> {
    const suppliersRef = collection(db, "suppliers");
    const docRef = await addDoc(suppliersRef, {
      ...supplier,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    return docRef.id;
  },
  
  async updateSupplier(id: string, supplier: Partial<SupplierInput>): Promise<void> {
    const docRef = doc(db, "suppliers", id);
    await updateDoc(docRef, {
      ...supplier,
      updatedAt: serverTimestamp()
    });
  },
  
  async deleteSupplier(id: string): Promise<void> {
    const docRef = doc(db, "suppliers", id);
    await deleteDoc(docRef);
  }
};

// Order services
export const orderService = {
  async getOrders(): Promise<Order[]> {
    const ordersRef = collection(db, "orders");
    const snapshot = await getDocs(ordersRef);
    
    return snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate() || new Date(),
        updatedAt: data.updatedAt?.toDate() || new Date()
      } as Order;
    });
  },
  
  async getOrder(id: string): Promise<Order | null> {
    const docRef = doc(db, "orders", id);
    const snapshot = await getDoc(docRef);
    
    if (!snapshot.exists()) return null;
    
    const data = snapshot.data();
    return {
      id: snapshot.id,
      ...data,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date()
    } as Order;
  },
  
  async addOrder(order: OrderInput): Promise<string> {
    const ordersRef = collection(db, "orders");
    const docRef = await addDoc(ordersRef, {
      ...order,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    
    return docRef.id;
  },
  
  async updateOrder(id: string, order: Partial<OrderInput>): Promise<void> {
    const docRef = doc(db, "orders", id);
    await updateDoc(docRef, {
      ...order,
      updatedAt: serverTimestamp()
    });
  },
  
  async deleteOrder(id: string): Promise<void> {
    const docRef = doc(db, "orders", id);
    await deleteDoc(docRef);
  }
};

// User roles and management
export const userService = {
  async updateUserRole(userId: string, role: "admin" | "employee"): Promise<void> {
    const docRef = doc(db, "users", userId);
    await updateDoc(docRef, { role });
  },
  
  async getUsers(): Promise<any[]> {
    const usersRef = collection(db, "users");
    const snapshot = await getDocs(usersRef);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  }
};
