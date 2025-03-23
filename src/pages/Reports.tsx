import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  Card, 
  CardHeader, 
  CardTitle, 
  CardDescription, 
  CardContent,
  CardFooter 
} from "@/components/ui/card";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { 
  FileText, 
  BarChart3, 
  PieChart as PieChartIcon, 
  LineChart as LineChartIcon,
  Download,
  FilePlus,
  Calendar
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useReports } from "@/hooks/useReports";
import { exportReport, ReportOptions, ReportType, ReportFormat } from "@/utils/reportUtils";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { 
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Input } from "@/components/ui/input";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";

// COLORS for pie chart
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

// Sample data for fallback when no real data is available
const defaultMonthlySalesData = [
  { month: 'Jan', sales: 4000, expenses: 2400 },
  { month: 'Feb', sales: 3000, expenses: 1398 },
  { month: 'Mar', sales: 2000, expenses: 9800 },
  { month: 'Apr', sales: 2780, expenses: 3908 },
  { month: 'May', sales: 1890, expenses: 4800 },
  { month: 'Jun', sales: 2390, expenses: 3800 },
  { month: 'Jul', sales: 3490, expenses: 4300 },
  { month: 'Aug', sales: 2000, expenses: 1500 },
  { month: 'Sep', sales: 2500, expenses: 1700 },
  { month: 'Oct', sales: 3000, expenses: 2000 },
  { month: 'Nov', sales: 2500, expenses: 1800 },
  { month: 'Dec', sales: 4000, expenses: 2500 }
];

const defaultCategorySalesData = [
  { name: 'Electronics', value: 40 },
  { name: 'Clothing', value: 30 },
  { name: 'Home & Kitchen', value: 20 },
  { name: 'Books', value: 10 }
];

const defaultTopSellingProducts = [
  { id: '1', name: 'Smartphone XYZ', sales: 120, revenue: 24000 },
  { id: '2', name: 'Laptop Pro', sales: 80, revenue: 96000 },
  { id: '3', name: 'Wireless Headphones', sales: 200, revenue: 18000 },
  { id: '4', name: 'Smart Watch', sales: 150, revenue: 22500 },
  { id: '5', name: 'Bluetooth Speaker', sales: 100, revenue: 8000 }
];

// Schema for report generation form
const reportFormSchema = z.object({
  title: z.string().min(3, { message: "Title must be at least 3 characters" }),
  type: z.enum(["sales", "inventory", "suppliers", "customers"] as const),
  format: z.enum(["pdf", "excel", "csv"] as const),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
});

type ReportFormValues = z.infer<typeof reportFormSchema>;

const Reports: React.FC = () => {
  const [timeRange, setTimeRange] = useState("year");
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);
  
  // Use our custom reports hook
  const { 
    savedReports, 
    isLoadingSavedReports, 
    generateReport, 
    productsData, 
    ordersData, 
    suppliersData 
  } = useReports();
  
  // Form for report generation
  const form = useForm<ReportFormValues>({
    resolver: zodResolver(reportFormSchema),
    defaultValues: {
      title: "",
      type: "sales",
      format: "pdf",
    },
  });
  
  // Calculate revenue metrics from real order data
  const calculateRevenueMetrics = () => {
    if (!ordersData || !ordersData.length) return { totalRevenue: 0, ordersProcessed: 0, avgOrderValue: 0 };
    
    const totalRevenue = ordersData.reduce((sum, order) => sum + (order.total || 0), 0);
    const ordersProcessed = ordersData.length;
    const avgOrderValue = ordersProcessed > 0 ? totalRevenue / ordersProcessed : 0;
    
    return {
      totalRevenue,
      ordersProcessed,
      avgOrderValue
    };
  };
  
  // Transform order data for charts
  const transformOrdersToMonthlyData = () => {
    if (!ordersData || !ordersData.length) return defaultMonthlySalesData; // Return mock data if no real data
    
    const monthlyData = new Array(12).fill(0).map((_, index) => ({
      month: new Date(0, index).toLocaleString('default', { month: 'short' }),
      sales: 0,
      expenses: 0
    }));
    
    // Aggregate orders by month
    ordersData.forEach(order => {
      if (order.createdAt) {
        // Handle both Firestore Timestamp and JavaScript Date
        const orderDate = order.createdAt.toDate ? order.createdAt.toDate() : new Date(order.createdAt);
        const monthIndex = orderDate.getMonth();
        
        // Add to sales for the month (safely)
        monthlyData[monthIndex].sales += (order.total || 0);
        
        // For expenses, we'll use a simple estimate (could be replaced with real cost data)
        monthlyData[monthIndex].expenses += (order.total || 0) * 0.65; // 65% of sales as expenses
      }
    });
    
    return monthlyData;
  };
  
  // Transform product data for pie chart
  const transformProductsForPieChart = () => {
    if (!productsData || !productsData.length) return defaultCategorySalesData; // Return mock data if no real data
    
    // Group products by category
    const categoryMap = new Map<string, number>();
    
    productsData.forEach(product => {
      const category = product.category || "Uncategorized";
      const currentValue = categoryMap.get(category) || 0;
      categoryMap.set(category, currentValue + 1);
    });
    
    // Convert to pie chart format
    return Array.from(categoryMap.entries()).map(([name, value]) => ({
      name,
      value
    }));
  };
  
  // Transform product data for top selling
  const transformProductsForTopSelling = () => {
    if (!productsData || !productsData.length) return defaultTopSellingProducts; // Return mock data if no real data
    
    // Sort products by stock value (price * stock) as a proxy for popularity
    return [...productsData]
      .sort((a, b) => (b.price * (b.stock || 0)) - (a.price * (a.stock || 0)))
      .slice(0, 5)
      .map(product => ({
        id: product.id,
        name: product.name,
        sales: product.stock || 0,
        revenue: product.price * (product.stock || 0)
      }));
  };
  
  // Get real data or fall back to mock data
  const revenueMetrics = calculateRevenueMetrics();
  const monthlyData = transformOrdersToMonthlyData();
  const categoryData = transformProductsForPieChart();
  const topProducts = transformProductsForTopSelling();
  
  // Handle export button click in the UI
  const handleExportClick = () => {
    setIsExportDialogOpen(true);
  };
  
  // Handle form submission for export
  const onExportSubmit = async (values: ReportFormValues) => {
    try {
      // Generate report data
      const options: ReportOptions = {
        title: values.title,
        type: values.type as ReportType,
        format: values.format as ReportFormat,
        startDate: values.startDate,
        endDate: values.endDate,
      };
      
      const reportData = await generateReport(options);
      
      // Save report to Firestore
      await addDoc(collection(db, "reports"), {
        title: values.title,
        type: values.type,
        generatedOn: serverTimestamp(),
        dateRange: {
          startDate: values.startDate || null,
          endDate: values.endDate || null
        }
      });
      
      // Export the data in the selected format
      exportReport(reportData, options);
      
      toast.success("Report exported successfully");
      setIsExportDialogOpen(false);
      form.reset();
    } catch (error) {
      console.error("Error exporting report:", error);
      toast.error("Failed to export report");
    }
  };
  
  // Download a previously generated report
  const handleDownloadReport = async (reportType: ReportType, title: string) => {
    try {
      let data: any[] = [];
      
      // Generate data based on report type
      switch (reportType) {
        case "sales":
          data = await generateReport({
            title,
            type: "sales",
            format: "pdf"
          });
          break;
        case "inventory":
          data = await generateReport({
            title,
            type: "inventory",
            format: "pdf"
          });
          break;
        case "suppliers":
          data = await generateReport({
            title,
            type: "suppliers",
            format: "pdf"
          });
          break;
        default:
          toast.error("Report type not supported");
          return;
      }
      
      // Default to PDF export
      exportReport(data, {
        title,
        type: reportType,
        format: "pdf"
      });
      
      toast.success("Report downloaded successfully");
    } catch (error) {
      console.error("Error downloading report:", error);
      toast.error("Failed to download report");
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics & Reports</h1>
          <p className="text-muted-foreground">View detailed reports and analytics to make data-driven decisions.</p>
        </div>
        <div className="flex gap-2">
          <Select defaultValue={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="quarter">This Quarter</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
              <SelectItem value="custom">Custom Range</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" className="gap-2" onClick={handleExportClick}>
            <Download className="h-4 w-4" />
            Export
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xl">Total Revenue</CardTitle>
            <CardDescription>Overall sales revenue</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">${revenueMetrics.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <p className="text-sm text-green-600 flex items-center mt-1">
              <span className="font-medium">+12.5%</span>
              <span className="text-muted-foreground ml-1">vs. previous period</span>
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xl">Orders Processed</CardTitle>
            <CardDescription>Total completed orders</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{revenueMetrics.ordersProcessed.toLocaleString()}</div>
            <p className="text-sm text-green-600 flex items-center mt-1">
              <span className="font-medium">+8.2%</span>
              <span className="text-muted-foreground ml-1">vs. previous period</span>
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xl">Avg. Order Value</CardTitle>
            <CardDescription>Revenue per order</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">${revenueMetrics.avgOrderValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
            <p className="text-sm text-red-600 flex items-center mt-1">
              <span className="font-medium">-2.3%</span>
              <span className="text-muted-foreground ml-1">vs. previous period</span>
            </p>
          </CardContent>
        </Card>
      </div>
      
      <Tabs defaultValue="overview" className="w-full">
        <TabsList>
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            <span>Overview</span>
          </TabsTrigger>
          <TabsTrigger value="sales" className="flex items-center gap-2">
            <LineChartIcon className="h-4 w-4" />
            <span>Sales Trends</span>
          </TabsTrigger>
          <TabsTrigger value="products" className="flex items-center gap-2">
            <PieChartIcon className="h-4 w-4" />
            <span>Product Analysis</span>
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            <span>Generated Reports</span>
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sales Overview</CardTitle>
              <CardDescription>Monthly sales and expenses for the current year</CardDescription>
            </CardHeader>
            <CardContent className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monthlyData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="sales" fill="#8884d8" name="Sales" />
                  <Bar dataKey="expenses" fill="#82ca9d" name="Expenses" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Sales by Category</CardTitle>
                <CardDescription>Distribution of sales across product categories</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={true}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Top Selling Products</CardTitle>
                <CardDescription>Most popular products by sales volume</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-4">
                  {topProducts.map((product) => (
                    <li key={product.id} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">{product.sales} units sold</p>
                      </div>
                      <p className="font-medium">${product.revenue.toLocaleString()}</p>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full">View All Products</Button>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="sales">
          <Card>
            <CardHeader>
              <CardTitle>Sales Trends</CardTitle>
              <CardDescription>Historical sales performance over time</CardDescription>
            </CardHeader>
            <CardContent className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={monthlyData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="sales" stroke="#8884d8" activeDot={{ r: 8 }} name="Sales" />
                  <Line type="monotone" dataKey="expenses" stroke="#82ca9d" name="Expenses" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="products">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Top Products by Revenue</CardTitle>
                <CardDescription>Products generating the most revenue</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    layout="vertical"
                    data={topProducts.sort((a, b) => b.revenue - a.revenue)}
                    margin={{ top: 20, right: 30, left: 40, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" />
                    <Tooltip formatter={(value) => [`$${value}`, 'Revenue']} />
                    <Bar dataKey="revenue" fill="#8884d8" name="Revenue" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Top Products by Units Sold</CardTitle>
                <CardDescription>Products with highest sales volume</CardDescription>
              </CardHeader>
              <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    layout="vertical"
                    data={topProducts.sort((a, b) => b.sales - a.sales)}
                    margin={{ top: 20, right: 30, left: 40, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" />
                    <Tooltip />
                    <Bar dataKey="sales" fill="#82ca9d" name="Units Sold" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="reports">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Generated Reports</CardTitle>
                <CardDescription>Access and download your saved reports</CardDescription>
              </div>
              <Button onClick={handleExportClick}>
                <FilePlus className="h-4 w-4 mr-2" />
                Generate New
              </Button>
            </CardHeader>
            <CardContent>
              {isLoadingSavedReports ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
              ) : savedReports.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Report Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Generated</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {savedReports.map((report) => (
                      <TableRow key={report.id}>
                        <TableCell className="font-medium">{report.title}</TableCell>
                        <TableCell>
                          {report.type.charAt(0).toUpperCase() + report.type.slice(1)}
                        </TableCell>
                        <TableCell>{formatDistanceToNow(report.generatedOn, { addSuffix: true })}</TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDownloadReport(report.type, report.title)}
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No reports have been generated yet.</p>
                  <Button variant="outline" className="mt-4" onClick={handleExportClick}>
                    Generate Your First Report
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      
      {/* Export Report Dialog */}
      <Dialog open={isExportDialogOpen} onOpenChange={setIsExportDialogOpen}>
        <DialogContent className="sm:max-w-[525px]">
          <DialogHeader>
            <DialogTitle>Generate & Export Report</DialogTitle>
            <DialogDescription>
              Create a new report from your data and export it in your preferred format.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onExportSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Report Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Monthly Sales Report" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Report Type</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select report type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="sales">Sales Report</SelectItem>
                          <SelectItem value="inventory">Inventory Report</SelectItem>
                          <SelectItem value="suppliers">Suppliers Report</SelectItem>
                          <SelectItem value="customers">Customer Analysis</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="format"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Export Format</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select format" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="pdf">PDF Document</SelectItem>
                          <SelectItem value="excel">Excel Spreadsheet</SelectItem>
                          <SelectItem value="csv">CSV File</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Start Date (Optional)</FormLabel>
                      <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className={`w-full justify-start text-left font-normal ${!field.value && "text-muted-foreground"}`}
                            >
                              <Calendar className="mr-2 h-4 w-4" />
                              {field.value ? field.value.toLocaleDateString() : "Pick a date"}
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <CalendarComponent
                            mode="single"
                            selected={field.value}
                            onSelect={(date) => {
                              field.onChange(date);
                              setStartDateOpen(false);
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>End Date (Optional)</FormLabel>
                      <Popover open={endDateOpen} onOpenChange={setEndDateOpen}>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              className={`w-full justify-start text-left font-normal ${!field.value && "text-muted-foreground"}`}
                            >
                              <Calendar className="mr-2 h-4 w-4" />
                              {field.value ? field.value.toLocaleDateString() : "Pick a date"}
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <CalendarComponent
                            mode="single"
                            selected={field.value}
                            onSelect={(date) => {
                              field.onChange(date);
                              setEndDateOpen(false);
                            }}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <DialogFooter className="pt-4">
                <Button type="button" variant="outline" onClick={() => setIsExportDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Generate & Export</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Reports;
