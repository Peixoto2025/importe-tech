export function addWorkdays(from: Date, workdays: number){
  const d = new Date(from); let left = workdays;
  while(left>0){ d.setDate(d.getDate()+1); const w=d.getDay(); if(w!==0 && w!==6) left--; }
  return d; // deadline (considerando apenas sáb/dom como não úteis)
}

export function workdaysLeft(fromISO: string, slaDays: number){
  const start = new Date(fromISO); const deadline = addWorkdays(start, slaDays);
  const today = new Date(); today.setHours(0,0,0,0);
  const corridos = Math.ceil((deadline.getTime()-today.getTime())/86400000);
  // úteis restantes: reconta de hoje até deadline, pulando fim de semana
  let wd=0, i=0; const base = new Date(); base.setHours(0,0,0,0);
  while(true){
    const t=new Date(base); t.setDate(base.getDate()+i);
    if(t>deadline) break;
    const w=t.getDay(); if(w!==0 && w!==6) wd++;
    i++;
  }
  const elapsedWd = (()=>{ let c=0; let d=new Date(start); d.setHours(0,0,0,0); while(d<=today){ const w=d.getDay(); if(w!==0 && w!==6) c++; d.setDate(d.getDate()+1);} return Math.max(0,c-1); })();
  const leftWd = Math.max(0, slaDays - elapsedWd);
  return { deadline, daysLeftCalendar: Math.max(0,corridos), daysLeftWork: leftWd, elapsedWork: elapsedWd, totalWork: slaDays };
}