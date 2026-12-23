const filterBySearch = (filter,Query) => {
  const { search } = Query;
  if(search!==undefined && search===""){
    filter._id={$in:[]}
    return filter;
  }
 else if (search?.trim()) {
    filter.title = { $regex: search.trim(), $options: "i" };
  }
  return filter;
};
module.exports = filterBySearch;
