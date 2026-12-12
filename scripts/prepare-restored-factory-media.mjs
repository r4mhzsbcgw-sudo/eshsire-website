// Crop photographic portions from existing assets; no generated or retouched scenes.
import sharp from "sharp";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const file = name => fileURLToPath(new URL(`../public/${name}`,import.meta.url));
const montage = "images/content-library/factory-process/factory-process-05-factory-8170cff5.webp";
const assets = [
  ["images/home/quality/01.jpg","images/home/factory/quality-process.webp",90,70,775,585],
  [montage,"images/home/factory/warehouse-floor.webp",17,381,330,306],
  [montage,"images/home/factory/container-loading.webp",378,25,315,320],
  ["images/home/factory/03-warehouse.jpg","images/home/factory/carton-staging.webp",522,127,301,140],
  ["images/products/wall-panels/cards/pvc-ceiling-panels.png","images/products/wall-panels/cards/pvc-ceiling-finishes.webp",1008,824,984,486],
];
for(const [source,target,left,top,width,height] of assets) {
  await sharp(file(source)).extract({left,top,width,height}).webp({quality:91}).toFile(file(target));
}
// Keep the original file for the source library. The public player uses two visually
// reviewed sections only; legacy company/location captions and narration are excluded.
if(!process.argv.includes("--images-only")) execFileSync("ffmpeg",["-hide_banner","-loglevel","error","-y","-i",file("videos/company-intro.mp4"),
  "-filter_complex","[0:v]trim=start=4:end=9.7,setpts=PTS-STARTPTS[a];[0:v]trim=start=12.15:end=13.8,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0,scale=960:-2,format=yuv420p",
  "-an","-c:v","libx264","-crf","24","-movflags","+faststart",file("videos/factory-production-excerpt.mp4")]);
