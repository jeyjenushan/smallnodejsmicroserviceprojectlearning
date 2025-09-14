const express=require("express")
const mongoose=require("mongoose")
const bodyParser=require("body-parser")
const app=express()
const amqp=require("amqplib")

app.use(bodyParser.json())

mongoose.connect("mongodb://mongo:27017/tasks").then(()=>console.log("Connected to MongoDB"))
.catch((error)=>console.error("MongoDB connection error : ",error))

const taskSchema=new mongoose.Schema({
    title:String,
    description:String,
    userId:String,
    createdAt:{
        type:Date,
        default:Date.now
    }

})

const Task=mongoose.model("Task",taskSchema)

//Global variable for rabbit MQ connection and rabbite MQ channel

let channel,connection;

async function connectRabbitMQWithRery(retries=5,delay=3000) {
    
    while (retries) {
        try {
            connection=await amqp.connect("amqp://rabbitmq")
            channel=await connection.createChannel();
            await channel.assertQueue("task_created")
            console.log("Connect to RabbitMQ");

            

        } catch (error) {
            console.error("RabbitMQ Connection Error : ",error.message);
            retries--;
            console.error("Retries",retries);
            await new Promise(res=>setTimeout(res,delay))
            
        }
    }
}



//Task Created-Post
app.post('/tasks',async(req,res)=>{
     const {title,description,userId}=req.body;

     try {
        const task=new Task({title,description,userId})
        await task.save();
        const message={
            taskId:task._id,
            userId,title,description
        }

        if(!channel){
            return res.status(503).json({
                error:"RabbitMQ not connected"
            })
        }
        channel.sendToQueue("task_created",Buffer.from(
            JSON.stringify(message)
        ))

        res.json({
            status:200,
            task
        })
     } catch (error) {
        console.error("Error saving : ",error)
        res.status(500).json({error:"Internal Server Error"})
     }
     })

app.get("/tasks",async(req,res)=>{
    try {
        const tasks=await Task.find()
         res.json({
            status:200,
            tasks
        })
        
    } catch (error) {
                console.error("Error saving : ",error)
        res.status(500).json({error:"Internal Server Error"})
        
    }
})     






app.get("/",(req,res)=>{
    res.send("Hello World")
})




app.listen(3002,()=>{
    console.log("The server is running on the 3002 port: task service")
    connectRabbitMQWithRery()
})