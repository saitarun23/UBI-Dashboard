import { nextExpenseId, nextSimple, catOf } from "./expenseData";
import { todayISO, addDays } from "../utils/dates";

/* Expenses */
const blank = { tax: 0, billNo: "", note: "", approvedBy: "", financeBy: "", paidOn: "", bank: "", jv: "", source: "manual", rentId: "", forMonth: "" };

export const addExpense = (s, e) => ({ ...s, expenses: [{ ...blank, ...e, id: e.id || nextExpenseId(s.expenses) }, ...s.expenses] });
export const patchExpense = (s, id, patch) => ({ ...s, expenses: s.expenses.map((e) => (e.id === id ? { ...e, ...patch } : e)) });

/* Electricity */
export const addReading = (s, rd) => ({ ...s, readings: [...s.readings, rd] });

/* Gas cylinders */
export const addGasEntry = (s, g) => ({ ...s, gas: [...s.gas, { ...g, id: nextSimple(s.gas, "G") }] });

/* Rent */
export const addAgreement = (s, a) => ({ ...s, agreements: [...s.agreements, { ...a, id: nextSimple(s.agreements, "AGR") }] });

// A rent bill for one month, ready for approval
export function rentBill(s, ag, month) {
  const today = todayISO();
  const due = `${month}-${String(ag.dueDay).padStart(2, "0")}`;
  return {
    id: nextExpenseId(s.expenses), category: "Factory rent", vendor: ag.landlord, billNo: `Rent ${month}`, date: today,
    due: due < today ? today : due, amount: ag.monthly, tax: 0, stage: "Requested", requestedBy: "Accounts",
    note: `${ag.location}, agreement ${ag.no}`, source: "rent", rentId: ag.id, forMonth: month,
  };
}

export const gasBill = (s, { supplier, qty, rate }) => ({
  id: nextExpenseId(s.expenses), category: "Commercial gas", vendor: supplier, billNo: `Gas, ${qty} cylinders`, date: todayISO(),
  due: addDays(todayISO(), 15), amount: qty * rate, tax: 0, stage: "Requested", requestedBy: "Stores", note: "", source: "gas", rentId: "", forMonth: "",
});

export const acctFor = (category) => catOf(category).acct;