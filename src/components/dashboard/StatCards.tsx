
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowDown, ArrowUp, Package, ShoppingCart, TrendingDown, TrendingUp, Truck, Users } from "lucide-react";

export const StatCards: React.FC = () => {
  const stats = [
    {
      title: "Total Products",
      value: "1,249",
      change: "+12.5%",
      increasing: true,
      icon: Package,
    },
    {
      title: "Low Stock Items",
      value: "24",
      change: "+4.3%",
      increasing: true,
      icon: TrendingDown,
      alert: true,
    },
    {
      title: "Pending Orders",
      value: "43",
      change: "-8.1%",
      increasing: false,
      icon: ShoppingCart,
    },
    {
      title: "Active Suppliers",
      value: "18",
      change: "+2.0%",
      increasing: true,
      icon: Truck,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <Card key={index} className="overflow-hidden transition-all hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              stat.alert ? 'bg-orange-100 text-orange-500 dark:bg-orange-800/20 dark:text-orange-400' : 'bg-muted'
            }`}>
              <stat.icon className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center">
              {stat.increasing ? (
                <ArrowUp className="mr-1 h-3 w-3 text-green-500" />
              ) : (
                <ArrowDown className="mr-1 h-3 w-3 text-red-500" />
              )}
              <span className={stat.increasing ? "text-green-500" : "text-red-500"}>
                {stat.change}
              </span>
              <span className="ml-1 text-muted-foreground">from last month</span>
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export const InventoryChartCard: React.FC = () => {
  return (
    <Card className="col-span-2">
      <CardHeader>
        <CardTitle>Inventory Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[200px] flex items-center justify-center text-muted-foreground">
          Interactive chart will be displayed here
        </div>
      </CardContent>
    </Card>
  );
};

export const RecentActivitiesCard: React.FC = () => {
  const activities = [
    {
      id: 1,
      action: "Product restocked",
      item: "Wireless Headphones",
      quantity: "+25",
      timestamp: "2 hours ago",
      user: "John Doe",
    },
    {
      id: 2,
      action: "Order shipped",
      item: "Order #38291",
      quantity: "",
      timestamp: "5 hours ago",
      user: "Sarah Wilson",
    },
    {
      id: 3,
      action: "Low stock alert",
      item: "USB-C Cables",
      quantity: "5 left",
      timestamp: "1 day ago",
      user: "System",
    },
    {
      id: 4,
      action: "New supplier added",
      item: "Tech Supplies Inc.",
      quantity: "",
      timestamp: "2 days ago",
      user: "Michael Brown",
    },
  ];

  return (
    <Card className="col-span-1">
      <CardHeader>
        <CardTitle>Recent Activities</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.map((activity) => (
            <div key={activity.id} className="flex items-start space-x-3 text-sm">
              <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
              <div>
                <p className="font-medium">{activity.action}</p>
                <p className="text-muted-foreground">{activity.item} {activity.quantity}</p>
                <div className="flex items-center text-xs text-muted-foreground mt-1">
                  <span>{activity.timestamp}</span>
                  <span className="mx-1">•</span>
                  <span>{activity.user}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export const LowStockCard: React.FC = () => {
  const lowStockItems = [
    { id: 1, name: "USB-C Cables", quantity: 5, threshold: 10 },
    { id: 2, name: "Wireless Mouse", quantity: 3, threshold: 15 },
    { id: 3, name: "HDMI Adapter", quantity: 7, threshold: 20 },
    { id: 4, name: "Bluetooth Speaker", quantity: 2, threshold: 5 },
  ];

  return (
    <Card className="col-span-1">
      <CardHeader>
        <CardTitle>Low Stock Alert</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {lowStockItems.map((item) => (
            <div key={item.id} className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className={`w-2 h-2 rounded-full ${
                  item.quantity <= item.threshold / 2 ? 'bg-red-500' : 'bg-orange-400'
                }`} />
                <span>{item.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">
                  {item.quantity} left
                </span>
                <Button variant="outline" size="sm">Restock</Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

const Button = ({ 
  children, 
  variant = "default", 
  size = "default" 
}: { 
  children: React.ReactNode; 
  variant?: "default" | "outline"; 
  size?: "default" | "sm" 
}) => {
  const baseClasses = "inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none";
  
  const variantClasses = {
    default: "bg-primary text-primary-foreground hover:bg-primary/90",
    outline: "border border-input hover:bg-accent hover:text-accent-foreground"
  };
  
  const sizeClasses = {
    default: "h-10 py-2 px-4 rounded-md",
    sm: "h-8 px-3 rounded-md text-xs"
  };
  
  return (
    <button className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]}`}>
      {children}
    </button>
  );
};
