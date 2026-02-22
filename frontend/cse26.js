// let arr1=[1,2,3,4]
// let arr2 =[2,4,6,8]
// let arr3=[...arr1,...arr2]
// arr2.push(5)
// console.log(arr3)
// // console.log(arr2)
// // console.log([...arr1])


// let s="Javascript"
// console.log({...s})
// // console.log(s.split(""))


// let arr1=[1,2]
// function add(a,b){
//     console.log(a+b)
// }
// // add(arr1[0], arr1[1])
// // by spread operator
// add(...arr1)


// let obj1={
//     "name" : "jack",
//     "age":8,
//     "class":"CSE26"
//  }
//  let obj2={
//     "name" : "jone",
//     "age":8,
//     "class":"CSE26"
//  }
//  obj2.name1="jone"
//  let obj3={...obj1,...obj2}
// // let obj2=obj1
// // obj2.name="jhon"
// // console.log(obj1)
// // console.log(obj2)
// // // console.log(obj1.name)
// console.log(obj3)


// rest


// let arr1=[11,25,34,45,67]
// function print(a,b,...c){
// console.log(a,b,c)
// }
// print(...arr1)
// print(arr1[0],arr1[1],arr1[2])


// t-structuring


let obj1={
    "name":"john",
    "age":24,
    "class":"CSE25",
    "address":{
        "city":"meerut",
        "pincode":123
    }
}
console.log(obj1.address.pincode)
// let {sname,sage,sclass}=obj1
let {name,age,class1,address}=obj1
// let sname=obj1.name
// let sage=obj1.age
// let sclass=obj1.class
// console.log(sname)
console.log(pincode)
console.log(age)
console.log(class1)
console.log(address)