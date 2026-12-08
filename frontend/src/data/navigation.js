import {
  LayoutDashboard,
  Users,
  Calculator,
  Boxes,
  CalendarClock,
  Factory,
  Layers,
  Warehouse,
  ShoppingCart,
  ShieldCheck,
  Wrench,
  UserCog,
  Wallet,
  Zap,
  Landmark,
  Building2,
  Flame,
  Recycle,
  Truck,
  Percent,
  ClipboardCheck,
  BarChart3,
  FolderOpen,
  Settings,
  Briefcase,
} from "lucide-react";

export const navigation = [
  {
    section: "Overview",
    items: [
      {
        label: "Dashboard",
        path: "/",
        icon: LayoutDashboard,
        description: "Management overview of the whole business.",
      },
    ],
  },
  {
    section: "Sales & Planning",
    items: [
      {
        label: "Sales & CRM",
        path: "/sales",
        icon: Briefcase,
        description: "Customers, enquiries, quotations and sales orders.",
      },
      // {
      //   label: "Estimation & Costing",
      //   path: "/estimation",
      //   icon: Calculator,
      //   description: "Material, process and tooling cost calculation.",
      // },
      // {
      //   label: "Product & Artwork",
      //   path: "/products",
      //   icon: Boxes,
      //   description: "Product master, BOM and artwork approvals.",
      // },
      {
        label: "Production Planning",
        path: "/planning",
        icon: CalendarClock,
        description: "Job cards, scheduling and capacity planning.",
      },
    ],
  },
  {
    section: "Operations",
    items: [
      {
        label: "Manufacturing",
        path: "/manufacturing",
        icon: Factory,
        description:
          "Extrusion, printing, lamination, curing, slitting, pouching, packing.",
      },
      {
        label: "Cylinder & Rubbers",
        path: "/tooling",
        icon: Layers,
        description: "Cylinder sets, issue, return and repair.",
      },
      {
        label: "Inventory & Warehouse",
        path: "/inventory",
        icon: Warehouse,
        description: "Materials, WIP rolls, finished goods and stock.",
      },
      {
        label: "Purchase",
        path: "/purchase",
        icon: ShoppingCart,
        description: "Suppliers, requisitions, RFQ, PO and GRN.",
      },
      {
        label: "Dispatch",
        path: "/dispatch",
        icon: Truck,
        description: "Picking, packing, challans and delivery tracking.",
      },
    ],
  },
  {
    section: "Quality & Upkeep",
    items: [
      {
        label: "Quality (QC/QA)",
        path: "/quality",
        icon: ShieldCheck,
        description: "Inspection, NCR, CAPA and customer complaints.",
      },
      {
        label: "Maintenance",
        path: "/maintenance",
        icon: Wrench,
        description: "Machine master, preventive maintenance, breakdowns.",
      },
      {
        label: "Waste & Scrap",
        path: "/waste",
        icon: Recycle,
        description: "Waste records, rework, scrap stock and sales.",
      },
      {
        label: "Safety & Compliance",
        path: "/safety",
        icon: Flame,
        description: "Fire hood and safety equipment, PPE, incidents.",
      },
    ],
  },
  {
    section: "People & Finance",
    items: [
      {
        label: "HR & Payroll",
        path: "/hr",
        icon: UserCog,
        description: "Employees, attendance, shifts, leave and payroll.",
      },
      {
        label: "Accounts & Finance",
        path: "/finance",
        icon: Wallet,
        description: "Ledger, receivables, payables, cash and bank.",
      },
      {
        label: "Expenses & Utilities",
        path: "/expenses",
        icon: Zap,
        description: "Power bill, commercial gas, rent and admin expenses.",
      },
      {
        label: "Loans & EMI",
        path: "/loans",
        icon: Landmark,
        description: "Bank loans, EMI schedule and repayments.",
      },
      {
        label: "Fixed Assets",
        path: "/assets",
        icon: Building2,
        description: "Asset register, depreciation and disposal.",
      },
      {
        label: "Taxation",
        path: "/taxation",
        icon: Percent,
        description: "GST, e-invoice, e-way bill and tax reports.",
      },
    ],
  },
  {
    section: "Control",
    items: [
      {
        label: "Budget & Approvals",
        path: "/approvals",
        icon: ClipboardCheck,
        description: "Budgets and multi-level approval workflows.",
      },
      {
        label: "Reports & Analytics",
        path: "/reports",
        icon: BarChart3,
        description: "Sales, production, inventory, finance and HR reports.",
      },
      {
        label: "Documents",
        path: "/documents",
        icon: FolderOpen,
        description: "POs, artwork, QC reports, agreements and certificates.",
      },
      {
        label: "Administration",
        path: "/admin",
        icon: Settings,
        description: "Users, roles, master data, plants and audit trail.",
      },
    ],
  },
];

export const allModules = navigation.flatMap((group) => group.items);