import React, {useMemo, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {toKruti, toUnicode, convertWithReport, detectEncoding} from '@kovapdf/krutidev-unicode';
import {ArrowDownUp, ArrowRight, Check, Clipboard, FileText, Languages, RotateCcw, ShieldCheck, Sparkles, Type, Upload, X} from 'lucide-react';
import './style.css';

const MODES = [
 {id:'toKruti',label:'Unicode → Kruti Dev',sub:'Convert Hindi Unicode text for legacy documents'},
 {id:'toUnicode',label:'Kruti Dev → Unicode',sub:'Make legacy Hindi text readable everywhere'},
 {id:'roman',label:'Roman Hindi → Devanagari',sub:'Convert phonetic Hindi typing into Hindi script'}
];
function App(){
 const [mode,setMode]=useState('toKruti');
 const [input,setInput]=useState('यह एक उदाहरण है। हिंदी टेक्स्ट को Kruti Dev में बदलें।\\nकृपया सभी (विवरण), 2026 और विराम चिह्न सुरक्षित रखें।');
 const [output,setOutput]=useState('');
 const [report,setReport]=useState(null);
 const [copied,setCopied]=useState(false);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const stats=useMemo(()=>({chars:input.length,words:input.trim()?input.trim().split(/\\s+/).length:0}),[input]);
 function convert(){
   setError(''); setCopied(false); setBusy(true);
   try {
     let result='';
     if(mode==='toKruti'){
       const r=convertWithReport(input,'unicode-to-kruti');
       result=r.text; setReport(r);
     } else if(mode==='toUnicode'){
       const r=convertWithReport(input,'kruti-to-unicode');
       result=r.text; setReport(r);
     } else {
       result=romanToHindi(input);
       setReport({unknown:[],keptEnglish:[],stats:{chars:input.length}});
     }
     setOutput(result);
   } catch(e){setError('Conversion failed. Check the input text and try again.');}
   finally{setBusy(false);}
 }
 function romanToHindi(text){
   // Practical phonetic transliteration for common Roman Hindi; not a translation engine.
   const words = {
    namaste:'नमस्ते',namaskar:'नमस्कार',mera:'मेरा',meri:'मेरी',mere:'मेरे',naam:'नाम',hai:'है',hain:'हैं',ka:'का',ki:'की',ke:'के',ko:'को',mein:'में',mai:'मैं',hum:'हम',aap:'आप',tum:'तुम',yeh:'यह',yah:'यह',woh:'वह',kya:'क्या',kyun:'क्यों',kaise:'कैसे',kab:'कब',kahan:'कहाँ',bharat:'भारत',hindi:'हिंदी',desh:'देश',accha:'अच्छा',achha:'अच्छा',bahut:'बहुत',dhanyavaad:'धन्यवाद',shukriya:'शुक्रिया',kripya:'कृपया',aur:'और',nahi:'नहीं',nahin:'नहीं',chahiye:'चाहिए',karna:'करना',karo:'करो',karein:'करें',likho:'लिखो',paani:'पानी',pyaar:'प्यार',dost:'दोस्त',school:'स्कूल',kitab:'किताब',samay:'समय',aaj:'आज',kal:'कल',sab:'सब',log:'लोग',kaam:'काम',ghar:'घर',mera:'मेरा',sarkar:'सरकार'
   };
   return text.split(/(\\s+)/).map(token=>{
     if(!token.trim()) return token;
     const m=token.match(/^([^\\p{L}]*)([a-zA-Z]+)([^\\p{L}]*)$/u);
     if(m){const key=m[2].toLowerCase();return m[1]+(words[key]||transliterate(m[2]))+m[3];}
     return token;
   }).join('');
 }
 function transliterate(word){
   const map={a:'अ',aa:'आ',i:'इ',ee:'ई',u:'उ',oo:'ऊ',e:'ए',ai:'ऐ',o:'ओ',au:'औ',k:'क',kh:'ख',g:'ग',gh:'घ',ch:'च',chh:'छ',j:'ज',jh:'झ',t:'त',th:'थ',d:'द',dh:'ध',n:'न',p:'प',ph:'फ',f:'फ़',b:'ब',bh:'भ',m:'म',y:'य',r:'र',l:'ल',v:'व',w:'व',sh:'श',s:'स',h:'ह'};
   let out='',i=0; const keys=Object.keys(map).sort((a,b)=>b.length-a.length);
   while(i<word.length){let hit=keys.find(k=>word.slice(i).toLowerCase().startsWith(k));if(hit){out+=map[hit];i+=hit.length;}else{out+=word[i];i++;}}
   return out;
 }
 async function copy(){try{await navigator.clipboard.writeText(output);setCopied(true);setTimeout(()=>setCopied(false),1600);}catch{setError('Clipboard access was blocked. Select and copy the output manually.');}}
 function clear(){setInput('');setOutput('');setReport(null);setError('');}
 function swap(){if(mode==='toKruti'){setMode('toUnicode');setInput(output);setOutput('');}else if(mode==='toUnicode'){setMode('toKruti');setInput(output);setOutput('');}}
 function upload(e){const f=e.target.files?.[0];if(!f)return;const reader=new FileReader();reader.onload=()=>setInput(String(reader.result||''));reader.readAsText(f);e.target.value='';}
 const current=MODES.find(m=>m.id===mode);
 return <main className="shell">
  <nav className="nav"><a className="brand" href="#"><span className="brandmark">हि</span><span>hindi<span className="brandlight">font</span></span></a><div className="navright"><span className="privacy"><ShieldCheck size={14}/> Runs in your browser</span><a className="github" href="https://github.com/KovaPDF/krutidev-unicode" target="_blank" rel="noreferrer">Engine & license ↗</a></div></nav>
  <section className="hero"><div className="eyebrow"><Sparkles size={14}/> HINDI TEXT WORKFLOW</div><h1>Words that <em>translate.</em><br/>Fonts that just work.</h1><p>Convert Hindi text between Unicode and Kruti Dev 010. Clean up legacy text, preserve your punctuation, and copy straight into your document.</p></section>
  <section className="workspace">
   <div className="modebar">{MODES.map(m=><button key={m.id} className={'mode '+(mode===m.id?'active':'')} onClick={()=>{setMode(m.id);setOutput('');setReport(null);setError('')}}><span>{m.label}</span><small>{m.sub}</small></button>)}</div>
   <div className="panels">
    <section className="panel"><div className="panelhead"><div><span className="kicker">01 / SOURCE</span><h2>Input text</h2></div><div className="paneltools"><label className="tool" title="Upload a text file"><Upload size={15}/><input type="file" accept=".txt,text/plain" onChange={upload}/></label><button className="tool" onClick={clear} title="Clear"><RotateCcw size={15}/></button></div></div><textarea value={input} onChange={e=>setInput(e.target.value)} placeholder="Paste your Hindi text here…" spellCheck="false"/><div className="panelfoot"><span>{stats.chars.toLocaleString()} characters · {stats.words} words</span><button className="textbtn" onClick={()=>setInput('यह एक उदाहरण है। 2026 में (हिंदी) और punctuation सुरक्षित रखें।')}>Load sample</button></div></section>
    <div className="centerarrow"><ArrowRight size={19}/></div>
    <section className="panel outputpanel"><div className="panelhead"><div><span className="kicker">02 / RESULT</span><h2>Converted text</h2></div><span className="format">{mode==='toKruti'?'KRUTI DEV 010':mode==='toUnicode'?'UNICODE HINDI':'DEVANAGARI'}</span></div><div className={'result '+(output?'filled':'')}><pre>{output||'Your converted text will appear here…'}</pre></div><div className="panelfoot"><span>{output.length.toLocaleString()} characters</span><button className="textbtn" onClick={copy} disabled={!output}>{copied?<><Check size={14}/> Copied</>:<><Clipboard size={14}/> Copy output</>}</button></div></section>
   </div>
   {error&&<div className="error"><X size={15}/>{error}</div>}
   <div className="actions"><div className="hint"><Type size={16}/><span>{current.sub}</span></div><div className="actionright">{(mode==='toKruti'||mode==='toUnicode')&&<button className="swap" onClick={swap} disabled={!output}><ArrowDownUp size={15}/> Reverse</button>}<button className="convert" onClick={convert} disabled={!input.trim()||busy}>{busy?'Converting…':<>Convert text <ArrowRight size={16}/></>}</button></div></div>
   {report&&output&&<div className="report"><Check size={15}/><span>Conversion complete.</span>{report.unknown?.length>0&&<span className="warn">{report.unknown.length} character(s) may need review.</span>}</div>}
  </section>
  <section className="below"><div><span className="kicker">HOW IT WORKS</span><h3>Not a font switch. A real conversion.</h3><p>Kruti Dev uses legacy keyboard-character encoding. This tool converts the actual text, so you can paste it into Google Docs and choose the matching font.</p></div><div className="steps"><div><b>01</b><span>Paste or upload your text</span></div><div><b>02</b><span>Choose the conversion direction</span></div><div><b>03</b><span>Copy and paste into your document</span></div></div></section>
  <footer><span>© 2026 HindiFont · Built for everyday Hindi workflows</span><span>Unicode ↔ Kruti Dev 010</span></footer>
 </main>
}
createRoot(document.getElementById('root')).render(<App/>);