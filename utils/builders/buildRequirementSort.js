const sortByPopularity=require("../sort/sortByPopularity");
const buildRequirementSort=(req)=>{

    const allowedQuery=["sortBy"]
    let sort;
    for(let key in req.query){
        if(!allowedQuery.includes(key)){
            return {createAt :-1}
        }
    }
    
    sort=sortByPopularity(req.query);
    return sort;

}
module.exports=buildRequirementSort;