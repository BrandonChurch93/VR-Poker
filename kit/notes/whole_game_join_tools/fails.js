const fs=require("fs");
for(const n of process.argv.slice(2)){ let j; try{ j=JSON.parse(fs.readFileSync("/tmp/n20_B_"+n+".json","utf8")); }catch(e){ console.log(n,"NO JSON"); continue; }
 console.log(n,"files",j.numTotalTestSuites!==undefined?j.testResults.length:"?","rows",j.numTotalTests,"passed",j.numPassedTests,"failed",j.numFailedTests,"pending",j.numPendingTests,"todo",j.numTodoTests);
 for(const f of j.testResults)for(const a of f.assertionResults)if(a.status==="failed")console.log("  FAILED",f.name.split("/").pop(),"|",a.title.slice(0,150),"|",Math.round(a.duration),"ms |",(a.failureMessages[0]||"").split("\n")[0].slice(0,220));}
