
import React from "react";
import { StatCards, InventoryChartCard, RecentActivitiesCard, LowStockCard } from "@/components/dashboard/StatCards";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { ArrowRight } from "lucide-react";

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome back, {user?.name.split(" ")[0]}
        </h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            Last updated: Today at {new Date().toLocaleTimeString()}
          </span>
          <Button variant="outline" size="sm">
            Refresh
          </Button>
        </div>
      </div>
      
      <StatCards />
      
      <div className="grid gap-4 md:grid-cols-3">
        <InventoryChartCard />
        <div className="space-y-4 md:space-y-0 md:grid md:grid-rows-2 md:gap-4">
          <RecentActivitiesCard />
          <LowStockCard />
        </div>
      </div>
      
      <div className="rounded-lg border bg-card p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-lg font-medium">Recent Orders</h3>
            <p className="text-sm text-muted-foreground">
              You have 43 pending orders to process
            </p>
          </div>
          <Button variant="outline" className="flex items-center gap-2">
            <span>View All</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="mt-6 text-center text-muted-foreground py-8">
          Order list will be displayed here
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
