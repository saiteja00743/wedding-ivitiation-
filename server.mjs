import http from "node:http";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
const db = new DatabaseSync(process.env.TEST_DB || "wedding.sqlite");
db.exec(
  "CREATE TABLE IF NOT EXISTS replies(data TEXT); CREATE TABLE IF NOT EXISTS lamps(message TEXT)",
);
const send = (r, obj) => r.end(JSON.stringify(obj));
http
  .createServer(async (q, r) => {
    try {
      const path =
        new URL(q.url, "http://localhost").pathname.slice(1) || "index.html";
      if (path === "lamps" || path === "reply") {
        r.setHeader("Content-Type", "application/json");
        if (q.method === "POST") {
          if (q.headers["content-type"] !== "application/json") throw Error();
          let body = "";
          for await (const chunk of q) {
            body += chunk;
            if (body.length > 4096) throw Error();
          }
          const d = JSON.parse(body);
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
            db.prepare("INSERT INTO replies VALUES (?)").run(
              JSON.stringify({ name, attending, seats, events, meal }),
            );
            return send(r, { saved: true });
          }
          if (typeof d.message !== "string" || d.message.length > 140)
            throw Error();
          db.prepare("INSERT INTO lamps VALUES (?)").run(d.message.trim());
        }
        if (path !== "lamps") throw Error();
        return send(r, {
          count: db.prepare("SELECT count(*) AS n FROM lamps").get().n,
          recent: db
            .prepare(
              "SELECT message FROM lamps WHERE message!='' ORDER BY rowid DESC LIMIT 5",
            )
            .all(),
        });
      }
      const types = {
        html: "text/html",
        css: "text/css",
        js: "text/javascript",
        webp: "image/webp", jpg: "image/jpeg", png: "image/png", m4a: "audio/mp4",
        woff2: "font/woff2",
      };
      if (
        !/^(index\.html|wedding\.m4a|vendor\/lenis\/dist\/lenis\.min\.js|vendor\/gsap\/dist\/gsap\.min\.js|style\.css|app\.js|world\.js|screenshots\/[a-z-]+\.(?:png|jpg|webp)|vendor\/three\/build\/three(\.core)?\.module\.js|vendor\/three\/build\/three\.core\.js|vendor\/@fontsource\/[a-z-]+\/files\/[a-z0-9-]+\.woff2)$/.test(
          path,
        ) ||
        !fs.existsSync(path)
      ) {
        r.writeHead(404);
        return r.end();
      }
      r.setHeader("Content-Type", types[path.split(".").pop()]);
      fs.createReadStream(path).pipe(r);
    } catch {
      r.writeHead(400);
      r.end();
    }
  })
  .listen(Number(process.env.PORT || 4177), "127.0.0.1");
