import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Settings,
  Building2,
  CreditCard,
  Mail,
  Bell,
  Shield,
  Globe,
  Palette,
  FileText,
  Users,
  Zap,
  Database,
  Lock,
  Calendar,
  Tag,
} from "lucide-react";
import { toast } from "sonner";

export default function Setup() {
  const settingsCategories = [
    {
      title: "General Settings",
      description: "Company information and basic configuration",
      icon: Settings,
      items: ["Company Profile", "Business Hours", "Date & Time Format", "Language & Region"],
    },
    {
      title: "Company Settings",
      description: "Organization structure and departments",
      icon: Building2,
      items: ["Departments", "Locations", "Branches", "Company Logo"],
    },
    {
      title: "Finance Settings",
      description: "Currency, tax rates, and payment methods",
      icon: CreditCard,
      items: ["Currency Settings", "Tax Rates", "Payment Gateways", "Invoice Prefix"],
    },
    {
      title: "Email Settings",
      description: "SMTP configuration and email templates",
      icon: Mail,
      items: ["SMTP Configuration", "Email Templates", "Email Signatures", "Auto-responses"],
    },
    {
      title: "Notifications",
      description: "Configure system notifications and alerts",
      icon: Bell,
      items: ["Email Notifications", "Push Notifications", "SMS Alerts", "Notification Rules"],
    },
    {
      title: "Security Settings",
      description: "Authentication and access control",
      icon: Shield,
      items: ["Password Policy", "Two-Factor Auth", "Session Timeout", "IP Restrictions"],
    },
    {
      title: "Localization",
      description: "Language, timezone, and regional settings",
      icon: Globe,
      items: ["Languages", "Timezones", "Date Formats", "Number Formats"],
    },
    {
      title: "Theme Settings",
      description: "Customize appearance and branding",
      icon: Palette,
      items: ["Color Scheme", "Logo & Favicon", "Custom CSS", "Layout Options"],
    },
    {
      title: "Document Settings",
      description: "Templates and document configuration",
      icon: FileText,
      items: ["Invoice Templates", "Estimate Templates", "Contract Templates", "PDF Settings"],
    },
    {
      title: "User Management",
      description: "Roles, permissions, and user settings",
      icon: Users,
      items: ["User Roles", "Permissions", "User Groups", "Access Control"],
    },
    {
      title: "Integration Settings",
      description: "Third-party integrations and APIs",
      icon: Zap,
      items: ["API Keys", "Webhooks", "OAuth Apps", "External Services"],
    },
    {
      title: "Backup & Restore",
      description: "Database backup and recovery options",
      icon: Database,
      items: ["Auto Backup", "Manual Backup", "Restore", "Backup Schedule"],
    },
    {
      title: "Privacy Settings",
      description: "Data privacy and GDPR compliance",
      icon: Lock,
      items: ["Data Retention", "Cookie Policy", "Privacy Policy", "GDPR Tools"],
    },
    {
      title: "Calendar Settings",
      description: "Calendar and scheduling configuration",
      icon: Calendar,
      items: ["Working Days", "Holidays", "Calendar Sync", "Booking Rules"],
    },
    {
      title: "Custom Fields",
      description: "Add custom fields to modules",
      icon: Tag,
      items: ["Customer Fields", "Project Fields", "Invoice Fields", "Task Fields"],
    },
  ];

  return (
    <div className="container mx-auto py-6">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Setup</h1>
          <p className="text-muted-foreground mt-2">
            Configure system settings and preferences
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {settingsCategories.map((category, index) => {
            const Icon = category.icon;
            return (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{category.title}</CardTitle>
                    </div>
                  </div>
                  <CardDescription>{category.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">
                      {category.items.length} settings available
                    </div>
                    <Button
                      onClick={() => toast.info(`Opening ${category.title}`)}
                      variant="outline"
                      className="w-full"
                    >
                      Configure
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
