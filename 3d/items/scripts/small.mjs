import sharp from 'sharp';import fs from 'fs';
const R=process.argv[2];
for(const s of fs.readdirSync(R)){fs.mkdirSync(`${R}/${s}/s`,{recursive:true});let a=0,b=0;
 for(const f of fs.readdirSync(`${R}/${s}`).filter(f=>f.endsWith('.webp'))){const o=`${R}/${s}/s/${f}`;await sharp(`${R}/${s}/${f}`).resize(640).webp({quality:76,alphaQuality:80,effort:6}).toFile(o);a+=fs.statSync(`${R}/${s}/${f}`).size;b+=fs.statSync(o).size}
 console.log(s,(a/1e6).toFixed(2),'->',(b/1e6).toFixed(2))}
