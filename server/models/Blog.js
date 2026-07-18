const mongoose = require("mongoose");


const blogSchema = new mongoose.Schema({

    id:{
        type:Number,
        required:true
    },

    title:{
        type:String,
        required:true
    },

    image:{
        type:String,
        required:true
    },

    paragraph:{
        type:String,
        required:true
    }

}, {
    collection: "Blog"
});


module.exports = mongoose.model("Blog", blogSchema);