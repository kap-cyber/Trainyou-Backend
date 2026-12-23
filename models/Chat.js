const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema({
    room:[
        {
            type:mongoose.Schema.Types.ObjectId,
            ref:"User",
            required:true
        }
    ],
    lastMessage:{
        type:String
    }
    
},{timestamps:true});

module.exports = mongoose.model("Chat", chatSchema);