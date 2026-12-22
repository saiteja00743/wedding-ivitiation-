import fs from 'node:fs';
fs.cpSync('public','dist/client',{recursive:true});
fs.mkdirSync('dist/server',{recursive:true});
fs.copyFileSync('worker.mjs','dist/server/index.js');
fs.cpSync('.openai','dist/.openai',{recursive:true});