// One shuffled bag per chess matchup. A king can never be the defender.
function makeFights(cache={},random=Math.random){
 const pair=(from,to)=>Math.abs(from)+'x'+Math.abs(to);
 function count(rules,from,to){return Math.max(1,Math.min(10,Math.trunc(rules[pair(from,to)]||rules.all||10)))}
 function next(rules,from,to){
   const key=pair(from,to),n=count(rules,from,to);
   let q=cache[key];
   if(!q||q.n!==n||!Array.isArray(q.left)||!q.left.length){
     let left=Array.from({length:n},(_,i)=>i);
     for(let i=n-1;i>0;i--){const j=Math.floor(random()*(i+1));[left[i],left[j]]=[left[j],left[i]]}
     if(n>1&&q?.last===left[n-1]){let j=Math.floor(random()*(n-1));[left[j],left[n-1]]=[left[n-1],left[j]]}
     q=cache[key]={n,left};
   }
   return q.last=q.left.pop()
 }
 return {pair,count,next,cache}
}
if(typeof module!=='undefined')module.exports=makeFights;
