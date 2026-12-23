import assert from "node:assert/strict";
import { readFile,writeFile } from "node:fs/promises";
import { resolve,join } from "node:path";
const root=resolve(process.argv[2]);
const changes=new Map();
async function edit(file,pairs) {
  const path=join(root,file);
  let source=(await readFile(path,"utf8")).replace(/\r\n/g,"\n");
  for(const [before,after] of pairs) {
    assert.equal(source.split(before).length,2,`overlay anchor changed: ${file}`);
    source=source.replace(before,after);
  }
  changes.set(path,source);
}
// The mirror Dockerfile copies .next/standalone. Global main deliberately
// uses Vercel's normal output; enable standalone only on the archived Moscow
// build copy, without altering global SEO or the production source tree.
await edit("next.config.mjs",[
  ["const nextConfig = {","const nextConfig = {\n  output: \"standalone\","],
]);
await edit("src/context/LocaleContext.tsx",[
  ["  dict: Dictionary;","  dict: Dictionary;\n  russianMirror?: boolean;"],
  ["  dict,\n  children,","  dict,\n  russianMirror,\n  children,"],
  ["value={{ locale, dict }}","value={{ locale, dict, russianMirror }}"],
]);
await edit("src/app/[locale]/layout.tsx",[
  ["<LocaleProvider locale={locale} dict={dict}>",'<LocaleProvider locale={locale} dict={dict} russianMirror={locale === "ru" && process.env.ESHSIRE_RU_MIRROR === "1"}>'],
  ['process.env.RU_ANALYTICS_APPROVED === "1" && process.env.VERCEL_ENV === "production"','process.env.RU_ANALYTICS_APPROVED === "1" && (process.env.VERCEL_ENV === "production" || (process.env.VERCEL_ENV === "ru-locked" && process.env.ESHSIRE_RU_MIRROR === "1"))'],
]);
await edit("src/components/forms/QuoteRequestForm.tsx",[
  ["const { locale, dict } = useLocale();","const { locale, dict, russianMirror } = useLocale();"],
  ["  async function handleSubmit(",`  if (russianMirror) return (
    <section id={id} data-ru-intake-closed className="glass-card scroll-mt-28 p-6" aria-label="Приём заявок">
      <h3 className="text-xl font-bold text-white">Приём заявок временно недоступен</h3>
      <p className="mt-3 text-industrial-light">Онлайн-форма закрыта. Общие вопросы о продукции можно направить на <a className="text-accent underline" href={"mailto:" + siteConfig.email}>{siteConfig.email}</a>.</p>
    </section>
  );

  async function handleSubmit(`],
]);
await edit("src/app/api/inquiries/route.ts",[
  ['process.env.VERCEL_ENV === "preview"','process.env.VERCEL_ENV === "preview" || process.env.ESHSIRE_RU_MIRROR === "1" || process.env.VERCEL_ENV === "ru-locked"'],
]);
for(const [path,source] of changes)await writeFile(path,source);
console.log("Applied five narrowly anchored locked Russian mirror overlays");
