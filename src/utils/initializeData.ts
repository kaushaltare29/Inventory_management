
import { addDoc, collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { 
  productService, 
  supplierService, 
  orderService,
  ProductInput,
  SupplierInput,
  OrderInput
} from "@/services/firestoreService";

// Sample suppliers
const sampleSuppliers: SupplierInput[] = [
  {
    name: "Tech Solutions Inc.",
    contactPerson: "John Smith",
    email: "john@techsolutions.com",
    phone: "555-123-4567",
    location: "New York, NY",
    status: "Active"
  },
  {
    name: "Global Electronics",
    contactPerson: "Sarah Johnson",
    email: "sarah@globalelectronics.com",
    phone: "555-987-6543",
    location: "San Francisco, CA",
    status: "Active"
  },
  {
    name: "Quality Hardware Ltd.",
    contactPerson: "Michael Brown",
    email: "michael@qualityhardware.com",
    phone: "555-456-7890",
    location: "Chicago, IL",
    status: "Inactive"
  },
  {
    name: "Rapid Logistics",
    contactPerson: "Emma Davis",
    email: "emma@rapidlogistics.com",
    phone: "555-789-0123",
    location: "Austin, TX",
    status: "Active"
  },
  {
    name: "Premium Components",
    contactPerson: "Robert Wilson",
    email: "robert@premiumcomponents.com",
    phone: "555-234-5678",
    location: "Seattle, WA",
    status: "Active"
  }
];

// Sample products (to be linked to suppliers)
const createSampleProducts = (supplierIds: string[]): ProductInput[] => [
  {
    name: "Laptop Pro X5",
    category: "Electronics",
    sku: "LPX5-001",
    price: 1299.99,
    stock: 45,
    lowStockThreshold: 10,
    supplierId: supplierIds[0]
  },
  {
    name: "Smartphone Z10",
    category: "Electronics",
    sku: "SMZ10-002",
    price: 799.99,
    stock: 78,
    lowStockThreshold: 15,
    supplierId: supplierIds[0]
  },
  {
    name: "Wireless Earbuds",
    category: "Electronics",
    sku: "WEB-003",
    price: 129.99,
    stock: 112,
    lowStockThreshold: 20,
    supplierId: supplierIds[1]
  },
  {
    name: "Smart Watch v3",
    category: "Electronics",
    sku: "SWV3-004",
    price: 249.99,
    stock: 34,
    lowStockThreshold: 8,
    supplierId: supplierIds[1]
  },
  {
    name: "Desktop Tower i9",
    category: "Computers",
    sku: "DTI9-005",
    price: 1599.99,
    stock: 22,
    lowStockThreshold: 5,
    supplierId: supplierIds[0]
  },
  {
    name: "LED Monitor 27\"",
    category: "Computers",
    sku: "LM27-006",
    price: 349.99,
    stock: 56,
    lowStockThreshold: 10,
    supplierId: supplierIds[2]
  },
  {
    name: "Wireless Mouse",
    category: "Accessories",
    sku: "WM-007",
    price: 49.99,
    stock: 89,
    lowStockThreshold: 15,
    supplierId: supplierIds[2]
  },
  {
    name: "Mechanical Keyboard",
    category: "Accessories",
    sku: "MK-008",
    price: 129.99,
    stock: 42,
    lowStockThreshold: 10,
    supplierId: supplierIds[2]
  },
  {
    name: "USB-C Hub",
    category: "Accessories",
    sku: "UCH-009",
    price: 59.99,
    stock: 67,
    lowStockThreshold: 12,
    supplierId: supplierIds[3]
  },
  {
    name: "External SSD 1TB",
    category: "Storage",
    sku: "ESSD-010",
    price: 179.99,
    stock: 38,
    lowStockThreshold: 8,
    supplierId: supplierIds[3]
  },
  {
    name: "Graphics Card RTX",
    category: "Components",
    sku: "GCRTX-011",
    price: 699.99,
    stock: 12,
    lowStockThreshold: 3,
    supplierId: supplierIds[4]
  },
  {
    name: "RAM 32GB Kit",
    category: "Components",
    sku: "R32-012",
    price: 149.99,
    stock: 28,
    lowStockThreshold: 5,
    supplierId: supplierIds[4]
  }
];

// Sample orders
const createSampleOrders = (products: Array<{id: string, name: string, price: number}>): OrderInput[] => [
  {
    orderNumber: "ORD-2023-001",
    customerName: "TechCorp Inc.",
    status: "Delivered",
    total: 4599.95,
    items: [
      {
        productId: products[0].id,
        productName: products[0].name,
        quantity: 3,
        price: products[0].price
      },
      {
        productId: products[4].id,
        productName: products[4].name,
        quantity: 1,
        price: products[4].price
      }
    ]
  },
  {
    orderNumber: "ORD-2023-002",
    customerName: "Alex Johnson",
    status: "Shipped",
    total: 979.97,
    items: [
      {
        productId: products[2].id,
        productName: products[2].name,
        quantity: 1,
        price: products[2].price
      },
      {
        productId: products[3].id,
        productName: products[3].name,
        quantity: 2,
        price: products[3].price
      },
      {
        productId: products[8].id,
        productName: products[8].name,
        quantity: 1,
        price: products[8].price
      }
    ]
  },
  {
    orderNumber: "ORD-2023-003",
    customerName: "Digital Solutions LLC",
    status: "Pending",
    total: 2399.96,
    items: [
      {
        productId: products[1].id,
        productName: products[1].name,
        quantity: 3,
        price: products[1].price
      }
    ]
  },
  {
    orderNumber: "ORD-2023-004",
    customerName: "Sarah Miller",
    status: "Cancelled",
    total: 479.97,
    items: [
      {
        productId: products[6].id,
        productName: products[6].name,
        quantity: 2,
        price: products[6].price
      },
      {
        productId: products[7].id,
        productName: products[7].name,
        quantity: 3,
        price: products[7].price
      }
    ]
  },
  {
    orderNumber: "ORD-2023-005",
    customerName: "Enterprise Systems",
    status: "Delivered",
    total: 3749.95,
    items: [
      {
        productId: products[10].id,
        productName: products[10].name,
        quantity: 5,
        price: products[10].price
      },
      {
        productId: products[11].id,
        productName: products[11].name,
        quantity: 5,
        price: products[11].price
      }
    ]
  }
];

// Function to initialize database with sample data
export const initializeDatabase = async (): Promise<void> => {
  try {
    // Check if data already exists
    const suppliersSnapshot = await getDocs(collection(db, "suppliers"));
    if (!suppliersSnapshot.empty) {
      console.log("Database already has data, skipping initialization");
      return;
    }
    
    // Add suppliers
    const supplierIds = [];
    for (const supplier of sampleSuppliers) {
      const id = await supplierService.addSupplier(supplier);
      supplierIds.push(id);
    }
    console.log(`Added ${supplierIds.length} suppliers`);
    
    // Add products
    const sampleProducts = createSampleProducts(supplierIds);
    const productData = [];
    
    for (const product of sampleProducts) {
      const id = await productService.addProduct(product);
      productData.push({
        id,
        name: product.name,
        price: product.price
      });
    }
    console.log(`Added ${productData.length} products`);
    
    // Add orders
    const sampleOrders = createSampleOrders(productData);
    for (const order of sampleOrders) {
      await orderService.addOrder(order);
    }
    console.log(`Added ${sampleOrders.length} orders`);
    
    console.log("Database initialization complete");
  } catch (error) {
    console.error("Error initializing database:", error);
  }
};
