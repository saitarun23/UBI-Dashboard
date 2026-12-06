export const addLoan = (s, loan) => ({ ...s, loans: [...s.loans, loan], paid: { ...s.paid, [loan.id]: {} } });

// Marks one instalment as paid. The loan is now in the Finance books.
export const markEmiPaid = (s, loanId, n, rec) => ({
  ...s,
  paid: { ...s.paid, [loanId]: { ...(s.paid[loanId] || {}), [n]: rec } },
  loans: s.loans.map((l) => (l.id === loanId ? { ...l, booked: true } : l)),
});