import {
  MessageSquareText,
  Calculator,
  FileSignature,
  CalendarClock,
  Factory,
  ShieldCheck,
  Truck,
  Wallet,
  IndianRupee,
  Gauge,
  ArrowDownToLine,
  ArrowUpFromLine,
  TrendingUp,
  TrendingDown,
  Info,
  Bell,
} from "lucide-react";

export const workflowSteps = [
  { id: 1, title: "Customer Enquiry", icon: MessageSquareText, path: "/sales",
    text: "A customer asks for packaging. Sales notes the size, material, colours and quantity." },
  { id: 2, title: "Costing and Quotation", icon: Calculator, path: "/estimation",
    text: "We work out the cost of film, ink, printing and labour, then send a price." },
  { id: 3, title: "Sales Order", icon: FileSignature, path: "/sales",
    text: "The customer accepts the price and sends a purchase order. This becomes our order." },
  { id: 4, title: "Production Planning", icon: CalendarClock, path: "/planning",
    text: "The planner picks the machine and date, and checks materials and cylinders are ready." },
  { id: 5, title: "Production", icon: Factory, path: "/manufacturing",
    text: "Printing, lamination, slitting and pouching happen on the shop floor." },
  { id: 6, title: "Quality Check", icon: ShieldCheck, path: "/quality",
    text: "Every batch is inspected. Bad batches are put on hold until fixed." },
  { id: 7, title: "Dispatch", icon: Truck, path: "/dispatch",
    text: "Good products are packed, loaded and sent to the customer with a challan." },
  { id: 8, title: "Invoice and Payment", icon: Wallet, path: "/finance",
    text: "We send the invoice, track the payment, and compare real cost with the estimate." },
];

export const colourGuide = [
  { tone: "green", label: "Green", text: "Good. Everything is on track." },
  { tone: "amber", label: "Yellow", text: "Needs attention soon." },
  { tone: "red", label: "Red", text: "Urgent. Please act now." },
  { tone: "purple", label: "Purple", text: "Information or a pending item." },
];

export const iconGuide = [
  { icon: IndianRupee, label: "Rupee", text: "Money or sales value." },
  { icon: Gauge, label: "Dial", text: "How well the factory is doing against its plan." },
  { icon: ArrowDownToLine, label: "Arrow down into tray", text: "Money coming in to the company." },
  { icon: ArrowUpFromLine, label: "Arrow up out of tray", text: "Money going out of the company." },
  { icon: TrendingUp, label: "Rising line", text: "Higher than the previous period." },
  { icon: TrendingDown, label: "Falling line", text: "Lower than the previous period." },
  { icon: Info, label: "Small i", text: "Tap or hover for a plain explanation." },
  { icon: Bell, label: "Bell", text: "Alerts and notifications." },
];