# Laxman & Harika wedding invitation · v18

## Preview on a computer

Extract the ZIP. Open a terminal in the Laxman-Harika folder and run the following with Python 3 installed.

```
python -m http.server 8000 --bind 127.0.0.1 --directory public
```

On Windows you can use py instead of python. Visit http://localhost:8000 and choose Start Journey. Opening index.html directly can prevent JavaScript modules from loading.

## Hosting

The public folder includes the full frontend, images, audio, fonts and libraries. The wake lock requires a compatible browser on HTTPS or localhost. The browser can decline it.

The static preview cannot store replies or blessings. Those features use worker.mjs with a Cloudflare D1 database bound as DB and the schema in drizzle/0000_wedding.sql. Run node build.mjs from the project root to generate dist/client and dist/server. The hosting manifest identifies the original site. Use your own project ID for a separate deployment.

No guest records or access credentials are included.
