const categories = {
  Income: [
    "Salary",
    "Allowance",
    "Scholarship",
    "Freelance",
    "Business",
    "Other Income",
  ],
  Expense: [
    "Food",
    "Transportation",
    "Education",
    "Shopping",
    "Housing",
    "Health",
    "Internet and Communication",
    "Entertainment",
    "Other Expenses",
  ],
};
const methods = ["Cash", "Bank transfer", "Telebirr", "Card", "Other"];
const scopes = ["Overall", ...categories.Expense];
function validDate(value) {
  return (
    /^[1-9]\d{3}-\d\d-\d\d$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().startsWith(value)
  );
}
function validAmount(value) {
  return Number.isSafeInteger(value) && value > 0 && value <= 99999999999;
}
function validate(t) {
  if (typeof t.title !== "string" || !t.title.trim() || t.title.length > 80)
    return "Enter a title of 1–80 characters.";
  if (!validAmount(t.amount))
    return "Enter a positive amount up to 999,999,999.99 with at most two decimals.";
  if (
    !["Income", "Expense"].includes(t.type) ||
    !categories[t.type].includes(t.category)
  )
    return "Choose a valid type and category.";
  if (!validDate(t.date)) return "Choose a valid date from 1000 to 9999.";
  if (!methods.includes(t.method)) return "Choose a payment method.";
  if (typeof t.notes !== "string" || t.notes.length > 300)
    return "Limit notes to 300 characters.";
}
