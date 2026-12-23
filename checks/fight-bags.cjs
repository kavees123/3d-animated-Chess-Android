const makeFights=require('../app/variation.js'),assert=require('node:assert/strict');
let count=0;
for(let n=1;n<=10;n++){
 const rules={all:n};let bag=makeFights();
 for(let a=1;a<=6;a++)for(let d=1;d<=5;d++){
  let last=-1;
  for(let cycle=0;cycle<12;cycle++){
   const q=new Set();
   for(let i=0;i<n;i++){
    let sign=i%2?-1:1;
    if(i===n>>1)bag=makeFights(JSON.parse(JSON.stringify(bag.cache)));
    const value=bag.next(rules,sign*a,-sign*d);
    assert(value>=0&&value<n);assert(!q.has(value));
    if(n>1)assert.notEqual(value,last);
    last=value;q.add(value);count++
   }
   assert.equal(q.size,n)
  }
 }
}
let b=makeFights(),c={all:10,'4x2':3};assert.equal(b.count(c,-4,2),3);assert.equal(b.count(c,2,-4),10);
assert.equal(b.count(c,4,-5),10);
console.log(count,'draws passed for all count limits and 30 matchups including reloads');
