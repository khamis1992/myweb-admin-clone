import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { 
  FileText, 
  DollarSign, 
  Receipt, 
  CreditCard,
  TrendingUp,
  Package
} from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function Sales() {
  const { data: invoices } = trpc.invoices.list.useQuery();
  const { data: estimates } = trpc.estimates.list.useQuery();

  const totalInvoices = invoices?.length || 0;
  const totalEstimates = estimates?.length || 0;
  
  const totalInvoiceAmount = invoices?.reduce((sum: number, inv: any) => sum + inv.total, 0) || 0;
  const totalEstimateAmount = estimates?.reduce((sum: number, est: any) => sum + est.total, 0) || 0;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const salesModules = [
    {
      title: "Invoices",
      description: "Create and manage customer invoices",
      icon: FileText,
      link: "/invoices",
      count: totalInvoices,
      amount: totalInvoiceAmount,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Estimates",
      description: "Generate estimates and quotes",
      icon: Receipt,
      link: "/estimates",
      count: totalEstimates,
      amount: totalEstimateAmount,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Proposals",
      description: "Create and send proposals",
      icon: DollarSign,
      link: "#",
      count: 0,
      amount: 0,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      title: "Payments",
      description: "Record and track payments",
      icon: CreditCard,
      link: "#",
      count: 0,
      amount: 0,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
    {
      title: "Credit Notes",
      description: "Manage credit notes and refunds",
      icon: TrendingUp,
      link: "#",
      count: 0,
      amount: 0,
      color: "text-red-600",
      bgColor: "bg-red-100",
    },
    {
      title: "Items/Products",
      description: "Product catalog and pricing",
      icon: Package,
      link: "#",
      count: 0,
      amount: 0,
      color: "text-indigo-600",
      bgColor: "bg-indigo-100",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sales</h1>
          <p className="text-muted-foreground mt-2">
            Manage all your sales operations from one place
          </p>
        </div>

        {/* Sales Overview Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalInvoices}</div>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(totalInvoiceAmount)} total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Estimates</CardTitle>
              <Receipt className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalEstimates}</div>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(totalEstimateAmount)} total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Proposals</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
              <p className="text-xs text-muted-foreground">Coming soon</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Payments</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">0</div>
              <p className="text-xs text-muted-foreground">Coming soon</p>
            </CardContent>
          </Card>
        </div>

        {/* Sales Modules Grid */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Sales Modules</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {salesModules.map((module) => {
              const Icon = module.icon;
              return (
                <Card key={module.title} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className={`p-3 rounded-lg ${module.bgColor}`}>
                        <Icon className={`h-6 w-6 ${module.color}`} />
                      </div>
                      {module.count > 0 && (
                        <div className="text-right">
                          <div className="text-2xl font-bold">{module.count}</div>
                          <div className="text-xs text-muted-foreground">items</div>
                        </div>
                      )}
                    </div>
                    <CardTitle className="mt-4">{module.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      {module.description}
                    </p>
                    {module.amount > 0 && (
                      <p className="text-sm font-semibold mb-4">
                        Total: {formatCurrency(module.amount)}
                      </p>
                    )}
                    {module.link === "#" ? (
                      <Button variant="outline" className="w-full" disabled>
                        Coming Soon
                      </Button>
                    ) : (
                      <Link href={module.link}>
                        <Button variant="outline" className="w-full">
                          Open Module
                        </Button>
                      </Link>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
