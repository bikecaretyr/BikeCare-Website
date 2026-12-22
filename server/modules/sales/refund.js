// All amounts are whole paise

// Rounding the running total, not each return, makes a fully returned sale refund exactly its total
const valueOfReturned = (total, subtotal, returnedGross) =>
  subtotal ? Math.round((total * returnedGross) / subtotal) : 0;

// What one return is worth, and how much of it comes off the balance or is paid back
const returnAmounts = ({ total, subtotal, returnedBefore, returnedNow, balance }) => {
  const value =
    valueOfReturned(total, subtotal, returnedBefore + returnedNow) - valueOfReturned(total, subtotal, returnedBefore);
  const balanceReduced = Math.min(balance, value);
  return { value, discountShare: returnedNow - value, balanceReduced, refund: value - balanceReduced };
};

module.exports = { returnAmounts };
