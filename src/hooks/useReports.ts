
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useProducts } from "./useFirestore";
import { useOrders } from "./useFirestore";
import { useSuppliers } from "./useFirestore";
import { collection, query, where, getDocs, orderBy, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { toast } from "sonner";
import { ReportType, ReportOptions, generateReportData } from "@/utils/reportUtils";

export type ReportData = {
  id: string;
  title: string;
  type: ReportType;
  generatedOn: Date;
  data?: any[];
};

// Function to get saved reports from Firestore
const getSavedReports = async (): Promise<ReportData[]> => {
  try {
    const reportsRef = collection(db, "reports");
    const q = query(reportsRef, orderBy("generatedOn", "desc"));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        title: data.title,
        type: data.type,
        generatedOn: data.generatedOn?.toDate() || new Date(),
        data: data.data || undefined
      };
    });
  } catch (error) {
    console.error("Error fetching saved reports:", error);
    throw error;
  }
};

// Custom hook for reports data and generation
export const useReports = () => {
  const [selectedReport, setSelectedReport] = useState<ReportData | null>(null);
  
  // Get all saved reports
  const savedReportsQuery = useQuery({
    queryKey: ["reports"],
    queryFn: getSavedReports
  });
  
  // Get data for different report types
  const productsQuery = useProducts();
  const ordersQuery = useOrders();
  const suppliersQuery = useSuppliers();
  
  // Generate a report based on options
  const generateReport = async (options: ReportOptions) => {
    try {
      let rawData: any[] = [];
      
      // Get data based on report type
      switch (options.type) {
        case "sales":
          if (ordersQuery.data) {
            rawData = ordersQuery.data;
          }
          break;
        case "inventory":
          if (productsQuery.data) {
            rawData = productsQuery.data;
          }
          break;
        case "suppliers":
          if (suppliersQuery.data) {
            rawData = suppliersQuery.data;
          }
          break;
        case "customers":
          // This would be implemented with customer data
          rawData = [];
          break;
      }
      
      // Apply date filters if needed
      if (options.startDate && options.endDate && options.type === "sales") {
        const startTimestamp = Timestamp.fromDate(options.startDate);
        const endTimestamp = Timestamp.fromDate(options.endDate);
        
        rawData = rawData.filter(item => {
          const itemDate = item.createdAt?.toDate ? item.createdAt.toDate() : item.createdAt;
          return itemDate >= options.startDate && itemDate <= options.endDate;
        });
      }
      
      // Process the raw data into report format
      const reportData = await generateReportData(options, rawData);
      
      return reportData;
    } catch (error) {
      console.error("Error generating report:", error);
      toast.error("Failed to generate report");
      throw error;
    }
  };
  
  return {
    savedReports: savedReportsQuery.data || [],
    isLoadingSavedReports: savedReportsQuery.isLoading,
    generateReport,
    selectedReport,
    setSelectedReport,
    productsData: productsQuery.data,
    ordersData: ordersQuery.data,
    suppliersData: suppliersQuery.data,
  };
};
