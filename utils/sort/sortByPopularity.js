const sortByPopularity = (query) => {
  const { sortBy } = query;
  if (sortBy !== undefined) {
    switch (sortBy) {
      case "mostViewed":
        return { viewedCount: -1 };

      case "leastViewed":
        return { viewedCount: 1 };

      case "mostApplied":
        return { appliedCount: -1 };

      case "leastApplied":
        return { appliedCount: 1 };

      default:
        return { createdAt: -1 }; // fallback default
    }
  }
};

module.exports = sortByPopularity;
