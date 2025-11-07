import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Plus, Edit, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export default function Customers() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [formData, setFormData] = useState({
    // Profile Tab
    company: "",
    vatNumber: "",
    phone: "",
    website: "",
    groups: "",
    currency: "USD",
    defaultLanguage: "english",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
    // Billing & Shipping Tab
    billingStreet: "",
    billingCity: "",
    billingState: "",
    billingZip: "",
    billingCountry: "",
    shippingStreet: "",
    shippingCity: "",
    shippingState: "",
    shippingZip: "",
    shippingCountry: "",
    // Contacts Tab (handled separately)
    contacts: [] as Array<{
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      position: string;
      isPrimary: boolean;
    }>,
  });

  const { data: customers, isLoading } = trpc.customers.list.useQuery();
  const utils = trpc.useUtils();

  const createCustomer = trpc.customers.create.useMutation({
    onSuccess: () => {
      toast.success("Customer created successfully");
      setIsCreateDialogOpen(false);
      resetForm();
      utils.customers.list.invalidate();
    },
    onError: (error) => {
      toast.error("Failed to create customer: " + error.message);
    },
  });

  const deleteCustomer = trpc.customers.delete.useMutation({
    onSuccess: () => {
      toast.success("Customer deleted successfully");
      utils.customers.list.invalidate();
    },
    onError: (error) => {
      toast.error("Failed to delete customer: " + error.message);
    },
  });

  const resetForm = () => {
    setFormData({
      company: "",
      vatNumber: "",
      phone: "",
      website: "",
      groups: "",
      currency: "USD",
      defaultLanguage: "english",
      address: "",
      city: "",
      state: "",
      zipCode: "",
      country: "",
      billingStreet: "",
      billingCity: "",
      billingState: "",
      billingZip: "",
      billingCountry: "",
      shippingStreet: "",
      shippingCity: "",
      shippingState: "",
      shippingZip: "",
      shippingCountry: "",
      contacts: [],
    });
    setActiveTab("profile");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const customerData: any = {
      company: formData.company,
      vatNumber: formData.vatNumber || undefined,
      phone: formData.phone || undefined,
      website: formData.website || undefined,
      groups: formData.groups ? JSON.stringify(formData.groups.split(",").map(g => g.trim())) : undefined,
      currency: formData.currency,
      defaultLanguage: formData.defaultLanguage,
      address: formData.address || undefined,
      city: formData.city || undefined,
      state: formData.state || undefined,
      zipCode: formData.zipCode || undefined,
      country: formData.country || undefined,
      billingStreet: formData.billingStreet || undefined,
      billingCity: formData.billingCity || undefined,
      billingState: formData.billingState || undefined,
      billingZip: formData.billingZip || undefined,
      billingCountry: formData.billingCountry || undefined,
      shippingStreet: formData.shippingStreet || undefined,
      shippingCity: formData.shippingCity || undefined,
      shippingState: formData.shippingState || undefined,
      shippingZip: formData.shippingZip || undefined,
      shippingCountry: formData.shippingCountry || undefined,
      contacts: formData.contacts,
    };

    createCustomer.mutate(customerData);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this customer?")) {
      deleteCustomer.mutate({ id });
    }
  };

  const addContact = () => {
    setFormData({
      ...formData,
      contacts: [
        ...formData.contacts,
        {
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          position: "",
          isPrimary: formData.contacts.length === 0,
        },
      ],
    });
  };

  const removeContact = (index: number) => {
    const newContacts = formData.contacts.filter((_, i) => i !== index);
    setFormData({ ...formData, contacts: newContacts });
  };

  const updateContact = (index: number, field: string, value: any) => {
    const newContacts = [...formData.contacts];
    newContacts[index] = { ...newContacts[index], [field]: value };
    setFormData({ ...formData, contacts: newContacts });
  };

  const copyBillingToShipping = () => {
    setFormData({
      ...formData,
      shippingStreet: formData.billingStreet,
      shippingCity: formData.billingCity,
      shippingState: formData.billingState,
      shippingZip: formData.billingZip,
      shippingCountry: formData.billingCountry,
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Customers</h1>
            <p className="text-muted-foreground mt-2">
              Manage your customer database
            </p>
          </div>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Customer
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Customers</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Loading customers...</div>
            ) : !customers || customers.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No customers found. Create your first customer to get started.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>Country</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell className="font-medium">{customer.company}</TableCell>
                      <TableCell>{customer.phone || "N/A"}</TableCell>
                      <TableCell>{customer.city || "N/A"}</TableCell>
                      <TableCell>{customer.country || "N/A"}</TableCell>
                      <TableCell>
                        <Badge variant={customer.active ? "default" : "secondary"}>
                          {customer.active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(customer.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add Customer</DialogTitle>
              <DialogDescription>
                Create a new customer with complete profile information
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="profile">Profile</TabsTrigger>
                  <TabsTrigger value="billing">Billing & Shipping</TabsTrigger>
                  <TabsTrigger value="contacts">Contacts</TabsTrigger>
                </TabsList>

                {/* Profile Tab */}
                <TabsContent value="profile" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                      <Label htmlFor="company">
                        Company <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="company"
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        placeholder="Company name"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="vatNumber">VAT Number</Label>
                      <Input
                        id="vatNumber"
                        value={formData.vatNumber}
                        onChange={(e) => setFormData({ ...formData, vatNumber: e.target.value })}
                        placeholder="VAT number"
                      />
                    </div>

                    <div>
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="Phone number"
                      />
                    </div>

                    <div>
                      <Label htmlFor="website">Website</Label>
                      <Input
                        id="website"
                        type="url"
                        value={formData.website}
                        onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                        placeholder="https://example.com"
                      />
                    </div>

                    <div>
                      <Label htmlFor="groups">Groups</Label>
                      <Input
                        id="groups"
                        value={formData.groups}
                        onChange={(e) => setFormData({ ...formData, groups: e.target.value })}
                        placeholder="Enter groups separated by commas"
                      />
                    </div>

                    <div>
                      <Label htmlFor="currency">Currency</Label>
                      <Select
                        value={formData.currency}
                        onValueChange={(value) => setFormData({ ...formData, currency: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="USD">USD</SelectItem>
                          <SelectItem value="EUR">EUR</SelectItem>
                          <SelectItem value="GBP">GBP</SelectItem>
                          <SelectItem value="SAR">SAR</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="defaultLanguage">Default Language</Label>
                      <Select
                        value={formData.defaultLanguage}
                        onValueChange={(value) => setFormData({ ...formData, defaultLanguage: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="english">English</SelectItem>
                          <SelectItem value="arabic">Arabic</SelectItem>
                          <SelectItem value="spanish">Spanish</SelectItem>
                          <SelectItem value="french">French</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="col-span-2">
                      <Label htmlFor="address">Address</Label>
                      <Textarea
                        id="address"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        placeholder="Street address"
                        rows={2}
                      />
                    </div>

                    <div>
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        placeholder="City"
                      />
                    </div>

                    <div>
                      <Label htmlFor="state">State</Label>
                      <Input
                        id="state"
                        value={formData.state}
                        onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                        placeholder="State/Province"
                      />
                    </div>

                    <div>
                      <Label htmlFor="zipCode">Zip Code</Label>
                      <Input
                        id="zipCode"
                        value={formData.zipCode}
                        onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                        placeholder="Zip/Postal code"
                      />
                    </div>

                    <div>
                      <Label htmlFor="country">Country</Label>
                      <Input
                        id="country"
                        value={formData.country}
                        onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                        placeholder="Country"
                      />
                    </div>
                  </div>
                </TabsContent>

                {/* Billing & Shipping Tab */}
                <TabsContent value="billing" className="space-y-4">
                  <div className="grid grid-cols-2 gap-6">
                    {/* Billing Address */}
                    <div className="space-y-4">
                      <h3 className="font-semibold">Billing Address</h3>
                      <div>
                        <Label htmlFor="billingStreet">Street</Label>
                        <Textarea
                          id="billingStreet"
                          value={formData.billingStreet}
                          onChange={(e) => setFormData({ ...formData, billingStreet: e.target.value })}
                          placeholder="Street address"
                          rows={2}
                        />
                      </div>
                      <div>
                        <Label htmlFor="billingCity">City</Label>
                        <Input
                          id="billingCity"
                          value={formData.billingCity}
                          onChange={(e) => setFormData({ ...formData, billingCity: e.target.value })}
                          placeholder="City"
                        />
                      </div>
                      <div>
                        <Label htmlFor="billingState">State</Label>
                        <Input
                          id="billingState"
                          value={formData.billingState}
                          onChange={(e) => setFormData({ ...formData, billingState: e.target.value })}
                          placeholder="State/Province"
                        />
                      </div>
                      <div>
                        <Label htmlFor="billingZip">Zip Code</Label>
                        <Input
                          id="billingZip"
                          value={formData.billingZip}
                          onChange={(e) => setFormData({ ...formData, billingZip: e.target.value })}
                          placeholder="Zip/Postal code"
                        />
                      </div>
                      <div>
                        <Label htmlFor="billingCountry">Country</Label>
                        <Input
                          id="billingCountry"
                          value={formData.billingCountry}
                          onChange={(e) => setFormData({ ...formData, billingCountry: e.target.value })}
                          placeholder="Country"
                        />
                      </div>
                    </div>

                    {/* Shipping Address */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold">Shipping Address</h3>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={copyBillingToShipping}
                        >
                          Copy from Billing
                        </Button>
                      </div>
                      <div>
                        <Label htmlFor="shippingStreet">Street</Label>
                        <Textarea
                          id="shippingStreet"
                          value={formData.shippingStreet}
                          onChange={(e) => setFormData({ ...formData, shippingStreet: e.target.value })}
                          placeholder="Street address"
                          rows={2}
                        />
                      </div>
                      <div>
                        <Label htmlFor="shippingCity">City</Label>
                        <Input
                          id="shippingCity"
                          value={formData.shippingCity}
                          onChange={(e) => setFormData({ ...formData, shippingCity: e.target.value })}
                          placeholder="City"
                        />
                      </div>
                      <div>
                        <Label htmlFor="shippingState">State</Label>
                        <Input
                          id="shippingState"
                          value={formData.shippingState}
                          onChange={(e) => setFormData({ ...formData, shippingState: e.target.value })}
                          placeholder="State/Province"
                        />
                      </div>
                      <div>
                        <Label htmlFor="shippingZip">Zip Code</Label>
                        <Input
                          id="shippingZip"
                          value={formData.shippingZip}
                          onChange={(e) => setFormData({ ...formData, shippingZip: e.target.value })}
                          placeholder="Zip/Postal code"
                        />
                      </div>
                      <div>
                        <Label htmlFor="shippingCountry">Country</Label>
                        <Input
                          id="shippingCountry"
                          value={formData.shippingCountry}
                          onChange={(e) => setFormData({ ...formData, shippingCountry: e.target.value })}
                          placeholder="Country"
                        />
                      </div>
                    </div>
                  </div>
                </TabsContent>

                {/* Contacts Tab */}
                <TabsContent value="contacts" className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold">Contact Persons</h3>
                    <Button type="button" variant="outline" size="sm" onClick={addContact}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Contact
                    </Button>
                  </div>

                  {formData.contacts.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No contacts added yet. Click "Add Contact" to add one.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {formData.contacts.map((contact, index) => (
                        <Card key={index}>
                          <CardContent className="pt-6">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label>First Name</Label>
                                <Input
                                  value={contact.firstName}
                                  onChange={(e) => updateContact(index, "firstName", e.target.value)}
                                  placeholder="First name"
                                />
                              </div>
                              <div>
                                <Label>Last Name</Label>
                                <Input
                                  value={contact.lastName}
                                  onChange={(e) => updateContact(index, "lastName", e.target.value)}
                                  placeholder="Last name"
                                />
                              </div>
                              <div>
                                <Label>Email</Label>
                                <Input
                                  type="email"
                                  value={contact.email}
                                  onChange={(e) => updateContact(index, "email", e.target.value)}
                                  placeholder="email@example.com"
                                />
                              </div>
                              <div>
                                <Label>Phone</Label>
                                <Input
                                  value={contact.phone}
                                  onChange={(e) => updateContact(index, "phone", e.target.value)}
                                  placeholder="Phone number"
                                />
                              </div>
                              <div>
                                <Label>Position</Label>
                                <Input
                                  value={contact.position}
                                  onChange={(e) => updateContact(index, "position", e.target.value)}
                                  placeholder="Job title"
                                />
                              </div>
                              <div className="flex items-end gap-2">
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => removeContact(index)}
                                >
                                  Remove
                                </Button>
                                {contact.isPrimary && (
                                  <Badge variant="default">Primary</Badge>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={createCustomer.isPending}>
                  {createCustomer.isPending ? "Creating..." : "Save"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
