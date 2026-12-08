export const formatINR = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

export const formatCompactINR = (value) => {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(2)} L`;
  return formatINR(value);
};

export const plants = ["All Plants", "Plant 01", "Plant 02"];

export const heroKpis = [
  {
    id: "sales",
    title: "Today's Sales",
    value: formatCompactINR(1865000),
    sub: "Monthly target 78% achieved",
    trend: "+12.4%",
    trendUp: true,
    icon: "sales",
    variant: "purple",
    help: "Total value of goods sold and invoiced today. The percentage compares with yesterday. L means lakh (1,00,000).",
  },
  {
    id: "production",
    title: "Production Report",
    value: "87.6%",
    sub: "Planned 46.2 T / Actual 40.5 T",
    trend: "+3.1%",
    trendUp: true,
    icon: "production",
    variant: "cyan",
    help: "How much we really produced compared with the plan. 100% means the plan was fully met. Above 85% is healthy. T means tonnes.",
  },
  {
    id: "receivables",
    title: "Money to Receive",
    value: formatCompactINR(8420000),
    sub: "18 invoices, 5 overdue",
    trend: "-4.2%",
    trendUp: false,
    icon: "receivables",
    variant: "dark",
    help: "Also called Receivables. Money customers still owe us for invoices already sent. Overdue means the payment date has passed.",
  },
  {
    id: "payables",
    title: "Money to Pay",
    value: formatCompactINR(5310000),
    sub: "Due this week: 6 bills",
    trend: "+2.0%",
    trendUp: false,
    icon: "payables",
    variant: "dark",
    help: "Also called Payables. Money we still owe to suppliers for material and services.",
  },
];

export const quickStats = [
  {
    id: "stock",
    label: "Low-Stock Materials",
    value: 7,
    sub: "Below reorder level, purchase should order soon",
    chip: "Needs purchase",
    icon: "stock",
    tone: "red",
    to: "/inventory",
    help: "Materials below the reorder level. Purchase should order them soon.",
  },
  {
    id: "quotes",
    label: "Pending Quotations",
    value: 9,
    sub: "Sent to customers, no reply yet",
    chip: "Follow up",
    icon: "quotes",
    tone: "blue",
    to: "/sales",
    help: "Price offers sent to customers who have not replied yet.",
  },
  {
    id: "jobs",
    label: "Delayed Jobs",
    value: 4,
    sub: "Running behind their delivery date",
    chip: "Action needed",
    icon: "jobs",
    tone: "red",
    to: "/planning",
    help: "Production jobs running behind their delivery date.",
  },
  {
    id: "machines",
    label: "Machines Down",
    value: 2,
    sub: "Stopped for breakdown or repair",
    chip: "Check maintenance",
    icon: "machines",
    tone: "amber",
    to: "/maintenance",
    help: "Machines that are stopped because of a breakdown or repair.",
  },

  // { id: "orders", label: "Open Sales Orders", value: 24, icon: "orders", tone: "purple", to: "/sales",
  //   help: "Customer orders we accepted that are not fully delivered yet." },
  // { id: "qc", label: "QC Holds", value: 3, icon: "qc", tone: "amber", to: "/quality",
  //   help: "Batches stopped because they did not pass the quality check." },
  // { id: "present", label: "Employees Present", value: "112/124", icon: "hr", tone: "green", to: "/hr",
  //   help: "Employees who marked attendance today, out of the total employees." },
  // { id: "approvals", label: "Pending Approvals", value: 11, icon: "approvals", tone: "purple", to: "/approvals",
  //   help: "Requests waiting for a manager's approval: purchases, quotations, payroll and so on." },
];

export const panelHelp = {
  salesProduction:
    "Purple is how much we sold. Blue is how much we produced. If sales stay above production for a long time, deliveries may become late.",
  cashFlow:
    "Green is money received from customers. Pink is money paid out. Green above pink means we are earning more than we spend.",
  processOutput:
    "Shows which factory process produced how much today: printing, lamination, slitting or pouching.",
  expenses:
    "Where this month's money went: electricity, gas, rent, bank EMI, maintenance and office costs.",
  weekly: "Total production in tonnes for each day of this week.",
  jobs: "Jobs that are late or stopped. Stuck At tells you which step is the problem.",
  machines:
    "Running means working. Idle means switched off but healthy. Breakdown means it needs repair. The bar shows how busy the machine is.",
  alerts:
    "Automatic warnings: low stock, machine faults, safety inspections and payments due. Red is the most urgent.",
  approvals: "Items waiting for your decision. Click Review to open and approve them.",
  budget:
    "Compares what we planned to spend with what we really spent. Red means we spent more than planned. Green means we saved.",
};
export const salesVsProduction = [
  { month: "Jan", sales: 62, production: 55 },
  { month: "Feb", sales: 58, production: 60 },
  { month: "Mar", sales: 71, production: 64 },
  { month: "Apr", sales: 66, production: 69 },
  { month: "May", sales: 84, production: 74 },
  { month: "Jun", sales: 79, production: 78 },
  { month: "Jul", sales: 92, production: 83 },
  { month: "Aug", sales: 88, production: 86 },
  { month: "Sep", sales: 97, production: 90 },
  { month: "Oct", sales: 104, production: 95 },
  { month: "Nov", sales: 99, production: 97 },
  { month: "Dec", sales: 112, production: 101 },
];

export const cashFlow = [
  { month: "Jul", inflow: 48, outflow: 39 },
  { month: "Aug", inflow: 52, outflow: 44 },
  { month: "Sep", inflow: 61, outflow: 50 },
  { month: "Oct", inflow: 58, outflow: 55 },
  { month: "Nov", inflow: 69, outflow: 57 },
  { month: "Dec", inflow: 74, outflow: 60 },
];

export const processOutput = [
  { name: "Printing", value: 34, color: "#22d3ee" },
  { name: "Lamination", value: 26, color: "#3b82f6" },
  { name: "Slitting", value: 18, color: "#a855f7" },
  { name: "Pouching", value: 22, color: "#e879f9" },
];

export const expenseBreakdown = [
  { name: "Electricity", value: 448000, color: "#e879f9" },
  { name: "Commercial Gas", value: 182000, color: "#22d3ee" },
  { name: "Rent", value: 250000, color: "#3b82f6" },
  { name: "Bank EMI", value: 125000, color: "#a855f7" },
  { name: "Maintenance", value: 75000, color: "#34d399" },
  { name: "Admin", value: 62000, color: "#fbbf24" },
];

export const weeklyProduction = [
  { day: "Mon", output: 5.2 },
  { day: "Tue", output: 6.1 },
  { day: "Wed", output: 5.8 },
  { day: "Thu", output: 7.0 },
  { day: "Fri", output: 6.6 },
  { day: "Sat", output: 4.4 },
];

export const delayedJobs = [
  {
    job: "JOB-2026-0142",
    customer: "ABC Foods",
    product: "Snack Pouch 180x250",
    stage: "Lamination",
    due: "20 Dec",
    delay: "2 days",
    status: "Delayed",
  },
  {
    job: "JOB-2026-0139",
    customer: "XYZ Snacks",
    product: "Laminated Roll PET+PE",
    stage: "Printing",
    due: "18 Dec",
    delay: "3 days",
    status: "Delayed",
  },
  {
    job: "JOB-2026-0151",
    customer: "Sri Dairy",
    product: "Milk Pouch 500ml",
    stage: "Material Shortage",
    due: "22 Dec",
    delay: "1 day",
    status: "On Hold",
  },
  {
    job: "JOB-2026-0155",
    customer: "Green Valley",
    product: "Pickle Pouch 200g",
    stage: "Cylinder Pending",
    due: "24 Dec",
    delay: "1 day",
    status: "On Hold",
  },
];

export const alerts = [
  { id: 1, type: "stock", title: "PET film 12 micron below reorder level", meta: "Stock 420 kg / Reorder 800 kg", level: "red" },
  { id: 2, type: "machine", title: "Laminator 02 breakdown", meta: "Heater fault, downtime 3h 20m", level: "red" },
  { id: 3, type: "maintenance", title: "Slitter 01 blade inspection due", meta: "Preventive maintenance, tomorrow", level: "amber" },
  { id: 4, type: "safety", title: "Fire hood inspection due", meta: "Printing hall, due in 3 days", level: "amber" },
  { id: 5, type: "emi", title: "Bank EMI due on 5 Dec", meta: "Amount Rs 1,25,000", level: "blue" },
  { id: 6, type: "tooling", title: "Cylinder set CYL-SET-0082 incomplete", meta: "CYL-003 issued to Printing 01", level: "amber" },
];

export const approvals = [
  { id: 1, title: "Purchase Order PO-2026-0318", by: "Purchase Manager", amount: "₹4,50,000", type: "Purchase" },
  { id: 2, title: "Quotation QUO-2026-0081 Rev 02", by: "Sales Manager", amount: "₹2,50,000", type: "Quotation" },
  { id: 3, title: "Payroll - November 2026", by: "HR Manager", amount: "₹28,40,000", type: "Payroll" },
  { id: 4, title: "Stock adjustment ADJ-0045", by: "Stores Manager", amount: "120 kg", type: "Inventory" },
  { id: 5, title: "Tooling repair TR-0021", by: "Production Manager", amount: "₹18,000", type: "Tooling" },
];

export const budgetVsActual = [
  { category: "Electricity", budget: 400000, actual: 448000 },
  { category: "Maintenance", budget: 100000, actual: 75000 },
  { category: "Admin", budget: 50000, actual: 62000 },
  { category: "Tooling", budget: 150000, actual: 132000 },
];

export const machineStatus = [
  { name: "Extruder 01", status: "Running", load: 92 },
  { name: "Printing 01", status: "Running", load: 88 },
  { name: "Printing 02", status: "Idle", load: 0 },
  { name: "Laminator 01", status: "Running", load: 81 },
  { name: "Laminator 02", status: "Breakdown", load: 0 },
  { name: "Slitter 01", status: "Running", load: 74 },
  { name: "Pouching 01", status: "Running", load: 90 },
];