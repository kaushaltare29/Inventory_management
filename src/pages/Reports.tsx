import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, Download, FileText, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useProducts, useOrders, useSuppliers } from "@/hooks/useFirestore";
import { exportReport, generateReportData } from "@/utils/reportUtils";
import { ReportOptions, ReportType } from "@/utils/reportUtils";

const Reports = () => {
  const [reportType, setReportType] = useState<ReportType>("sales");
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [exportFormat, setExportFormat] = useState("pdf");
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportData, setReportData] = useState<any[]>([]);
  
  const { data: products, isLoading: productsLoading } = useProducts();
  const { data: orders, isLoading: ordersLoading } = useOrders();
  const { data: suppliers, isLoading: suppliersLoading } = useSuppliers();
  
  const { register, handleSubmit, formState: { errors } } = useForm();
  
  const isLoading = productsLoading || ordersLoading || suppliersLoading;
  
  const getReportTitle = () => {
    switch (reportType) {
      case "sales":
        return "Sales Report";
      case "inventory":
        return "Inventory Report";
      case "suppliers":
        return "Suppliers Report";
      case "customers":
        return "Customers Report";
      default:
        return "Report";
    }
  };
  
  const getRawDataForReportType = () => {
    switch (reportType) {
      case "sales":
        return orders || [];
      case "inventory":
        return products || [];
      case "suppliers":
        return suppliers || [];
      case "customers":
        return []; // Would be customers data when available
      default:
        return [];
    }
  };
  
  const filterDataByDateRange = (data: any[]) => {
    if (!startDate && !endDate) return data;
    
    return data.filter(item => {
      // Handle createdAt which might be a Firestore timestamp or a Date
      let itemDate;
      if (item.createdAt?.toDate) {
        itemDate = item.createdAt.toDate();
      } else if (item.createdAt instanceof Date) {
        itemDate = item.createdAt;
      } else {
        return true; // Include items without dates
      }
      
      const itemTime = itemDate.getTime();
      
      if (startDate && endDate) {
        return itemTime >= startDate.getTime() && itemTime <= endDate.getTime();
      } else if (startDate) {
        return itemTime >= startDate.getTime();
      } else if (endDate) {
        return itemTime <= endDate.getTime();
      }
      
      return true;
    });
  };
  
  const generateReport = async () => {
    setIsGenerating(true);
    
    try {
      const rawData = getRawDataForReportType();
      const filteredData = filterDataByDateRange(rawData);
      
      const reportOptions: ReportOptions = {
        type: reportType,
        title: getReportTitle(),
        startDate,
        endDate,
        format: exportFormat
      };
      
      const formattedData = await generateReportData(reportOptions, filteredData);
      setReportData(formattedData);
    } catch (error) {
      console.error("Error generating report:", error);
    } finally {
      setIsGenerating(false);
    }
  };
  
  const handleExport = () => {
    const reportOptions: ReportOptions = {
      format: exportFormat,
      type: reportType,
      title: getReportTitle(),
      startDate,
      endDate
    };
    
    exportReport(reportData, reportOptions);
  };
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
          <p className="text-muted-foreground">Generate reports for your business analytics</p>
        </div>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="col-span-full lg:col-span-1">
          <CardHeader>
            <CardTitle>Generate Report</CardTitle>
            <CardDescription>Select options to generate your report</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(generateReport)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reportType">Report Type</Label>
                <Select 
                  value={reportType} 
                  onValueChange={(value) => setReportType(value as ReportType)}
                >
                  <SelectTrigger id="reportType">
                    <SelectValue placeholder="Select report type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sales">Sales Report</SelectItem>
                    <SelectItem value="inventory">Inventory Report</SelectItem>
                    <SelectItem value="suppliers">Suppliers Report</SelectItem>
                    <SelectItem value="customers">Customers Report</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Date Range</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "justify-start text-left font-normal",
                          !startDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {startDate ? format(startDate, "PPP") : "Start Date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={startDate}
                        onSelect={setStartDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "justify-start text-left font-normal",
                          !endDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {endDate ? format(endDate, "PPP") : "End Date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={endDate}
                        onSelect={setEndDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="exportFormat">Export Format</Label>
                <Select 
                  value={exportFormat} 
                  onValueChange={setExportFormat}
                >
                  <SelectTrigger id="exportFormat">
                    <SelectValue placeholder="Select export format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="excel">Excel</SelectItem>
                    <SelectItem value="csv">CSV</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Button type="submit" className="w-full" disabled={isGenerating || isLoading}>
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  "Generate Report"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
        
        <Card className="col-span-full lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>{getReportTitle()}</CardTitle>
              <CardDescription>
                {startDate && endDate 
                  ? `${format(startDate, "MMM d, yyyy")} - ${format(endDate, "MMM d, yyyy")}`
                  : "All time data"}
              </CardDescription>
            </div>
            <Button 
              variant="outline" 
              size="icon" 
              onClick={handleExport}
              disabled={reportData.length === 0}
            >
              <Download className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {isGenerating ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : reportData.length > 0 ? (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {Object.keys(reportData[0]).map((key) => (
                        <TableHead key={key}>{key}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reportData.map((row, i) => (
                      <TableRow key={i}>
                        {Object.values(row).map((value: any, j) => (
                          <TableCell key={j}>{value}</TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <FileText className="h-12 w-12 text-muted-foreground opacity-50" />
                <h3 className="mt-4 text-lg font-medium">No report data</h3>
                <p className="text-sm text-muted-foreground">
                  Select report options and click "Generate Report"
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Reports;
