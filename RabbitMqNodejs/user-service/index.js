const express=require("express")
const mongoose=require("mongoose")
const bodyParser=require("body-parser")


const app=express()

app.use(bodyParser.json())

//Mongodb Connect without docker
/*
mongoose.connect("mongodb://localhost:27017/users").then(()=>console.log("Connected to MongoDB"))
.catch((error)=>console.error("MongoDB connection error : ",error))
*/

//Mongodb Connect
mongoose.connect("mongodb://mongo:27017/users").then(()=>console.log("Connected to MongoDB"))
.catch((error)=>console.error("MongoDB connection error : ",error))


//User Schema Develop
const UserSchema=new mongoose.Schema({
    name:String,
    email:String
})
const User=mongoose.model("User",UserSchema)

//User Created-Post
app.post('/users',async(req,res)=>{
     const {name,email}=req.body;

     try {
        const user=new User({name,email})
        await user.save();
        res.json({
            status:200,
            user
        })
     } catch (error) {
        console.error("Error saving : ",error)
        res.status(500).json({error:"Internal Server Error"})
     }
     })

app.get("/users",async(req,res)=>{
    try {
        const users=await User.find()
         res.json({
            status:200,
            users
        })
        
    } catch (error) {
                console.error("Error saving : ",error)
        res.status(500).json({error:"Internal Server Error"})
        
    }
})     






app.get("/",(req,res)=>{
    res.send("Hello World")
})




app.listen(3001,()=>{
    console.log("The server is running on the 3001 port: User service")
})