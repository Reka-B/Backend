/*const mathOp=require("./mathOp")
console.log(mathOp.numbers(20,30));

/*const {currentDate,currentYear}=require("./logger")
console.log(currentDate(),currentYear());
const path=require("path");
console.log(__dirname);
console.log(path.parse(__filename))*/

const express=require('express');
const app=express();
const todoArr=[
    {
      id:1,
      task:"create API",
      tags:["Nodejs"],
      status:"todo"

    },
    {
      id:2,
      task:"create API",
      tags:["Reactjs"],
      status:"todo"
    },
    {
      id:3,
      task:"create API",
      tags:["express js"],
      status:"todo"
    }
]

app.get('/',(req,res)=>{
    res.send("Hello Reka")
})
app.get('/todos',(req,res)=>{
    res.send(todoArr);
})
/*app.get('/todos/:id/:status',(req,res)=>{
    res.send(req.params);
})*/
app.get('/todos/:id',(req,res)=>{
  const todoId=parseInt(req.params.id);
  const todo=todoArr.find((t)=>t.id===todoId);
  //console.log(todo,typeof todoId);
  res.send(todo);
});
app.listen(5173,()=>{
    console.log("server running at 3000");
})