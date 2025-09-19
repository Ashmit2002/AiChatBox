require('dotenv').config()
const app = require('./src/app')
const { createServer } = require("http");
const { Server } = require("socket.io");
const generateResponse = require('./src/services/ai.service')


const httpServer = createServer(app);
const io = new Server(httpServer, { 
    cors:{
        origin:"http://localhost:5173",
    }
 });

const chatHistory = [
 
]

//io means purra server ----- socket means single user
io.on("connection", (socket) => {
    console.log("A user connected");
    socket.on("disconnect",()=>{
        console.log("A user Disconnected")
    })

    //custom event
    socket.on('ai-message',async (data)=>{
        console.log("Prompt Recieved: ",data)
        chatHistory.push({
            role:"user",
            parts:[{text: data}]
        })
        const response= await generateResponse(chatHistory);

        chatHistory.push({
            role:"model",
            parts:[{text:response}]
        })
        socket.emit("ai-message-response",response)
    })
});

httpServer.listen(3000,()=>{
    console.log("Server in running on port 3000")
})