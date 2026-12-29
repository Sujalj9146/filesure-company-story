export type Filing = Record<string, unknown> & { id: string; form: string; filed: string };
export type Issue = { kind: 'warning'|'adjustment'|'missing'; title: string; detail: string; ids: string[] };
export type Accounts = { year: string; id: string; date: string; revenue: number; profit: number; suspicious: boolean; revised: boolean };
export type Model = { company: string; note: string; rawCount: number; filings: Filing[]; years: {year:string; account: Accounts|null}[]; issues: Issue[]; superseded: Set<string>; flagged: Set<string> };
const obj=(v:unknown):v is Record<string,unknown> => v!==null && typeof v==='object' && !Array.isArray(v);
const str=(v:unknown):v is string => typeof v==='string' && v.trim().length>0;
const finite=(v:unknown):v is number=>typeof v==='number' && Number.isFinite(v);
const units:Record<string,number>={rupees:1,lakhs:100_000,crores:10_000_000};
export function dateISO(s:unknown):string|null {
  if(!str(s)) return null;
  const a=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  const b=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
  const v=a?s:b?b[3]+'-'+b[2]+'-'+b[1]:null;
  if(!v) return null;
  const d=new Date(v+'T00:00:00Z'); return Number.isFinite(+d)&&d.toISOString().slice(0,10)===v?v:null;
}
export function fiscalStart(s:unknown):number|null {
  if(!str(s))return null;
  const m=/^(\d{4})-(\d{2})$/.exec(s); if(!m)return null;
  const y=+m[1];return y>=1900&&y<=2100&&((y+1)%100===+m[2])?y:null;
}
const fy=(y:number)=>y+'-'+String((y+1)%100).padStart(2,'0');
const same=(a:Filing,b:Filing)=>JSON.stringify(Object.entries(a).sort(([k],[l])=>k.localeCompare(l)))===JSON.stringify(Object.entries(b).sort(([k],[l])=>k.localeCompare(l)));
export function analyze(input:unknown):Model {
  if(!obj(input)||!str(input.company)||!Array.isArray(input.filings))throw new Error('Expected a JSON object with a company name and filings array.');
  const issues:Issue[]=[];const add=(kind:Issue['kind'],title:string,detail:string,ids:string[]=[])=>issues.push({kind,title,detail,ids});
  const rawCount=input.filings.length;const all:Filing[]=[];let prev='';
  let outOfOrder=false;
  for(const [i,r] of input.filings.entries()){
    if(!obj(r)||!str(r.id)||!str(r.form)||!str(r.filed)){add('warning','Invalid filing','Record '+(i+1)+' lacks a filing ID, form or date. It was not included.');continue;}
    const date=dateISO(r.filed);
    if(!date){add('warning','Invalid filing date','Filing '+r.id+' has an invalid date and was excluded from chronological history.',[r.id]);continue;}
    if(r.filed!==date)add('adjustment','Inconsistent date format',r.id+' uses '+r.filed+'; normalized to '+date+'.',[r.id]);
    if(prev && date<prev)outOfOrder=true;prev=date;
    all.push({...r,id:r.id,form:r.form,filed:date});
  }
  if(outOfOrder)add('adjustment','Records out of order','Sorted timeline by normalized filing date, while keeping the original download unchanged.');
  const byId=new Map<string,Filing[]>();
  for(const f of all){const group=byId.get(f.id)??[];group.push(f);byId.set(f.id,group);}
  const filings:Filing[]=[];
  for(const [id,group] of byId){
    if(group.length===1){filings.push(group[0]);continue;}
    if(group.every(g=>same(g,group[0]))){filings.push(group[0]);add('adjustment','Duplicate filing ID',id+' occurs '+group.length+' times; retained one matching record after date normalization.',[id]);}
    else add('warning','Conflicting duplicate ID',id+' has inconsistent records; excluded from derived results rather than choosing arbitrarily.',[id]);
  }
  filings.sort((a,b)=>a.filed.localeCompare(b.filed)||a.id.localeCompare(b.id));
  const superseded=new Set<string>(),flagged=new Set<string>(),groups=new Map<number,Accounts[]>();
  const knownYears=new Set<number>();const foundUnits=new Set<string>();
  for(const f of filings){
    const start=fiscalStart(f.financial_year);
    if(start!==null)knownYears.add(start);
    if(f.form!=='Accounts')continue;
    const unit=str(f.unit)?units[f.unit.toLowerCase()]:undefined;
    if(start===null||!unit||!finite(f.revenue)||!finite(f.profit)||f.revenue<0||!Number.isSafeInteger(Math.round(f.revenue*unit))||!Number.isSafeInteger(Math.round(f.profit*unit))){
      flagged.add(f.id);add('warning','Unusable financial record',f.id+' has an invalid year, currency unit or amount; excluded from calculations.',[f.id]);continue;
    }
    foundUnits.add(String(f.unit).toLowerCase());
    const a:Accounts={year:fy(start),id:f.id,date:f.filed,revenue:Math.round(f.revenue*unit),profit:Math.round(f.profit*unit),suspicious:false,revised:str(f.note)&&/\brevised\b/i.test(f.note)};
    const group=groups.get(start)??[];group.push(a);groups.set(start,group);
  }
  if(foundUnits.size>1)add('adjustment','Mixed currency units','Converted rupees, lakhs and crores to INR before comparing. Original units are preserved in the source.');
  const selected=new Map<number,Accounts>();
  for(const [start,g] of groups){
    g.sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
    if(g.length===1){selected.set(start,g[0]);continue;}
    const last=g[g.length-1];
    if(last.revised&&last.date>g[g.length-2].date){selected.set(start,last);g.slice(0,-1).forEach(a=>superseded.add(a.id));add('adjustment','Revised accounts',fy(start)+': '+last.id+' explicitly revises prior accounts; used the revised figures without double-counting.',g.map(a=>a.id));}
    else{g.forEach(a=>flagged.add(a.id));add('warning','Ambiguous accounts',fy(start)+' has multiple financial statements with no clear latest revision; no value was chosen.',g.map(a=>a.id));}
  }
  const starts=[...knownYears].sort((a,b)=>a-b);
  const years:Model['years']=[];
  if(starts.length)for(let a=starts[0];a<=starts[starts.length-1];a++){
    const account=selected.get(a)??null;
    years.push({year:fy(a),account});
    if(!account)add('missing','Financial year unavailable',fy(a)+' has no usable accounts. Displayed as missing, not zero.');
  }
  for(let i=1;i<years.length-1;i++){
    const p=years[i-1].account,c=years[i].account,n=years[i+1].account;
    if(!p||!c||!n||p.revenue<=0||n.revenue<=0)continue;
    if(c.revenue<0.1*Math.min(p.revenue,n.revenue)||c.revenue>10*Math.max(p.revenue,n.revenue)){
      c.suspicious=true;flagged.add(c.id);add('warning','Possible financial unit error',c.year+' revenue is more than tenfold out of line with both adjacent years. Kept the reported figure, marked unverified; excluded from growth comparisons.',[c.id]);
    }
  }
  for(const f of filings.filter(x=>x.form==='Loan repaid')){
    const matches=filings.filter(x=>x.form==='Loan registered'&&x.lender===f.lender&&x.amount_inr===f.amount_inr);
    if(matches.length&&!matches.some(x=>x.filed<=f.filed)){
      flagged.add(f.id);matches.forEach(x=>flagged.add(x.id));add('warning','Loan dates conflict','Repayment '+f.filed+' precedes the matching registration '+matches[0].filed+'. Loan status is uncertain; both events are displayed.',[f.id,...matches.map(x=>x.id)]);
    }
  }
  return {company:input.company.trim(),note:str(input.note)?input.note:'',rawCount,filings,years,issues,superseded,flagged};
}
const fmt=(n:number,d=2)=>new Intl.NumberFormat('en-IN',{maximumFractionDigits:d}).format(n);
export function money(n:number):string {const a=Math.abs(n);return (n<0?'−':'')+'₹'+(a>=1e7?fmt(a/1e7,3)+' cr':a>=1e5?fmt(a/1e5)+' lakh':fmt(a,0));}
export const percent=(n:number)=>fmt(n,1)+'%';
export function eventText(f:Filing):string {
  const amount=(a:unknown)=>finite(a)?money(a):'Amount not supplied';
  const name=(a:unknown)=>str(a)?a:'Name not supplied';
  switch(f.form){
    case 'Incorporation':return 'Incorporated with '+amount(f.capital_inr)+' capital'+(Array.isArray(f.directors)?'; directors: '+f.directors.filter(str).join(', '):'')+'.';
    case 'Accounts':return 'Financial statement for FY '+name(f.financial_year)+(str(f.note)?' ('+f.note+')':'')+'.';
    case 'Annual return':return 'Annual return for FY '+name(f.financial_year)+(finite(f.shareholders)?' · '+f.shareholders+' shareholders':'')+'.';
    case 'Share allotment':return (finite(f.shares)?fmt(f.shares,0)+' shares allotted':'Share allotment')+'; raised '+amount(f.raised_inr)+'.';
    case 'Loan registered':case 'Loan repaid':return name(f.lender)+' · '+amount(f.amount_inr)+'.';
    case 'Director left':return name(f.name)+' resigned.';
    case 'Director joined':return name(f.name)+' joined the board.';
    default:return 'Filing received.';
  }
}
