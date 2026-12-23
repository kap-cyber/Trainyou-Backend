const buildBaseRequirementFilter = require("./buildBaseRequirement");
const filterByDate = require("../requirementFilters/filterByDate");
const filterBySearch = require("../requirementFilters/filterBySearch");
const filterByDeliveryMode = require("../requirementFilters/filterByDeliveryMode");
// const filterByInstitute = require("../requirementFilters/filterByInstitute");
const buildRequirementFilter = (req) => {
  const { dateTime, search, deliveryMode } = req.query;
  const allowedQuery = [
    "dateTime",
    "startDate",
    "endDate",
    "search",
    "deliveryMode",
    "sortBy",
  ];
  // deafult filter
  let filter = buildBaseRequirementFilter(req);

  //key checking of filter
  for (let key in req.query) {
    if (!allowedQuery.includes(key)) {
      filter._id = { $in: [] };
      return filter;
    }
  }

  // one filter apply at once
  if (dateTime !== undefined) {
    filter = filterByDate(filter, req.query);
  } else if (search !== undefined) {
    filter = filterBySearch(filter, req.query);
  } else if (deliveryMode !== undefined) {
    filter = filterByDeliveryMode(filter, req.query);
  }
  return filter;
};
module.exports = buildRequirementFilter;
