import mongoose from "mongoose";


const userShcema  = new mongoose.Schema({
    username:{
        type:String,
    },
    email:{
        type:String,
        unique:true,
        required:true
    },
    password:{
        type:String,
        required:true
    },
    about:String
}, {timestamps:true})


const userModel = mongoose.model("users", userShcema);

export default userModel