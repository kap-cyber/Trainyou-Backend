const filterByDeliveryMode=(filter,Query)=>{
    const {deliveryMode}=Query;

    if(deliveryMode!==undefined){
        switch(deliveryMode){
            case "online":
                filter.deliveryMode={$eq:'online'}
                break;
            case "offline":
                filter.deliveryMode={$eq:'offline'}
                break;
            default:
               filter._id = { $in: [] };
                break;        
        }
    }
    return filter;

}
module.exports=filterByDeliveryMode;