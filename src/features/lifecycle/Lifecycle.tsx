import { TourObject } from '../../components/tour/TourObject';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { cases, flows, messages, decision } from './model';
import type { Platform, Checks } from './model';
import { EmailPreview } from './EmailPreview';
import './lifecycle.css';

const platforms:Platform[]=['hubspot','klaviyo'];
export function LifecycleCards({ query = '', trail = false }: { query?: string; trail?: boolean }) {
  const items=platforms.filter(p=>('email marketing automation lifecycle '+Object.values(cases[p]).join(' ')).toLowerCase().includes(query.trim().toLowerCase()));
  if (!items.length) return null;
  return <section className="lc-index" aria-label="Email and lifecycle marketing case studies">
    <h2>Email &amp; lifecycle marketing</h2><div>{items.map(p=><article className="tour-exhibit" key={p}>
      {!trail && <TourObject object={p === "hubspot" ? "lifecycle" : "press"} />}<div className="tour-plaque">
      <small>{[cases[p].platform, cases[p].company].filter(Boolean).join(' · ')}</small><h3><Link to={cases[p].route}>{cases[p].title}</Link></h3><p>{cases[p].intro}</p><Link className="lc-go" to={cases[p].route}>{cases[p].action} →</Link></div>
    </article>)}</div></section>;
}

function Measurement({p}:{p:Platform}) {
 const c=cases[p];
 const [variant,setVariant]=useState<number>(c.treatment);
 const n=2000, a=c.control/n,b=variant/n;
 const diff=b-a, half=1.96*Math.sqrt(a*(1-a)/n+b*(1-b)/n);
 const pts=(v:number)=>(v*100).toFixed(2);
 return <section className="lc-block"><h2>How I would test it</h2><p>{c.study}</p><p>{c.guard}</p>
 <div className="lc-lab"><h3>Experiment notebook</h3><p>Synthetic counts · 2,000 eligible contacts per arm · {c.horizon}. Adjust the treatment outcome to see how uncertainty changes the decision.</p>
 <label>Treatment {c.outcome} <strong>{variant}</strong><input type="range" min={30} max={200} value={variant} onChange={e=>setVariant(Number(e.target.value))}/></label>
 <dl className="lc-results"><div><dt>Control rate</dt><dd>{pts(a)}%</dd></div><div><dt>Treatment rate</dt><dd>{pts(b)}%</dd></div><div><dt>Absolute difference</dt><dd>{pts(diff)} pp</dd></div></dl>
 <output aria-live="polite">Approximate 95% interval: {pts(diff-half)} to {pts(diff+half)} percentage points. {diff-half>0?'The primary outcome favors treatment. Review guardrails before rollout.':diff+half<0?'The primary outcome favors control. Review the loss against the predeclared decision rule.':'The interval includes zero. These counts leave the direction uncertain.'}</output>
 <details><summary>Calculation and limits</summary><p>Difference of two independent assignment-level proportions, with an unpooled normal interval. Each contact contributes at most one outcome. This fixed-horizon illustration assumes complete observation, random assignment and no cross-arm contamination. It omits guardrail data and cannot establish an overall winner.</p></details></div></section>;
}

function Sources({p}:{p:Platform}) {
 return <section className="lc-block"><h2>Research behind the decisions</h2>{p==='hubspot'?<>
 <p>In randomized email field experiments, Sahni, Wheeler and Chintagunta found that adding a recipient’s name could change downstream response. This motivates testing personalization on qualified actions and checking the missing-name fallback. Their effect sizes belong to those experiments. <a href="https://www.gsb.stanford.edu/faculty-research/publications/personalization-email-marketing-role-non-informative-advertising">Stanford GSB · Marketing Science, 2018 ↗</a></p>
 <p>HubSpot documents scanner filtering and workflow unenrollment. The reconstruction treats a booking as a separate event from a click and checks eligibility again before dispatch. <a href="https://knowledge.hubspot.com/marketing-email/understand-bot-filtering-in-marketing-email-analytics">Bot filtering ↗</a> · <a href="https://knowledge.hubspot.com/workflows/manually-unenroll-objects-from-workflows">Workflow exits ↗</a></p></>:<>
 <p>A 2026 retail field experiment found that less frequent email reduced opt-outs but also reduced short-term purchasing. The working paper informs the frequency test and its longer observation period. Transfer to an editorial audience needs its own experiment. <a href="https://www.columbia.edu/~wm2428/papers/customer_engagement.pdf">Columbia-hosted working paper · Balancing Customer Engagement and Annoyance ↗</a></p>
 <p>Klaviyo documents that a privacy open can occur without a reader opening the email. The simulator requires explicit preferences and distinguishes guide activation from automated clicks. <a href="https://help.klaviyo.com/hc/en-us/articles/4416803987739">Privacy-open reporting ↗</a> · <a href="https://help.klaviyo.com/hc/en-us/articles/27497646637979">Bot-click reporting ↗</a> · <a href="https://help.klaviyo.com/hc/en-us/articles/115002779111">Flow sending settings ↗</a></p></>}
 <p>Production handoff also requires a real preference endpoint and sending-domain checks. For applicable Gmail bulk marketing traffic, verify SPF, DKIM, DMARC alignment and one-click unsubscribe headers in a delivered test message. The downloadable HTML demonstrates the message body only. <a href="https://support.google.com/mail/answer/81126">Gmail sender guidance ↗</a></p></section>;
}

export function LifecyclePage({platform:p}:{platform:Platform}) {
 const c=cases[p],flow=flows[p],start=p==='hubspot'?'enquiry':'signup';
 const [history,setHistory]=useState([start]);
 const [checks,setChecks]=useState<Checks>({consent:true,bounced:false,tracking:true,recent:false});
 const [name,setName]=useState(true);
 const [template,setTemplate]=useState(0);
 const [params]=useSearchParams();
 const current=history[history.length-1],step=flow[current],result=decision(p,current,checks);
 const sample=params.get('sample');
 function move(key:string) {
   setHistory([...history,key]);const next=flow[key];if(next.message!==undefined)setTemplate(next.message);
 }
 function reset(){setHistory([start]);setChecks({consent:true,bounced:false,tracking:true,recent:false});setName(true);setTemplate(0);}
 const checksList: [keyof Checks,string][]=[['consent','Permission current at send time'],['bounced','Address has hard bounced'],['tracking','Campaign UTM present']];
 if(p==='klaviyo') checksList.push(['recent','Received another email in the last 16 hours']);
 const other=p==='hubspot'?'klaviyo':'hubspot';
 return <article className={'lc-page lc-'+p}><header className="lc-head"><Link to="/work">← Selected work</Link><p>{[c.platform, c.company].filter(Boolean).join(' / ')}</p><h1>{c.title}</h1><p className="lc-intro">{c.intro}</p><a className="lc-start" href="#journey">Try the journey ↓</a></header>
 <div className="lc-wrap">
 {sample && <aside className="lc-lab"><h2>{messages[p][Number(sample)-1]?.destination || 'Email preferences'}</h2><p>{messages[p][Number(sample)-1]?.detail || 'This sample preference link opens the demonstration. In the simulator, clear permission at send time to see suppression.'}</p><Link to={c.route}>Return to the case study</Link></aside>}
 <section className="lc-block"><h2>The brief</h2><p>{c.question}</p><h3>My role</h3><p>{c.role}</p><dl className="lc-results">{c.metrics.map(([val,label])=><div key={label}><dt>{label}</dt><dd>{val}</dd></div>)}</dl><p className="lc-note">{c.context}</p></section>
 <section className="lc-block" id="journey"><h2>Run the journey</h2><p>Portfolio reconstruction with fictional events, copy and timing. All actions run locally in this browser. Choose an event, then change a send-time check.</p>
 <div className="lc-grid"><div className="lc-console"><small>Contact history · Maya</small><ol>{history.map(k=><li key={k}>{flow[k].label}</li>)}</ol>
 <div className="lc-out" aria-live="polite"><strong>{result.status}</strong><p>{result.note}</p></div>
 <h3>Next event</h3><div className="lc-actions">{(result.status==='Ready to send'||result.status==='Workflow action') && step.next.map(k=><button key={k} onClick={()=>move(k)}>{flow[k].label} →</button>)}</div>
 {result.status!=='Ready to send' && result.status!=='Workflow action' && <p>Change the inputs below to compare the same decision under another scenario.</p>}
 {!step.next.length && <p>This branch is complete.</p>}<button className="lc-reset" onClick={reset}>Restart journey</button></div>
 <fieldset className="lc-qa"><legend>Pre-send QA</legend><label><input type="checkbox" checked={name} onChange={e=>setName(e.target.checked)}/>First name available</label>{checksList.map(([k,label])=><label key={k}><input type="checkbox" checked={checks[k]} onChange={e=>setChecks({...checks,[k]:e.target.checked})}/>{label}</label>)}<p>Eligibility is evaluated for email steps. The preview shows the draft even when dispatch is blocked.</p></fieldset></div></section>
 <section className="lc-block"><h2>Inside the inbox</h2><p>Inspect each message and download the responsive HTML with the selected QA inputs. Links open portfolio sample destinations.</p><div className="lc-actions">{messages[p].map((m,i)=><button key={m.subject} aria-pressed={template===i} onClick={()=>setTemplate(i)}>{m.subject}</button>)}</div><EmailPreview platform={p} index={template} tracked={checks.tracking} name={name} local={history.includes('local')}/></section>
 <Measurement p={p}/><Sources p={p}/><Link className="lc-go" to={cases[other].route}>Explore the {cases[other].platform} case study →</Link></div></article>;
}
