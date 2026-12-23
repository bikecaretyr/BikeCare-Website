// The condition for the days a user picked. Days are Indian days, whatever the server's time zone
const istDayRange = (from, to) => ({
  ...(from && { $gte: new Date(`${from}T00:00:00+05:30`) }),
  ...(to && { $lte: new Date(`${to}T23:59:59.999+05:30`) }),
});

module.exports = { istDayRange };
