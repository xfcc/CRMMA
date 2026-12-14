const assert=require('node:assert/strict')
const cache=new Map()
global.wx={
  getStorageSync:key=>cache.get(key),setStorageSync:(key,value)=>cache.set(key,value),
  removeStorageSync:key=>cache.delete(key),getStorageInfoSync:()=>({keys:[...cache.keys()]})
}
const client=require('./miniprogram/lib/client.js')
async function check(){
  assert.ok((await client.checkVersion()).ok)
  const request={kind:'companies',search:'DEMO-AUS-001'}
  const result=await client.query(request)
  assert.equal(result.data.total,1)
  assert.equal(client.readCurrentQuery(request).data.total,1)
  const key=result.data.rows[0].company_key
  assert.equal((await client.query({kind:'companyRegistrations',key})).data.length,2)
  assert.equal((await client.query({kind:'companyEvents',key})).data.total,7)
  const pages=[]
  global.Page=options=>pages.push(options)
  for(const path of require('./miniprogram/app.json').pages)require('./miniprogram/'+path+'.js')
  assert.equal(pages.length,11)
  assert.match(pages[0].onShareAppMessage().title,/Demo/)
  console.log('11 Mini Program pages registered, local queries, cache and share title passed')
}
check().catch(error=>{console.error(error);process.exitCode=1})
