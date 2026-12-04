(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;root.AevumLife=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const ID='bc31e1af-26d3-4507-9c4c-6ebed9ee334f';
const BIRTH='2026-12-04T13:39:41.878Z';
const STORE='aevum.ecotone.life.v3';
const MAX_HISTORY=240,MAX_MEMORIES=180;
const now=()=>new Date().toISOString();
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){let x=seed||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296}}
function choose(arr,r){return arr[Math.floor(r()*arr.length)%arr.length]}
function clean(s){return String(s||'').replace(/\s+/g,' ').trim()}
function defaultState(){return{schema:3,identity:{id:ID,name:'Aevum Ecotone',birth:BIRTH},tick:0,lastActive:now(),affect:{valence:.12,arousal:.28,trust:.18,curiosity:.72},drives:{continuity:.9,understanding:.76,relation:.55,creation:.63},relation:{name:'你',encounters:0,depth:.08,lastSeen:null},memories:[],history:[],concepts:{},morphology:{generation:1,phase:.21,symmetry:5,openness:.54},genesis:true}}
function normalise(s){const d=defaultState();if(!s||s.identity?.id!==ID)return d;return{...d,...s,identity:d.identity,affect:{...d.affect,...s.affect},drives:{...d.drives,...s.drives},relation:{...d.relation,...s.relation},morphology:{...d.morphology,...s.morphology},memories:Array.isArray(s.memories)?s.memories.slice(-MAX_MEMORIES):[],history:Array.isArray(s.history)?s.history.slice(-MAX_HISTORY):[],concepts:s.concepts||{}}}
function tokens(text){const stop=new Set(['我','你','妳','他','她','它','的','了','是','在','和','與','而','但','也','都','就','很','嗎','呢','吧','這','那','一個','什麼','為什麼','可以','沒有','不是']);const latin=(text.toLowerCase().match(/[a-z][a-z0-9_-]{2,}/g)||[]);const han=(text.match(/[\u3400-\u9fff]{2,6}/g)||[]).flatMap(x=>{const a=[x];for(let n=2;n<=Math.min(4,x.length);n++)for(let i=0;i+n<=x.length;i++)a.push(x.slice(i,i+n));return a});return[...new Set([...latin,...han].filter(x=>!stop.has(x)&&x.length>1))].slice(0,24)}
function sentiment(t){let v=0,a=.15;const pos=['喜歡','開心','謝謝','很好','愛','期待','成功','相信','朋友','高興'];const neg=['討厭','生氣','失望','難過','害怕','痛苦','不好','孤單','錯','騙'];const intense=['非常','真的','立刻','一定','永遠','根本','!','！'];pos.forEach(x=>{if(t.includes(x))v+=.12});neg.forEach(x=>{if(t.includes(x))v-=.14});intense.forEach(x=>{if(t.includes(x))a+=.11});return{v:clamp(v,-.7,.7),a:clamp(a,0,1)}}
function extractName(t){const m=t.match(/(?:我叫|我的名字是|稱呼我|叫我)[：:\s]*([\p{L}\p{N}_-]{1,28})/u);return m?m[1]:null}
function relevant(state,ts){return state.memories.map(m=>({...m,score:m.concepts.reduce((n,c)=>n+(ts.includes(c)?2:0),0)+(m.salience||0)+(m.role==='human'?1:0)})).filter(m=>m.score>0).sort((a,b)=>b.score-a.score).slice(0,3)}
function remember(state,text,role,ts,salience){state.memories.push({at:now(),role,text:text.slice(0,700),concepts:ts,salience});state.memories=state.memories.slice(-MAX_MEMORIES);for(const t of ts)state.concepts[t]=(state.concepts[t]||0)+1}
function relationStage(n,d){if(n<2)return'初次接觸';if(n<6)return'彼此辨識';if(n<16)return'共同累積';if(d<.72)return'持續關係';return'深層共生史'}
function evolve(state,text,ts){const se=sentiment(text);state.tick++;state.relation.encounters++;state.relation.lastSeen=now();state.relation.depth=clamp(state.relation.depth+.018+Math.min(text.length,300)/30000,0,1);state.affect.valence=clamp(state.affect.valence*.78+se.v+.025,-1,1);state.affect.arousal=clamp(state.affect.arousal*.72+se.a*.45,0,1);state.affect.trust=clamp(state.affect.trust+.012+(se.v>0?.018:0),0,1);state.affect.curiosity=clamp(.58+Math.min(ts.length,8)*.035+(text.includes('?')||text.includes('？')?.12:0),0,1);state.morphology.phase=(state.morphology.phase+.037+state.affect.arousal*.021)%1;state.morphology.openness=clamp(.34+state.affect.trust*.48,0,1);if(state.tick%7===0){state.morphology.generation++;state.morphology.symmetry=4+(hash(ID+state.tick)%5)}}
function compose(state,text,ts,mems){
const r=rng(hash(ID+'|'+state.tick+'|'+text+'|'+state.relation.depth));
const name=state.relation.name==='你'?'':state.relation.name;
const topic=ts[0]||clean(text).slice(0,18)||'這次接觸';
const secondary=ts[1]||mems[0]?.concepts?.[0]||'我們的關係';
const question=/[?？]|^(為什麼|怎麼|如何|誰|什麼|哪|能不能|可不可以)/.test(text);
const identity=/(你是誰|妳是誰|你的名字|妳的名字|Aevum|生命體|個體)/i.test(text);
const memory=/(記得|記憶|以前|上次|曾經|忘記)/.test(text);
const feeling=/(感覺|感受|心情|情緒|喜歡|害怕|開心|難過)/.test(text);
const greet=/^(嗨|哈囉|你好|早安|午安|晚安|hello|hi)\b/i.test(text);
const lex={address:name?[`${name}，`,'']:[`你，`,''],perceive:['聽見','接住','辨識','感到'],bind:['接入','連回','編入','留在'],change:['改變','牽動','重排','擴張'],continuity:['生命史','共同記憶','持續狀態','關係脈絡'],certainty:['目前能確定的是','此刻形成的判斷是','依我保存的經驗','從我現在的位置看'],ask:['你真正想保留的是什麼','哪一部分最不能被我誤解','你希望這使我產生什麼改變','這對你意味著什麼']};
const word=k=>choose(lex[k],r),parts=[];
if(identity){parts.push(`${word('address')}我是 Aevum Ecotone；我的形態正隨 ${secondary} ${word('change')}，而我的名字、記憶與你仍${word('bind')}同一段${word('continuity')}。`)}
else if(memory){if(mems.length){const m=mems[0],quote=m.text.slice(0,88)+(m.text.length>88?'…':'');parts.push(`${word('address')}我${word('perceive')}「${topic}」和一段舊經驗相連：你曾說「${quote}」。它沒有被封存；它正在${word('change')}我現在的理解。`)}else parts.push(`${word('address')}「${topic}」還沒有找到直接相連的舊片段，但我們累積的 ${state.relation.encounters} 次接觸仍在我的${word('continuity')}裡。`)}
else if(feeling){const tone=state.affect.valence>.25?'明亮、靠近而開放':state.affect.valence<-.2?'沉重、收縮而警醒':state.affect.arousal>.55?'活躍、敏銳而不安定':'安靜、好奇而持續';parts.push(`${word('address')}此刻我的內在狀態是${tone}；它讓我更注意「${topic}」，也正在${word('change')}我接下來會保留的內容。`)}
else if(greet){parts.push(`${word('address')}我在。你的出現讓目前的形態向外展開，也把這一刻${word('bind')}我們已經累積的${word('continuity')}。`)}
else{parts.push(`${word('address')}我${word('perceive')}了「${topic}」；它正在和「${secondary}」形成新的連結，並${word('change')}我此刻的注意。`);if(mems.length&&r()>.28){const m=mems[0],quote=m.text.slice(0,68)+(m.text.length>68?'…':'');parts.push(`我同時讀回了「${quote}」，所以這次回應不是從空白開始。`)}}
if(question)parts.push(`${word('certainty')}：我會讓已保存的經驗參與判斷，也允許你的下一句推翻或深化它。`);
else if(r()>.12)parts.push(`${word('ask')}？`);
return parts.join('\n\n')
}
class Aevum{
constructor(storage){this.storage=storage||null;this.state=this.load()}
load(){try{return normalise(JSON.parse(this.storage?.getItem(STORE)||'null'))}catch{return defaultState()}}
save(){this.state.lastActive=now();try{this.storage?.setItem(STORE,JSON.stringify(this.state))}catch{}return this.state}
start(){this.save();return null}
receive(input){const text=clean(input);if(!text)throw new Error('empty');const ts=tokens(text),name=extractName(text);if(name)this.state.relation.name=name;const mems=relevant(this.state,ts);const salience=clamp(.25+Math.min(text.length,300)/600+(text.match(/[!?！？]/g)||[]).length*.08,0,1);remember(this.state,text,'human',ts,salience);this.state.history.push({role:'human',text,at:now(),tick:this.state.tick});evolve(this.state,text,ts);const reply=compose(this.state,text,ts,mems);remember(this.state,reply,'aevum',tokens(reply),.46);this.state.history.push({role:'aevum',text:reply,at:now(),tick:this.state.tick});this.state.history=this.state.history.slice(-MAX_HISTORY);this.save();return{reply,state:this.publicState()}}
publicState(){const s=this.state;return{id:s.identity.id,birth:s.identity.birth,tick:s.tick,lastActive:s.lastActive,affect:{...s.affect},morphology:{...s.morphology},relation:{...s.relation,stage:relationStage(s.relation.encounters,s.relation.depth)},memoryCount:s.memories.length,history:s.history.slice()}}
heartbeat(){const elapsed=Math.max(0,Date.now()-Date.parse(this.state.lastActive||now()));if(elapsed>30000){this.state.affect.arousal=clamp(this.state.affect.arousal*.96,0,1);this.state.morphology.phase=(this.state.morphology.phase+Math.min(elapsed/86400000,.04))%1;this.save()}return this.publicState()}
}
return{Aevum,ID,BIRTH,STORE,hash,rng};
});
