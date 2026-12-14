import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

// Ignore identifiers like beijingToday but match standalone city names, inflections and punctuation.
export const disallowedClaims = {
  geography: /\b(?:beijing|pekin|peking|pechino|pequim|shandong|shan[ -]tung|linyi|daxing|panggezhuang|yishu)\b|p[ée]k[ií]n\b|p茅kin|山东|山東|临沂|臨沂|北京|壹曙|пекин|шаньдун|линьи|베이징|북경|산둥|린이|בייג|שאנדונג|بكين|شاندونغ|ليني|ปักกิ่ง|ซานตง|หลินอี้|bắc kinh|sơn đông|lâm nghi|şandong/iu,
  placeholders: /\bnordeco\b|775\D{0,3}11\D{0,3}28|2750\s*[×xх]\s*1830|3269\s*(?:in stock|шт\.|库存)/iu,
  contacts: /(?:https?:\/\/)?(?:wa\.me|api\.whatsapp\.com)\/(?!8615313057097(?=$|[\s"'`<]))(?:send|\+?\d+)/iu,
  exportCount: /30\s*(?:\+|多个?|多個?|余|餘)?\s*(?:countries|países|paesi|pays|länder|cтраны|стран|국가|개국|カ国|ヶ国|个国家|個國家|国家|國家|دول|دولة|מדינות|ülke|quốc gia|negara|ประเทศ)/iu,
  responseWindow: /24[ \u00a0]*(?:hours?\b|heures?\b|horas?\b|stunden\b|ore\b|saat\b|jam\b|giờ|時間|시간|小时|小時|часа|שעות|ساعة|ชั่วโมง)/iu,
  inflatedExperience: /\b30\s*\+|(?:over|more than|oltre|über|plus de|más de|mais de|более|أكثر من)\s+30\s*(?:years?|anni|Jahre|ans|años|anos|лет|عامًا|سنة)|30\s*年\s*以上|(?:超过|超過|逾)\s*30\s*年|30\s*년\s*이상/iu,
  malformedItalian: /\bdallin\s+Cina\b/iu,
  unsupportedCatalogueFacts: /\bInStock\b|(?:One container|一柜)\s*[≈约]\s*3[, .]?600|\bB1\s*\((?:other ratings|其他等级)|(?:Samples:\s*3 days|样品：\s*3 天)\s*[·•]/iu,
};

const root = fileURLToPath(new URL("../",import.meta.url));
const fileType = /\.(?:ts|tsx|js|mjs|json|html|md|txt|svg|xml)$/i;
async function* files(dir) {
  for(const item of await readdir(path.join(root,dir),{withFileTypes:true})){
    const rel=dir+"/"+item.name;
    if(item.isDirectory()) yield* files(rel);
    else if(fileType.test(rel)) yield rel;
  }
}

async function main() {
  const failures=[];
  let scanned=0;
  for(const dir of ["src","content","public","scripts/seo","services/ru-leads"]){
    for await(const file of files(dir)){
      scanned++;
      const content=await readFile(path.join(root,file),"utf8");
      for(const [number,line] of content.split(/\r?\n/u).entries()){
        // This is an internal timezone comment, not a factory or public claim.
        if(file==="src/content/blog/russian-daily-schedule.mjs" && /^\s*\/\/ Moscow 09:00/.test(line))continue;
        if(["content/blog/blogQueue.en.json","scripts/seo/import-dual-track-blog-pack.mjs"].includes(file)
          && line.trim().replace(/^"note": /,"")==='"Approved dual-track articles publish only after their Beijing publish date during a scheduled rebuild."')continue;
        for(const [key,pattern] of Object.entries(disallowedClaims)){
          if(pattern.test(line))failures.push({file,line:number+1,check:key});
        }
      }
    }
  }
  console.log(JSON.stringify({scanned,failures}));
  if(failures.length)process.exitCode=1;
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)await main();
