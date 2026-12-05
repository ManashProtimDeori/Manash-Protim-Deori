export type Platform = 'hubspot' | 'klaviyo';
export const cases = {
  hubspot: {
    title: 'From property enquiry to sales handoff',
    company: 'UA Housing', platform: 'HubSpot', route: '/work/email-lifecycle',
    intro: 'When does a brochure request deserve a sales call? Follow one prospective buyer from the first enquiry to a confirmed visit.',
    question: 'A buyer requested a floor plan. Sales needs a reliable appointment signal, while the buyer needs room to compare properties.',
    role: 'Designed HubSpot nurture journeys, connected CRM stages to sales follow-up, and tested subjects, layouts and send times.',
    metrics: [['150+', 'marketing-qualified leads'], ['+30%', 'email click-through rate'], ['+15%', 'lead-to-sale conversion rate'], ['−24%', 'cost per lead']],
    context: 'Reported role outcomes across the original program. Cost per lead reflects coordinated email, sales and remarketing activity. Baselines, attribution windows and raw records are unavailable.',
    action: 'Follow a buyer journey', brand: 'Courtyard Homes',
    study: 'Randomize eligible buyers once at the contact level. Compare the standard invitation with one that explains what happens at a visit. Keep the subject, timing and sender fixed. Count one confirmed visit per assigned buyer over 14 days, including buyers who never click.',
    guard: 'Monitor unsubscribes and complaints per delivered invitation. Pause on a deliverability incident. Set sample size and decision thresholds before launch.',
    outcome: 'confirmed visits', horizon: '14 days', control: 80, treatment: 96,
  },
  klaviyo: {
    title: 'A welcome series worth staying for',
    company: 'NWN India Services', platform: 'Klaviyo', route: '/work/klaviyo-lifecycle',
    intro: 'One subscriber wants the weekly edition. Another is ready for a local guide. See how preference, timing and signal quality change the next message.',
    question: 'A regional publishing team needs to personalize one campaign calendar without sending every edition to every subscriber.',
    role: 'Built segmented Klaviyo workflows, led seven people across copy, design and analytics, and owned pre-send QA and list hygiene.',
    metrics: [['+40%', 'reported engagement'], ['130+', 'localized campaign assets'], ['7', 'team members'], ['<1%', 'reported bounce rate']],
    context: 'Engagement is the CV’s program-level measure; its underlying denominator is unavailable. The 130+ figure counts campaign assets across formats. The subscriber and publication shown here are fictional.',
    action: 'Explore a subscriber journey', brand: 'Fieldnotes Weekly',
    study: 'Randomize consenting subscribers within edition and recent activity groups. Compare standard and reduced frequency while holding editorial content constant. Count unique guide activations per assigned subscriber over 28 days. Follow opt-outs for a further 28 days to detect delayed costs.',
    guard: 'Review unsubscribes per assigned subscriber alongside activations. Also monitor complaints per delivered email. Predefine a tolerable loss of activation and an opt-out ceiling before assigning anyone.',
    outcome: 'guide activations', horizon: '28 days', control: 120, treatment: 112,
  },
} as const;

export type Message = { subject: string; preheader: string; title: string; body: string; cta: string; destination: string; detail: string };
export const messages: Record<Platform, Message[]> = {
  hubspot: [
    {subject:'Your Courtyard floor plan',preheader:'Compare room dimensions and bring your questions.',title:'Take a closer look at the layout.',body:'You asked for the two-bedroom plan. Start with the living-room dimensions, then trace the route from the entrance to the bedrooms. Reply with the one detail you want us to measure before you visit.',cta:'Read the floor-plan notes',destination:'Floor-plan notes',detail:'Illustrative two-bedroom layout: entry foyer, living and dining area, two bedrooms and a utility balcony. Ask the advisor for the dated plan and verified measurements before making a decision.'},
    {subject:'What would you like to see on your visit?',preheader:'Plan a 30-minute walk-through with an advisor.',title:'Make the visit about your questions.',body:'Would you like to compare the morning light, the storage or the approach from the main road? Choose a visit time and bring your shortlist. We will confirm the appointment separately.',cta:'Review visit options',destination:'Visit options',detail:'Illustrative appointment: Saturday at 11:00, property local time. In the journey, select Confirm appointment to see the sales handoff.'},
    {subject:'Still comparing homes?',preheader:'Choose whether to keep receiving property updates.',title:'Set the pace of your search.',body:'If your plans have changed, you can pause the property updates. If you are still comparing layouts, tell us which detail would make the next email useful.',cta:'Review email preferences',destination:'Buyer preferences',detail:'Example options: continue floor-plan updates, pause property emails, or unsubscribe. This portfolio uses a fictional contact.'}
  ],
  klaviyo: [
    {subject:'Choose your Fieldnotes edition',preheader:'Tell us which city or national edition you want.',title:'A weekly read with a local point of view.',body:'Welcome to Fieldnotes. Choose your edition and we will use it for the next guide. Until then, you will receive the national selection. You can change the edition whenever you like.',cta:'Explore the editions',destination:'Edition selector',detail:'The fictional publication offers a national edition and a Shillong edition. Select Save Shillong preference in the simulator to record an explicit choice.'},
    {subject:'Your new Fieldnotes guide is ready',preheader:'A short planning guide from the editorial desk.',title:'A guide to keep for the weekend.',body:'We pulled together a morning walk, a rainy-day alternative and one stop for lunch. Open the guide when you have a moment, or keep this edition for later.',cta:'Read the weekend guide',destination:'Weekend guide',detail:'Sample editorial outline: choose a starting point, check the forecast, and pair one outdoor stop with an indoor alternative. A confirmed guide activation is the experiment outcome.'},
    {subject:'Would a quieter inbox suit you?',preheader:'Choose a weekly digest or pause your edition.',title:'Your reading rhythm can change.',body:'If several editions have gone unread, a weekly digest may suit you better. Choose the cadence you want. You can also stop these emails at any time.',cta:'Choose my frequency',destination:'Frequency preferences',detail:'The example preference centre offers a weekly digest or an exit from editorial marketing. The simulator models a withdrawal immediately before a scheduled send.'}
  ]
};

type Step = {label: string; reason: string; next: string[]; message?: number};
export const flows: Record<Platform, Record<string, Step>> = {
  hubspot: {
    enquiry:{label:'Request brochure',reason:'A buyer requested the floor plan and separately opted into property follow-up. The requested brochure is ready.',message:0,next:['click','quiet','scanner']},
    click:{label:'Click visit options',reason:'A human visit-link click indicates interest. Queue an invitation and wait for an appointment confirmation before assigning sales.',message:1,next:['book','quiet']},
    scanner:{label:'Security scanner clicks',reason:'Suspected automated click excluded. Keep the buyer at enquiry stage and create no sales task.',next:['click','quiet']},
    book:{label:'Confirm appointment',reason:'Booking B-104 is confirmed. Exit promotional nurture. Assign one task to the property advisor: confirm Saturday at 11:00 local time, Courtyard two-bedroom walkthrough. Deduplication key: booking B-104.',next:['repeat']},
    repeat:{label:'Replay booking event',reason:'B-104 already has an advisor task. The replay creates zero additional tasks.',next:[]},
    quiet:{label:'No response for 30 days',reason:'One final preference check is eligible after 30 days without a reply or booking. Further silence exits this nurture.',message:2,next:['sunset']},
    sunset:{label:'Another 14 days pass',reason:'No preference response. End this nurture and suppress further promotional follow-up in the example.',next:[]}
  },
  klaviyo: {
    signup:{label:'Confirm subscription',reason:'Subscription confirmed. Welcome the subscriber and ask for their preferred edition. National is the fallback.',message:0,next:['local','generic','privacy','bot','quiet']},
    privacy:{label:'Apple privacy open',reason:'A privacy open alone cannot establish readership. Keep the edition unset and wait for an explicit preference.',next:['local','generic','quiet']},
    bot:{label:'Automated link scan',reason:'A scanner hit is excluded from human interest signals. Keep the profile out of the engaged-reader segment.',next:['local','generic','quiet']},
    local:{label:'Save Shillong preference',reason:'The subscriber explicitly selected Shillong. The localized guide is eligible, subject to the send-time checks.',message:1,next:['activate','quiet']},
    generic:{label:'Keep national edition',reason:'No city preference was supplied. Use the national guide and avoid inferring a city from an open.',message:1,next:['activate','quiet']},
    activate:{label:'Activate the guide',reason:'A first-party guide activation is recorded once for the subscriber. Stop the guide reminder and retain their edition preference.',next:[]},
    quiet:{label:'No human activity for 45 days',reason:'The example schedules a single preference email. The 45-day window is an illustrative policy chosen for this publication.',message:2,next:['sunset']},
    sunset:{label:'No reply after 14 days',reason:'Exit promotional flows and add the inactive profile to the example sunset segment.',next:[]}
  }
};

export type Checks = {consent:boolean; bounced:boolean; tracking:boolean; recent:boolean};
export function decision(p:Platform, step:string, q:Checks) {
  const current=flows[p][step];
  if (current.message === undefined) return {status:'Workflow action',note:current.reason};
  if (!q.consent) return {status:'Suppressed',note:'Permission was withdrawn before dispatch. Cancel the queued marketing email.'};
  if (q.bounced) return {status:'Suppressed',note:'This address has a hard bounce. Exclude it from this send.'};
  if (!q.tracking) return {status:'QA hold',note:'The CTA is missing utm_campaign. Repair the link before release.'};
  if (p==='klaviyo' && q.recent) return {status:'Frequency skip',note:'The profile received email within this example’s 16-hour Smart Sending window. Skip this message.'};
  return {status:'Ready to send',note:current.reason};
}
