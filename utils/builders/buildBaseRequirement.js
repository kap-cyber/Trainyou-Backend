const buildBaseRequirementFilter = (req) => {
  let filter = { isDeleted: { $ne: true } };

  if (req.user.role === "trainer") {
    filter.status = "open";
  } else if (req.user.role === "institute") {
    filter.status="open";
  }

  return filter;
};

module.exports = buildBaseRequirementFilter;