import mongoose from 'mongoose'
const userSchema=new mongoose.Schema({name:String,email:{type:String,unique:true},role:{type:String,enum:['customer','agent','admin'],default:'customer'},passwordHash:String},{timestamps:true})
export const User=mongoose.model('User',userSchema)
