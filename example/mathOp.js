const name="Reka"
function add(a,b){
    return a+b;
}
function sub(a,b){
    return a-b;
}
//module.exports.numbers=add;
//module.exports.sub=sub;
module.exports={
    numbers:add,
    sub:sub,
    names:name,
}
//console.log(module);