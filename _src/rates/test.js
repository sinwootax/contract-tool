const P=require('./calc.js'),D=P.D;let bad=0;const eq=(n,a,b)=>{const ok=JSON.stringify(a)===JSON.stringify(b);if(!ok)bad++;console.log(ok?'ok ':'BAD',n,ok?'':JSON.stringify(a)+' / '+JSON.stringify(b))};
const F=(o)=>P.filing(Object.assign({tax:'vat',kind:'late',bad:0,amt:3e6,rev:0,zero:0,red:'auto'},o));
const g=(f)=>F({due:D(2027,1,25),file:f,pay:f}).total;
eq('1/26 공개예시',g(D(2027,1,26)),150660);eq('2/1',g(D(2027,2,1)),154620);eq('2/2',g(D(2027,2,2)),305280);
const iso=t=>new Date(t).toISOString().slice(0,10);
eq('1개월 4/30→6/2(5/31 토)',iso(P.end(D(2025,4,30),1)),'2025-06-02');eq('3개월 7/31/26→11/2',iso(P.end(D(2026,7,31),3)),'2026-11-02');eq('3/31→4/30',iso(P.end(D(2026,3,31),1)),'2026-04-30');eq('1/25→2/25',iso(P.end(D(2027,1,25),1)),'2027-02-25');eq('예정→확정 75%',F({kind:'fix',due:D(2026,4,27),file:D(2026,7,27),pay:D(2026,7,27),red:'pre'}).red,75);
eq('2026상 납부일포함',F({kind:'pay',due:D(2026,4,27),pay:D(2026,5,7)}).late.days,10);eq('2026하 제외',F({kind:'pay',due:D(2026,7,27),pay:D(2026,8,6)}).late.days,9);eq('경계 모호',F({kind:'pay',due:D(2026,4,27),pay:D(2026,7,7)}).late.amb,true);
eq('2026말 신고 1주일은 50',F({due:D(2026,12,21),file:D(2026,12,28),pay:D(2026,12,28)}).red,50);eq('2026기한 2027신고 1주일 75',F({due:D(2026,12,28),file:D(2027,1,4),pay:D(2027,1,4)}).red,75);eq('지방 50',F({tax:'local',due:D(2027,1,25),file:D(2027,1,27),pay:D(2027,1,27)}).red,50);
let r=F({tax:'corp',due:D(2026,3,31),file:D(2026,4,10),pay:D(2026,4,10),amt:1e6,rev:1e9});eq('수입 0.07%',[r.rows[0].a,r.rows[0].p],[700000,350000]);
r=F({kind:'fix',due:D(2026,7,27),file:D(2026,8,20),pay:D(2026,8,20),amt:1e7});eq('수정 90%',[r.rows[0].p,r.rows[1].a],[100000,Math.floor(1e7*23*22/1e5)]);
eq('6개월 지나 0',F({due:D(2026,1,26),file:D(2026,8,3),pay:D(2026,8,3)}).red,0);
r=F({kind:'pay',due:D(2018,7,25),pay:D(2023,1,10),amt:1e7});eq('이율 구간',r.late.segs,[[201,30],[1099,25],[330,22]]);
eq('원천세',P.wh({amt:1e6,local:true,due:D(2027,1,10),pay:D(2027,1,21)}).rows.map(x=>x.a),[32200,3220]);eq('원천 한도',P.wh({amt:1e6,local:false,due:D(2024,1,10),pay:D(2026,1,21)}).total,100000);
eq('고지 월',P.bill({kind:'nat',amt:1e7,due:D(2026,8,31),pay:D(2026,11,10)}).rows.map(x=>x.a),[300000,134000]);eq('고지 한달전',P.bill({kind:'nat',amt:1e7,due:D(2026,8,31),pay:D(2026,9,30)}).total,300000);eq('고지 소액',P.bill({kind:'nat',amt:14e5,due:D(2026,8,31),pay:D(2027,1,4)}).total,42000);
eq('미발급',P.duty(0,2026,1e8).a,2e6);eq('가공 25/26',[P.duty(7,2025,1e8).a,P.duty(7,2026,1e8).a],[3e6,4e6]);
// 계산기 비율이 표에 있는 비율인지
const T=require('./data.js');for(const y of[2023,2025,2026,2027]){const t=T.build(y).filter(s=>s.g==='가산세').map(s=>JSON.stringify(s)).join('');P.DUTY.forEach(d=>{const v=P.pc(P.at(d[2],y));if(!t.includes(v)){bad++;console.log('BAD 표에 없음',y,d[1],v)}})}
console.log('실패',bad);
