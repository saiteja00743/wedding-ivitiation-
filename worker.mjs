export default {async fetch(request,env){
 const url=new URL(request.url),path=url.pathname.slice(1);
 if(path!=="lamps"&&path!=="reply"){
   if(path==="")url.pathname="/index.html";
   return env.ASSETS.fetch(new Request(url,request));
 }
 const db=env.DB;
 try{
 if(request.method==="POST"){
 if(request.headers.get("content-type")!=="application/json"||Number(request.headers.get("content-length"))>4096)throw Error();
 const d=await request.json();
          if (path === "reply") {
            let { name, attending, seats, events, meal } = d;
            if (
              typeof name !== "string" ||
              !name.trim() ||
              name.length > 80 ||
              typeof attending !== "boolean"
            )
              throw Error();
            if (!attending) {
              seats = 0;
              events = [];
              meal = null;
            } else if (
              !Number.isInteger(seats) ||
              seats < 1 ||
              seats > 8 ||
              !Array.isArray(events) ||
              !events.length ||
              events.some((i) => ![0, 1, 2, 3, 4].includes(i)) ||
              !["Vegetarian", "Jain", "Vegan", "No onion or garlic"].includes(
                meal,
              )
            )
              throw Error();
            await db.prepare("INSERT INTO replies VALUES (?)").bind(
              JSON.stringify({ name, attending, seats, events, meal }),
            ).run();
            return Response.json({ saved: true });
          }
          if (typeof d.message !== "string" || d.message.length > 140)
            throw Error();
          await db.prepare("INSERT INTO lamps VALUES (?)").bind(d.message.trim()).run();
        }
        if (path !== "lamps") throw Error();

 const {n:count}=await db.prepare("SELECT count(*) AS n FROM lamps").first();
 const {results:recent}=await db.prepare("SELECT message FROM lamps WHERE message!='' ORDER BY rowid DESC LIMIT 5").all();
 return Response.json({count,recent},{headers:{"Cache-Control":"no-store"}});
 }catch{return new Response(null,{status:400})}
}}