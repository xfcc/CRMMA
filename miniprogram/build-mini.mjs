import {mkdir,readFile,writeFile,copyFile,readdir,rm} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {join,extname} from 'node:path'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const out = 'miniprogram'
await mkdir('src/shared',{recursive:true})
for (const folder of ['contracts','presentation']) {
  for (const file of await readdir('../shared/'+folder)) {
    if (!file.endsWith('.ts')) continue
    const source=await readFile(join('../shared',folder,file),'utf8')
    await writeFile(join('src/shared',file),source.replaceAll('from "../contracts/', 'from "./'))
  }
}
await copyFile('../demo/query.ts','src/demo.ts')
await rm(out,{force:true,recursive:true})
execFileSync(process.execPath,['../node_modules/typescript/bin/tsc','-p','tsconfig.json'],{stdio:'inherit'})
async function copy(dir='') {
  for (const file of await readdir(join('src',dir),{withFileTypes:true})) {
    const name=join(dir,file.name)
    if (file.isDirectory()) await copy(name)
    else if (['.wxml','.wxss','.json','.jpg','.png'].includes(extname(name))) {
      await mkdir(join(out,dir),{recursive:true})
      await copyFile(join('src',name),join(out,name))
    }
  }
}
await copy()
