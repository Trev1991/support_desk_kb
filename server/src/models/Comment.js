import mongoose from 'mongoose'
const commentSchema=new mongoose.Schema({ticketId:{type:mongoose.Schema.Types.ObjectId,ref:'Ticket',index:true},authorId:{type:mongoose.Schema.Types.ObjectId,ref:'User'},body:String,isInternal:{type:Boolean,default:false}},{timestamps:true})
export const Comment=mongoose.model('Comment',commentSchema)
