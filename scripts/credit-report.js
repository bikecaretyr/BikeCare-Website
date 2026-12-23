// Read-only report on how the live records will look to the new version: counts and totals, nothing about people.
//   REPORT_MONGO_URI='mongodb+srv://<read-only user>:<password>@<host>/<database>' node scripts/credit-report.js
// It never reads .env and loads no models, so it writes nothing and builds no indexes.
const mongoose = require('mongoose');

const open = { status: { $nin: ['Delivered', 'Cancelled'] } };
const delivered = { status: 'Delivered', paymentMode: { $ne: 'Credit' }, balanceAmount: { $gt: 0 } };
const credit = { status: { $ne: 'Cancelled' }, paymentMode: 'Credit', balanceAmount: { $gt: 0 } };

// A payment entry recorded as "Credit" counts as money received in both versions
const creditEntries = (size) => [
  { $unwind: '$paymentHistory' },
  { $match: { 'paymentHistory.mode': 'Credit', $expr: { [size]: ['$paymentHistory.amount', '$totalAmount'] } } },
];

const SECTIONS = {
  deliveredNothingPaid: {
    title: '1a. Delivered, not marked Credit, no payment recorded (would show as unpaid)',
    stages: [{ $match: { ...delivered, paidAmount: { $not: { $gt: 0 } } } }],
    amount: '$balanceAmount',
  },
  deliveredPartPaid: {
    title: '1b. Delivered, not marked Credit, part paid',
    stages: [{ $match: { ...delivered, paidAmount: { $gt: 0 } } }],
    amount: '$balanceAmount',
  },
  creditOwing: {
    title: '2a. Credit jobs with a balance',
    stages: [{ $match: credit }],
    amount: '$balanceAmount',
  },
  creditMarkedCollected: {
    title: '2b. ...of those, already flagged as collected',
    stages: [{ $match: { ...credit, creditCollected: true } }],
    amount: '$balanceAmount',
  },
  creditEntriesFullBill: {
    title: '3a. Payments entered as "Credit" for the whole bill (show as paid)',
    stages: creditEntries('$gte'),
    amount: '$paymentHistory.amount',
  },
  creditEntriesPartBill: {
    title: '3b. Payments entered as "Credit" for part of the bill',
    stages: creditEntries('$lt'),
    amount: '$paymentHistory.amount',
  },
  openWithBalance: {
    title: '4a. Not yet delivered, not marked Credit, with a balance',
    stages: [{ $match: { ...open, paymentMode: { $ne: 'Credit' }, balanceAmount: { $gt: 0 } } }],
    amount: '$balanceAmount',
  },
  noBalanceField: {
    title: '4b. Jobs with no balance stored at all (amount is the bill total)',
    stages: [{ $match: { status: { $ne: 'Cancelled' }, balanceAmount: null } }],
    amount: '$totalAmount',
  },
};

const rupees = (value) => Math.round(value * 100) / 100;

const rowsOf = async (db, { stages, amount }, codes) => {
  const found = await db
    .collection('jobcards')
    .aggregate([
      ...stages,
      {
        $group: {
          _id: {
            branch: '$branch',
            month: { $dateToString: { format: '%Y-%m', date: '$serviceInDate', timezone: 'Asia/Kolkata' } },
            mode: '$paymentMode',
          },
          count: { $sum: 1 },
          amount: { $sum: amount },
        },
      },
    ])
    .toArray();
  return found
    .map(({ _id, count, amount: total }) => ({
      branch: codes.get(String(_id.branch)) ?? '?',
      month: _id.month ?? '?',
      mode: _id.mode ?? '?',
      count,
      amount: rupees(total),
    }))
    .sort((a, b) => `${a.branch}${a.month}${a.mode}`.localeCompare(`${b.branch}${b.month}${b.mode}`));
};

const buildReport = async (db) => {
  const jobs = await db.collection('jobcards').countDocuments();
  if (!jobs) throw new Error(`No job cards in "${db.databaseName}". Is the database name in the address?`);

  const branches = await db
    .collection('branches')
    .find({}, { projection: { code: 1 } })
    .toArray();
  const codes = new Map(branches.map((branch) => [String(branch._id), branch.code]));
  const report = { database: db.databaseName, jobs };
  for (const [name, section] of Object.entries(SECTIONS)) {
    const rows = await rowsOf(db, section, codes);
    report[name] = {
      count: rows.reduce((total, row) => total + row.count, 0),
      amount: rupees(rows.reduce((total, row) => total + row.amount, 0)),
      rows,
    };
  }
  return report;
};

const formatReport = (report) => {
  const lines = [`Database "${report.database}", ${report.jobs} job cards`];
  for (const [name, { title }] of Object.entries(SECTIONS)) {
    const { count, amount, rows } = report[name];
    lines.push('', `${title}: ${count}, Rs ${amount}`);
    for (const row of rows)
      lines.push(
        `     ${row.branch.padEnd(8)}${row.month.padEnd(9)}${row.mode.padEnd(8)}${row.count}  Rs ${row.amount}`
      );
  }
  return lines.join('\n');
};

const run = async () => {
  const uri = process.env.REPORT_MONGO_URI;
  if (!uri) throw new Error('Set REPORT_MONGO_URI to the database to read. .env is deliberately not used.');
  const connection = await mongoose.createConnection(uri, { autoIndex: false, autoCreate: false }).asPromise();
  try {
    console.log(formatReport(await buildReport(connection.db)));
  } finally {
    await connection.close();
  }
};

if (require.main === module) {
  run().catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  });
}

module.exports = { buildReport, formatReport };
