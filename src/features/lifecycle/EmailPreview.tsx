import { useState } from 'react';
import { cases, messages } from './model';
import type { Platform } from './model';

export function EmailPreview({platform, index, name, tracked, local}: {platform:Platform; index:number; name:boolean; tracked:boolean; local:boolean}) {
  const [mobile,setMobile]=useState(false);
  const m=messages[platform][index];
  const c=cases[platform];
  const edition=local && platform==='klaviyo' && index===1;
  const title=edition?'Your Shillong weekend guide.':m.title;
  const body=edition?'For the Shillong edition, start with a morning walk around Ward’s Lake. Keep an indoor stop in reserve if the rain arrives. The guide includes a short route and a checklist you can save for Saturday.':m.body;
  const subject=edition?'Your Shillong weekend guide is ready':m.subject;
  const base=window.location.origin+c.route;
  const url=new URL(base);
  url.searchParams.set('sample',String(index+1));
  url.searchParams.set('utm_source',platform);
  url.searchParams.set('utm_medium','email');
  if(tracked) url.searchParams.set('utm_campaign',platform+'-journey');
  const safeUrl=url.href.replaceAll('&','&amp;');
  const color=platform==='hubspot'?'#194442':'#583626';
  const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+subject+'</title></head><body style="margin:0;background:#f4f1eb;color:#242923;font:16px/1.65 Arial,sans-serif"><div style="display:none;max-height:0;overflow:hidden">'+m.preheader+'</div><table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center"><table role="presentation" width="100%" style="max-width:600px;background:#fff"><tr><td style="padding:20px 28px;background:'+color+';color:white;font:22px Georgia,serif">'+c.brand+'</td></tr><tr><td style="padding:24px"><h1 style="font:normal 30px/1.12 Georgia,serif;margin:0 0 20px">'+title+'</h1><p>'+ (name?'Hi Maya,':'Hello,')+'</p><p>'+body+'</p><a href="'+safeUrl+'" style="display:inline-block;background:'+color+';color:white;padding:10px 18px;border-radius:4px;text-decoration:none">'+m.cta+'</a><p style="font-size:12px;margin-top:24px">Fictional portfolio email · <a style="color:'+color+'" href="'+base+'?sample=preferences">Unsubscribe / preferences</a></p></td></tr></table></td></tr></table></body></html>';
  function download() {
    const url=URL.createObjectURL(new Blob([html],{type:'text/html'}));
    const a=document.createElement('a');a.href=url;a.download=platform+'-'+(index+1)+'.html';a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <div className="lc-mail">
    <div className="lc-toolbar"><span>Inbox preview</span><div><button aria-pressed={!mobile} onClick={()=>setMobile(false)}>Desktop</button><button aria-pressed={mobile} onClick={()=>setMobile(true)}>Mobile</button></div></div>
    <strong>{subject}</strong><p>{m.preheader}</p>
    <iframe title={subject+' email design'} sandbox="" srcDoc={html} style={{maxWidth:mobile?350:600,pointerEvents:'none'}} tabIndex={-1}/>
    <div className="lc-toolbar"><a href={url.href}>Inspect CTA destination ↗</a><button onClick={download}>Download HTML ↓</button></div>
  </div>;
}
