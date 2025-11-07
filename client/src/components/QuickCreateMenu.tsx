import { useState } from "react";
import { Plus, FileText, FileCheck, FileSignature, CreditCard, Users, Calendar, Briefcase, CheckSquare, UserPlus, Receipt, FileEdit, Target, BookOpen, Headphones, ClipboardList, UsersRound, CalendarDays } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { QuickCreateForms } from "./QuickCreateForms";

interface QuickCreateMenuProps {
  onCreateInvoice?: () => void;
  onCreateEstimate?: () => void;
  onCreateProposal?: () => void;
  onCreateCreditNote?: () => void;
  onCreateCustomer?: () => void;
  onCreateSubscription?: () => void;
  onCreateProject?: () => void;
  onCreateTask?: () => void;
  onCreateLead?: () => void;
  onCreateExpense?: () => void;
  onCreateContract?: () => void;
  onCreateGoal?: () => void;
  onCreateArticle?: () => void;
  onCreateTicket?: () => void;
  onCreateSurvey?: () => void;
  onCreateStaffMember?: () => void;
  onCreateEvent?: () => void;
}

type FormType = 
  | "invoice" 
  | "estimate" 
  | "proposal" 
  | "creditNote" 
  | "customer" 
  | "subscription" 
  | "project" 
  | "task" 
  | "lead" 
  | "expense" 
  | "contract" 
  | "goal" 
  | "article" 
  | "ticket" 
  | "survey" 
  | "staffMember" 
  | "event"
  | null;

export default function QuickCreateMenu(props: QuickCreateMenuProps) {
  const [open, setOpen] = useState(false);
  const [activeForm, setActiveForm] = useState<FormType>(null);

  const handleCreate = (formType: FormType, action?: () => void) => {
    if (action) {
      action();
    } else {
      setActiveForm(formType);
    }
    setOpen(false);
  };

  const menuItems = [
    {
      icon: FileText,
      label: "Invoice",
      onClick: () => handleCreate("invoice", props.onCreateInvoice),
      color: "text-purple-600",
    },
    {
      icon: FileCheck,
      label: "Estimate",
      onClick: () => handleCreate("estimate", props.onCreateEstimate),
      color: "text-blue-600",
    },
    {
      icon: FileSignature,
      label: "Proposal",
      onClick: () => handleCreate("proposal", props.onCreateProposal),
      color: "text-orange-600",
    },
    {
      icon: CreditCard,
      label: "Credit Note",
      onClick: () => handleCreate("creditNote", props.onCreateCreditNote),
      color: "text-green-600",
    },
    {
      icon: Users,
      label: "Customer",
      onClick: () => handleCreate("customer", props.onCreateCustomer),
      color: "text-red-600",
    },
    {
      icon: Calendar,
      label: "Subscription",
      onClick: () => handleCreate("subscription", props.onCreateSubscription),
      color: "text-cyan-600",
    },
    {
      icon: Briefcase,
      label: "Project",
      onClick: () => handleCreate("project", props.onCreateProject),
      color: "text-indigo-600",
    },
    {
      icon: CheckSquare,
      label: "Task",
      onClick: () => handleCreate("task", props.onCreateTask),
      color: "text-green-600",
    },
    {
      icon: UserPlus,
      label: "Lead",
      onClick: () => handleCreate("lead", props.onCreateLead),
      color: "text-pink-600",
    },
    {
      icon: Receipt,
      label: "Expense of",
      onClick: () => handleCreate("expense", props.onCreateExpense),
      color: "text-yellow-600",
    },
    {
      icon: FileEdit,
      label: "Contract",
      onClick: () => handleCreate("contract", props.onCreateContract),
      color: "text-teal-600",
    },
    {
      icon: Target,
      label: "Goal",
      onClick: () => handleCreate("goal", props.onCreateGoal),
      color: "text-emerald-600",
    },
    {
      icon: BookOpen,
      label: "Article",
      onClick: () => handleCreate("article", props.onCreateArticle),
      color: "text-violet-600",
    },
    {
      icon: Headphones,
      label: "Ticket",
      onClick: () => handleCreate("ticket", props.onCreateTicket),
      color: "text-red-600",
    },
    {
      icon: ClipboardList,
      label: "Survey",
      onClick: () => handleCreate("survey", props.onCreateSurvey),
      color: "text-blue-600",
    },
    {
      icon: UsersRound,
      label: "Staff Member",
      onClick: () => handleCreate("staffMember", props.onCreateStaffMember),
      color: "text-purple-600",
    },
    {
      icon: CalendarDays,
      label: "Event",
      onClick: () => handleCreate("event", props.onCreateEvent),
      color: "text-orange-600",
    },
  ];

  return (
    <>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="default"
            size="icon"
            className="rounded-full h-10 w-10"
            title="Quick Create"
          >
            <Plus className="h-5 w-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>Quick Create</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <div className="max-h-[400px] overflow-y-auto">
            {menuItems.map((item, index) => (
              <DropdownMenuItem
                key={index}
                onClick={item.onClick}
                className="cursor-pointer"
              >
                <item.icon className={`mr-2 h-4 w-4 ${item.color}`} />
                <span>{item.label}</span>
              </DropdownMenuItem>
            ))}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
      <QuickCreateForms formType={activeForm} onClose={() => setActiveForm(null)} />
    </>
  );
}
