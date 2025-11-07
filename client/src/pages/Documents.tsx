import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { Plus, FileText, Download, Eye, Folder, Loader2, FileDown } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { generateDocumentPDF } from "@/lib/pdfGenerator";

export default function Documents() {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    relatedTo: "",
    relatedId: "",
    fileUrl: "",
    fileName: "",
    fileSize: "",
    visibility: "private",
  });

  const { data: documents, isLoading, refetch } = trpc.documents.list.useQuery();
  const { data: customers } = trpc.customers.list.useQuery();
  const { data: projects } = trpc.projects.list.useQuery();
  
  const createDocument = trpc.documents.create.useMutation({
    onSuccess: () => {
      toast.success("Document uploaded successfully");
      setOpen(false);
      refetch();
      setFormData({
        title: "",
        description: "",
        category: "",
        relatedTo: "",
        relatedId: "",
        fileUrl: "",
        fileName: "",
        fileSize: "",
        visibility: "private",
      });
    },
    onError: (error: any) => {
      toast.error(`Failed to upload document: ${error.message}`);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createDocument.mutate({
      title: formData.title,
      description: formData.description,
      category: formData.category,
      relatedTo: formData.relatedTo || undefined,
      relatedId: formData.relatedId ? parseInt(formData.relatedId) : undefined,
      fileUrl: formData.fileUrl,
      fileName: formData.fileName,
      fileSize: formData.fileSize ? parseInt(formData.fileSize) : undefined,
      visibility: formData.visibility,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // In a real app, you would upload to S3 here
      setFormData({
        ...formData,
        fileName: file.name,
        fileSize: file.size.toString(),
        fileUrl: `https://example.com/files/${file.name}`, // Placeholder
      });
      toast.info("File selected. In production, this would upload to S3.");
    }
  };

  const getVisibilityBadge = (visibility: string) => {
    return visibility === "public" ? (
      <Badge variant="default">Public</Badge>
    ) : (
      <Badge variant="secondary">Private</Badge>
    );
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const totalDocuments = documents?.length || 0;
  const publicDocuments = 0; // Schema doesn't have visibility field
  const privateDocuments = totalDocuments;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Documents</h1>
            <p className="text-muted-foreground mt-2">
              Upload, organize, and share documents
            </p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Upload Document
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Upload New Document</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="file">File *</Label>
                  <Input
                    id="file"
                    type="file"
                    onChange={handleFileChange}
                    required
                  />
                  {formData.fileName && (
                    <p className="text-sm text-muted-foreground">
                      Selected: {formData.fileName} ({formatFileSize(parseInt(formData.fileSize))})
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Document title"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Brief description of the document"
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Input
                      id="category"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      placeholder="e.g., Contract, Invoice, Report"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="visibility">Visibility *</Label>
                    <Select
                      value={formData.visibility}
                      onValueChange={(value) => setFormData({ ...formData, visibility: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="private">Private</SelectItem>
                        <SelectItem value="public">Public</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="relatedTo">Related To</Label>
                    <Select
                      value={formData.relatedTo}
                      onValueChange={(value) => setFormData({ ...formData, relatedTo: value, relatedId: "" })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select type (optional)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="customer">Customer</SelectItem>
                        <SelectItem value="project">Project</SelectItem>
                        <SelectItem value="invoice">Invoice</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {formData.relatedTo && (
                    <div className="space-y-2">
                      <Label htmlFor="relatedId">Select {formData.relatedTo}</Label>
                      <Select
                        value={formData.relatedId}
                        onValueChange={(value) => setFormData({ ...formData, relatedId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={`Select ${formData.relatedTo}`} />
                        </SelectTrigger>
                        <SelectContent>
                          {formData.relatedTo === 'customer' && customers?.map((c: any) => (
                            <SelectItem key={c.id} value={c.id.toString()}>
                              {c.company || `${c.firstName} ${c.lastName}`}
                            </SelectItem>
                          ))}
                          {formData.relatedTo === 'project' && projects?.map((p: any) => (
                            <SelectItem key={p.id} value={p.id.toString()}>
                              {p.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createDocument.isPending}>
                    {createDocument.isPending ? "Uploading..." : "Upload Document"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Statistics Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Documents</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalDocuments}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Public</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{publicDocuments}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Private</CardTitle>
              <Folder className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{privateDocuments}</div>
            </CardContent>
          </Card>
        </div>

        {/* Documents Table */}
        <Card>
          <CardHeader>
            <CardTitle>Document Library</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>File Name</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Related To</TableHead>
                  <TableHead>Visibility</TableHead>
                  <TableHead>Uploaded</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {documents && documents.length > 0 ? (
                  documents.map((doc: any) => (
                    <TableRow key={doc.id}>
                      <TableCell className="font-medium">{doc.name}</TableCell>
                      <TableCell>{doc.fileType || '-'}</TableCell>
                      <TableCell className="text-sm">{doc.filePath?.split('/').pop() || '-'}</TableCell>
                      <TableCell>{doc.fileSize ? formatFileSize(doc.fileSize) : '-'}</TableCell>
                      <TableCell>
                        {doc.customerId ? `Customer #${doc.customerId}` : doc.projectId ? `Project #${doc.projectId}` : '-'}
                      </TableCell>
                      <TableCell><Badge variant="secondary">Private</Badge></TableCell>
                      <TableCell>{new Date(doc.createdAt).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toast.info("View functionality - would open document")}
                          >
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toast.info("Download functionality - would download file")}
                          >
                            <Download className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              const relatedInfo = doc.customerId ? `Customer #${doc.customerId}` : doc.projectId ? `Project #${doc.projectId}` : undefined;
                              generateDocumentPDF(doc, relatedInfo);
                              toast.success("PDF generated successfully");
                            }}
                          >
                            <FileDown className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground">
                      No documents found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
