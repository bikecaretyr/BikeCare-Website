const toPaise = (amount) => Math.round((amount || 0) * 100);
const roundMoney = (amount) => toPaise(amount) / 100;

module.exports = { toPaise, roundMoney };
