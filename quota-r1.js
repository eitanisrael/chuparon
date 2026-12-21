// Cloud Monitoring metrics are not Firestore reads and are not the quota ledger.
export const CAP_READS = 50000;
export const CAP_BYTES = 10_000_000_000;
const DAY = 86400000;
const localDay = new Intl.DateTimeFormat('en-CA', {timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'});
export function ptDay(ms) {
  const fields=Object.fromEntries(localDay.formatToParts(ms).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
  return `${fields.year}-${fields.month}-${fields.day}`;
}
function midnight(key) {
  // PT is UTC-07 or UTC-08. Only one of these instants is local midnight.
  const hour = new Intl.DateTimeFormat('en-GB',{timeZone:'America/Los_Angeles',hourCycle:'h23',hour:'2-digit'});
  for (const h of ['07','08']) { const ms=Date.parse(`${key}T${h}:00:00Z`); if(ptDay(ms)===key && hour.format(ms)==='00')return ms; }
  throw new Error('monitor-calendar');
}
export function quotaPeriod(now = Date.now()) {
  const today=ptDay(now), d=Date.parse(`${today}T00:00:00Z`);
  const keys=Array.from({length:7},(_,i)=>new Date(d-(6-i)*DAY).toISOString().slice(0,10));
  return {keys,today,week:midnight(keys[0]),month:midnight(today.slice(0,7)+'-01'),end:now};
}
export function collectQuotaDays(keys, points, end) {
  const values=new Map(keys.map(key=>[key,null]));
  for(const p of points) {
    const t=Date.parse(p.interval?.endTime), n=Number(p.value?.int64Value ?? p.value?.doubleValue);
    if(!Number.isFinite(t)|| t>end || !Number.isSafeInteger(n)||n<0) continue;
    // Delta intervals ending at exactly midnight count toward the previous day.
    const k=ptDay(t-1); if(values.has(k)) values.set(k,(values.get(k)||0)+n);
  }
  return [...values].map(([key,reads])=>({key,reads}));
}
async function metric({project,filter,start,end,token}) {
  const q=new URLSearchParams({filter,'interval.startTime':new Date(start).toISOString(),'interval.endTime':new Date(end).toISOString(),
    'aggregation.alignmentPeriod':'3600s','aggregation.perSeriesAligner':'ALIGN_SUM','view':'FULL','pageSize':'10000'});
  const points=[];
  for(let page=0;page<3;page++) {
    const url=`https://monitoring.googleapis.com/v3/projects/${encodeURIComponent(project)}/timeSeries?${q}`;
    const res=await fetch(url,{headers:{Authorization:`Bearer ${token}`},cache:'no-store',signal:AbortSignal.timeout(12000),redirect:'error'});
    if(!res.ok) throw new Error(`monitor-${res.status}`);
    const data=await res.json();
    if(data.executionErrors?.length || data.unreachable?.length) throw new Error('monitor-incomplete');
    for(const item of data.timeSeries || []) for(const p of item.points || []) points.push(p);
    if(!data.nextPageToken) return points;
    q.set('pageToken',data.nextPageToken);
  }
  throw new Error('monitor-incomplete');
}
export async function readQuotaMetrics({project,namespace,token,now=Date.now()}) {
  if(!/^[a-z][a-z0-9-]{4,29}$/.test(project)||!/^[a-z0-9-]+$/.test(namespace)||!token) throw new Error('monitor-config');
  const p=quotaPeriod(now);
  const [fs,rt]=await Promise.allSettled([
    metric({project,token,filter:'metric.type = "firestore.googleapis.com/document/read_count" AND resource.type = "firestore_instance"',start:p.week,end:now}),
    metric({project,token,filter:`metric.type = "firebasedatabase.googleapis.com/network/sent_bytes_count" AND resource.type = "firebase_namespace" AND resource.labels.table_name = "${namespace}"`, start:p.month,end:now}),
  ]);
  const rows=fs.status==='fulfilled'?collectQuotaDays(p.keys,fs.value,now):null;
  const bytes=rt.status==='fulfilled'?rt.value.filter(x=>{const t=Date.parse(x.interval?.endTime);return t>p.month&&t<=now;}).map(x=>Number(x.value?.int64Value ?? x.value?.doubleValue)).filter(x=>Number.isSafeInteger(x)&&x>=0):[];
  return {rows, bytes:bytes.length?bytes.reduce((a,b)=>a+b,0):null, checkedAt:now};
}
export function quotaDemo(now=Date.now()) {
  const p=quotaPeriod(now), reads=[13280,21290,53400,41321,66307,34544,24963];
  return {rows:p.keys.map((key,i)=>({key,reads:reads[i]})),bytes:109280000,checkedAt:now};
}
