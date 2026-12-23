const filterByDate = (filter, Query) => {
  const IST_OFFSET = "+05:30";
  const { dateTime, startDate, endDate } = Query;
  if (dateTime !== undefined) {
    // const allowedDateFilters = ["today", "lastWeek", "lastMonth", "custom"];
    // if (!allowedDateFilters.includes(dateTime)) {
    //   throw new Error("Invalid dateTime filter");
    // }
    const now = new Date();
    switch (dateTime) {
      case "today":
        const today = new Date(now);
        today.setHours(0, 0, 0, 0);
        filter.createdAt = { $gte: today, $lte: now };
        break;
      case "lastWeek":
        const lastWeek = new Date(now);
        lastWeek.setDate(lastWeek.getDate() - 7);
        lastWeek.setHours(0, 0, 0, 0);
        filter.createdAt = { $gte: lastWeek, $lte: now };
        break;
      case "lastMonth":
        const lastMonth = new Date(now);
        lastMonth.setMonth(lastMonth.getMonth() - 1);
        lastMonth.setHours(0, 0, 0, 0);
        filter.createdAt = { $gte: lastMonth, $lte: now };
        break;
      case "custom":
        if (!startDate || !endDate) {
          throw new Error("Start date and end date are required");
        }
        const start = new Date(startDate + "T00:00:00.000" + IST_OFFSET);
        const end = new Date(endDate + "T23:59:59.999" + IST_OFFSET);
        if (isNaN(start) || isNaN(end)) {
          throw new Error("Invalid date format");
        }
        if (start > end) {
          throw new Error("Start date cannot be greater than end date");
        }

        filter.createdAt = {
          $gte: start,
          $lte: end,
        };
        break;
      default:
        filter._id = { $in: [] };
        break;
    }
  }
  return filter;
};
module.exports = filterByDate;
