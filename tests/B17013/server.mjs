// Run from repo root, then open the loopback URL and press Run.
import {createServer} from "vite";
const server=await createServer({configFile:false,server:{host:"127.0.0.1",port:5183,strictPort:true},
  plugins:[{name:"boundary",configureServer(s){
    s.middlewares.use((req,res,next)=>{
      if(req.url!=="/") return next();
      res.setHeader("Content-Type","text/html");
      res.end('<body><script type="module">import("/tests/B17013/route.js").catch(e=>document.body.textContent=e.stack)</script>');
    });
  }}]});
await server.listen();
server.printUrls();
