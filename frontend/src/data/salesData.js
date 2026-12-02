export const enquiryStages = [
  "New",
  "Assigned",
  "Under Estimation",
  "Quoted",
  "Negotiation",
  "Won",
  "Lost",
];

export const customers = [
  { id: "CUS-001", name: "ABC Foods", type: "Domestic", contact: "Ramesh Kumar", phone: "98480 00001",
    terms: "30 days", creditLimit: 1000000, outstanding: 250000, status: "Active" },
  { id: "CUS-002", name: "XYZ Snacks", type: "Domestic", contact: "Lakshmi Devi", phone: "98480 00002",
    terms: "30 days", creditLimit: 800000, outstanding: 180000, status: "Active" },
  { id: "CUS-003", name: "Sri Dairy", type: "Domestic", contact: "Venkat Rao", phone: "98480 00003",
    terms: "15 days", creditLimit: 600000, outstanding: 0, status: "Active" },
  { id: "CUS-004", name: "Green Valley Pickles", type: "Domestic", contact: "Anitha Reddy", phone: "98480 00004",
    terms: "45 days", creditLimit: 500000, outstanding: 95000, status: "Active" },
  { id: "CUS-005", name: "Coastal Exports", type: "Export", contact: "Mohan Das", phone: "98480 00005",
    terms: "Advance", creditLimit: 1500000, outstanding: 0, status: "Inactive" },
];

export const enquiries = [
  { id: "ENQ-2026-0041", date: "02 Nov", customer: "ABC Foods", product: "Snack Pouch 180x250", qty: 100000,
    colours: 8, delivery: "20 Jan", salesperson: "Suresh", status: "Won" },
  { id: "ENQ-2026-0042", date: "05 Nov", customer: "XYZ Snacks", product: "Laminated Roll PET+PE", qty: 4500,
    colours: 6, delivery: "10 Jan", salesperson: "Suresh", status: "Negotiation" },
  { id: "ENQ-2026-0043", date: "11 Nov", customer: "Sri Dairy", product: "Milk Pouch 500ml", qty: 250000,
    colours: 4, delivery: "05 Jan", salesperson: "Madhavi", status: "Quoted" },
  { id: "ENQ-2026-0044", date: "19 Nov", customer: "Green Valley Pickles", product: "Pickle Pouch 200g", qty: 60000,
    colours: 5, delivery: "30 Jan", salesperson: "Madhavi", status: "Under Estimation" },
  { id: "ENQ-2026-0045", date: "27 Nov", customer: "Coastal Exports", product: "Seafood Pack 1kg", qty: 40000,
    colours: 7, delivery: "15 Feb", salesperson: "Suresh", status: "New" },
  { id: "ENQ-2026-0046", date: "28 Nov", customer: "XYZ Snacks", product: "Chips Pouch 90g", qty: 150000,
    colours: 8, delivery: "25 Jan", salesperson: "Suresh", status: "Assigned" },
  { id: "ENQ-2026-0039", date: "20 Oct", customer: "Sri Dairy", product: "Curd Cup Lid Film", qty: 20000,
    colours: 3, delivery: "10 Dec", salesperson: "Madhavi", status: "Lost" },
];

export const quotations = [
  { id: "QUO-2026-0081", rev: "Rev 02", customer: "ABC Foods", amount: 250000, validity: "15 Dec", status: "Sent" },
  { id: "QUO-2026-0081", rev: "Rev 01", customer: "ABC Foods", amount: 262000, validity: "30 Nov", status: "Revised" },
  { id: "QUO-2026-0083", rev: "Rev 01", customer: "XYZ Snacks", amount: 540000, validity: "18 Dec", status: "Sent" },
  { id: "QUO-2026-0086", rev: "Rev 01", customer: "Sri Dairy", amount: 1180000, validity: "22 Dec", status: "Sent" },
  { id: "QUO-2026-0079", rev: "Rev 01", customer: "Sri Dairy", amount: 310000, validity: "10 Nov", status: "Rejected" },
  { id: "QUO-2026-0088", rev: "Rev 01", customer: "Green Valley Pickles", amount: 205000, validity: "28 Dec", status: "Draft" },
];

export const orders = [
  { id: "SO-2026-0102", customerPO: "CUST-PO-4512", customer: "ABC Foods", product: "Snack Pouch 180x250",
    qty: 100000, value: 250000, delivery: "20 Jan", job: "JOB-2026-0142", status: "In Production" },
  { id: "SO-2026-0099", customerPO: "PO/XYZ/778", customer: "XYZ Snacks", product: "Laminated Roll PET+PE",
    qty: 3800, value: 410000, delivery: "18 Dec", job: "JOB-2026-0139", status: "In Production" },
  { id: "SO-2026-0101", customerPO: "SD-2211", customer: "Sri Dairy", product: "Milk Pouch 500ml",
    qty: 200000, value: 860000, delivery: "22 Dec", job: "JOB-2026-0151", status: "Confirmed" },
  { id: "SO-2026-0104", customerPO: "GVP-0412", customer: "Green Valley Pickles", product: "Pickle Pouch 200g",
    qty: 50000, value: 180000, delivery: "24 Dec", job: "JOB-2026-0155", status: "Confirmed" },
  { id: "SO-2026-0094", customerPO: "ABC/2290", customer: "ABC Foods", product: "Snack Pouch 100x180",
    qty: 80000, value: 195000, delivery: "28 Nov", job: "JOB-2026-0121", status: "Dispatched" },
];