// Purchase prices and vendor phone numbers are not for employees
const seesCosts = (user) => user.role !== 'employee';

const plain = (record) => (typeof record?.toJSON === 'function' ? record.toJSON() : record);

const vendorName = (vendor) => (vendor?.name ? { _id: vendor._id, name: vendor.name } : vendor);

const withoutCosts = (part) => {
  const copy = { ...plain(part) };
  if (copy.vendorBatches)
    copy.vendorBatches = copy.vendorBatches.map(({ purchasePrice: _, vendorId, ...batch }) => ({
      ...batch,
      vendorId: vendorName(vendorId),
    }));
  return copy;
};

const partFor = (user, part) => (seesCosts(user) ? part : withoutCosts(part));

const vendorFor = (user, vendor) => (seesCosts(user) ? vendor : vendorName(vendor));

// An approval request keeps a copy of the part as it was
const requestFor = (user, request) => {
  if (seesCosts(user) || request.targetModel !== 'Part' || !request.currentData) return request;
  return { ...plain(request), currentData: withoutCosts(request.currentData) };
};

module.exports = { partFor, vendorFor, requestFor };
