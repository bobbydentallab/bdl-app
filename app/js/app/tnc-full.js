// T&C: summary as bullet points + full wording shown inside the portal (no outside link).
// Full wording copied from "BDL Terms & Conditions (draft for proofreading)".
// {bank} {urgent} are filled from Settings. **text** = bold. [..] = sub-points.
const BDL_TNC_FULL = {
  gen: [
    'All cases, lab instructions and communication go through the BDL portal. Instructions sent only by WhatsApp or phone are not part of the case. The portal keeps the full history and log of every case, so any dispute can be traced.',
    'The doctor is responsible for complete records: scan or impression, bite record, shade, photos and clear instructions. A case starts only once its records are accepted.',
    'If records are incomplete, the lab will ask once through the portal. The turnaround starts again from the day complete records arrive.',
    'Turnaround is counted in **working days**. The lab is **closed every Friday**, on public holidays and on closures announced in Updates. Before submitting, the portal shows the **estimated fee** and **estimated completion date**.',
    '**Urgent cases:** the doctor may ask for a date earlier than the estimated completion. The portal shows how likely that date is (as a %), so it is a request, not a promise. If the lab delivers by that date, an urgency charge of {urgent} applies automatically. If it cannot, the case is still done as fast as possible and the urgency charge is waived.',
    'Questions and replies about a case are made in the case chat, so the full history stays with the case.',
    'The lab may pause new cases (for example during leave or high workload). Doctors are told in Updates, and cases already accepted continue as normal.',
    'Courier delivery is charged at the **actual cost per shipment** and added to the invoice as its own line (see Delivery & remakes). Self collection is free.',
    'Prices follow the **live price list**, which doctors and staff can view and share by link; only the owner can change it. A case is charged at the price valid **on the day it is submitted**.',
    '**Updates that need a decision** (for example design approval, try-in, combining a shipment, collection) are tracked: the portal records when each was delivered and read, and reminds the doctor until it is answered. New cases are blocked only by the credit limit (Payment & credit).',
    'When any section of these terms changes, the doctor gets a notice in the portal and must accept the changes before continuing.',
    'Patient information is used only to make and deliver the case. The doctor confirms the patient has agreed to their records being shared with the lab.',
    'Final clinical responsibility for diagnosis, design approval and fitting stays with the treating doctor.'
  ],
  pay: [
    'Invoices are issued to the **payor**: your clinic, or yourself, based on the billing email registered. When billed to the clinic, the doctor gets a copy.',
    '**Non-aligner cases** are shipped first. Each invoice is due within **30 days** of its issue date.',
    '**Clear aligner batches** are paid **before** each batch ships.',
    ['**Suspension of new case submission** when any of these is met:', [
      'Unpaid balance of the doctor is above **RM1,000** (doctor quota).',
      'Unpaid balance of the clinic is above **RM3,000** (clinic quota).',
      'Any invoice is unpaid for more than **30 days**.']],
    'Submission opens again once payment is verified.',
    'Pay by bank transfer to {bank}. Put the **invoice number(s)** in the transfer remark and upload the receipt in the portal.',
    'One receipt can pay several invoices, but each invoice must be paid **in full**. Partial payment of an invoice is not accepted.',
    'If a payment is less than the invoice, the invoice stays unpaid until the balance is paid.',
    'If you pay more than the invoice by mistake, the extra is refunded to you within **7–14 working days**.',
    'A payment counts as paid only after the lab verifies it against the bank statement.'
  ],
  fix: [
    ['**Design preview** is chosen at submission:', [
      '<i>Show me the design first</i>: the lab sends the design for approval. If there is no reply within **48 hours**, the lab proceeds with that design, and the lab is **not responsible** for disputes over a design that proceeded this way.',
      '<i>Proceed with lab standard</i>: the lab designs and makes the case without an approval step.']],
    'Once a design is approved, or proceeds after 48 hours, changes to it count as a new case or a remake.',
    'Shade must be given with the case, with a shade photo. Without a shade photo, the lab is **not responsible** for shade disputes.',
    'Cases sent by digital scan need a printed model: **sectional model RM10** or **full-arch model RM15**.',
    'A free remake applies only to a fault in the lab\'s work (fit, margin, contact) reported within the window in Delivery & remakes. Remakes caused by new preparations, changed occlusion or a new scan are charged.'
  ],
  rem: [
    'Every denture case needs a bite record. The doctor is responsible for giving the most accurate bite record possible.',
    'The lab may question a bite record or jaw scan that is not workable enough, and decide with the doctor whether to proceed. The turnaround starts again once a workable record arrives.',
    'For dentures made digitally, the doctor may ask the lab first, or follow the lab\'s video guide, so the records suit the digital flow.',
    'Printed dentures include a **try-in piece** (RM20 per arch, from the price list). Final fabrication starts only after the doctor confirms the try-in in the portal.',
    'Adjustments after try-in approval, or changes to tooth set-up after approval, are charged as a new try-in or remake.',
    'Cases sent by digital scan need a printed model: **full-jaw model RM15**.',
    'CoCr dentures: teeth set-up and flasking are done after the framework try-in.',
    'Denture repairs follow the **Repairs** section.'
  ],
  ret: [
    ['Essix retainers and night guards are made on the scan or model the lab receives. They fit well as long as:', [
      'no unwanted tooth movement happens between the day the scan is taken and the day the appliance is issued, and',
      'the time between fabrication and issue is not too long.']],
    'A poor fit caused by tooth movement after the scan is not a lab fault.',
    'Hawley retainers: base plate up to **two colours**, glitter up to **two colours**, up to **two characters**, text up to 10 letters — all can be combined. Each add-on is charged as in the price list. A character not in our list is a **pre-order** (about 7–14 weeks).',
    'Night guard thickness (2.0 mm or 3.0 mm) **must** be chosen. A form without it is incomplete, and no lab work is created until it is filled in.',
    'Lost or broken retainers are a new case at the normal price.'
  ],
  ali: [
    '**Treatment plan:** RM300 per case. The doctor reviews the plan, including the IPR schedule, in the portal and either approves it or asks for changes. Production starts only after approval.',
    'Changes requested **after** approval count as a refinement.',
    '**Production** is shipped in batches of up to **10 sets per jaw**, at RM500 per jaw per batch. The first batch includes starter accessories at RM200 per jaw.',
    'Each batch is invoiced when packed, with a packing photo, and ships only after payment is verified.',
    '**Wear tracker (required):** the doctor must enter the issue / bond date and confirm the patient started. The next batch cannot be started without it.',
    '**Next batch:** the portal reminds the doctor **70 days** after the issue date (about **set 7**, at 10 days per set). The doctor starts the next batch only after checking the current trays still fit.',
    '**Keeping track is the doctor\'s responsibility.** If a tray stops tracking, the doctor reports it in the portal straight away, starts a refinement, and keeps the patient on the current set.',
    'Batches are paid in advance. If trays stop fitting partway through a batch (for example the patient stops at set 7 and sets 8–10 no longer fit), the unused sets are **not refunded**.',
    '**Receiving:** the doctor is responsible for inspecting the box when it arrives, and presses **Received** in the portal only if there is no defect or issue. Any problem is reported in the portal (Check & receive) within **3 days** of delivery.',
    'A missing or damaged item reported within 3 days is checked against the packing photo. If the fault is the lab\'s, it is remade **free**. Otherwise, or if reported after 3 days, it is a refabrication at **RM80 per tray**.',
    '**Lost or broken trays** after delivery: refabrication at RM80 per tray, from the same plan.',
    '**Refinement:** a new scan and new treatment plan at RM300, **paid before planning starts**. Unused trays from the earlier plan are not refunded. New trays are billed per batch as usual.',
    'Aligner models are printed as **full-jaw models (RM15)** where needed.',
    'STL files are kept for about 12 months after the last batch.'
  ],
  del: [
    'Cases are self-collected or sent by courier. **Courier is charged at the actual cost per shipment** and shown as a separate line on the invoice (for example, a RM300 case + RM7.50 shipping = RM307.50). Self-collection has no shipping charge. Clear aligner batch delivery is included in the batch price.',
    'When a case is ready, the portal shows it under **Ready to ship**, together with any case finishing within 24 hours. The doctor can tick several cases to send in **one shipment, with one shipping charge**. If there is no reply within 24 hours, the lab ships what is ready.',
    'The doctor gets the tracking link by email and in the portal. The lab is not responsible for courier delays.',
    'The doctor marks the case **Received** in the portal when it arrives.',
    'Every case is QC\'d by Dr Bobby before it leaves the lab, with finished photos in the portal.',
    'A remake request must be made in the portal within **14 days** of delivery, with photos and the reason.',
    'The lab checks each remake request. A lab fault is remade free once. Other causes are charged at the normal price.',
    'A case ready for collection gets a weekly reminder in the portal. Its invoice is still due within 30 days. A case not collected 30 days after being ready may be discarded, and new case submission is suspended until its invoice is settled.'
  ],
  rep: [
    'The lab repairs **conventional acrylic dentures**, for example: broken or cracked base, reattach a tooth, add a tooth, add a clasp, add mesh (reinforcement), reline and rebase.',
    'Send the denture **cleaned and disinfected**, in a sealed bag. Adding a tooth or clasp, and relines, also need an impression or scan with the denture in place.',
    'Fill in the repair form: what broke and what to add. When adding a tooth, give the shade and mould.',
    ['Repair fees (from the price list):', [
      '**Standard repair fee RM50** (crack or fracture). It applies to every repair except reline and rebase.',
      'Added to the standard fee, per unit: add tooth **RM12** per tooth, reattach existing tooth **RM10** per tooth, add clasp **RM25** per clasp, add mesh **RM25** per jaw (maximum 1 mesh per jaw). Example: add 1 tooth = RM50 + RM12 = RM62.',
      'Special service, fixed price, no standard fee: reline (soft) **RM50**, rebase (hard) **RM100**.']],
    'A repair is **free** only if the denture broke because of a defect in the lab\'s own work (for example a poorly bonded tooth), reported within **14 days** of delivery.',
    'A repair restores the denture as it was. It does not correct an old fit or bite problem. If a denture is too old, worn or broken many times, the lab may advise a new denture instead.',
    'Repair turnaround: **1 working day** from when the denture arrives (closed Fridays and public holidays).',
    'Other appliances (retainers, night guards, flexible or CoCr dentures): ask the lab before sending.'
  ],
  pdpa: [
    'Patient name, last 4 IC digits, photos and scans are used only by Bobby Dental Lab to make and track the case.',
    'They are not shared outside the lab, except with partner labs that make part of the case.',
    'The doctor and clinic confirm the patient has agreed to share these records with the lab.',
    'Case files (STL, photos) are kept for about 12 months, then deleted.'
  ]
};

// Short summary shown first (full sentences). Full wording is under "Read the full terms".
const BDL_TNC_SUM = {
  gen: ['All communication goes through this portal: case forms, lab instructions and chat. Please don’t use WhatsApp for cases. Everything is kept in the case history, so it is easy to trace if there is a dispute.',
        'Send complete records (scan, bite, shade, photos). Missing records restart the turnaround.',
        'We count working days. The lab is closed on Fridays and public holidays.',
        'Urgent date: {urgent} is charged only if we deliver by your date.',
        'Courier fee (actual cost) is added to your invoice as its own line. Self collection is free.',
        'Some updates need your decision (design approval, try-in, shipping). We remind you in the portal until you reply.',
        'If the T&C change, you get a notice in this portal. Accept the changes to continue.'],
  pay: ['Invoices go to your payor: your clinic, or yourself, based on the billing email registered.',
        'Invoices are due in 30 days. Clear aligner batches are paid before they ship.',
        'New case submission is suspended if: unpaid above RM1,000 (per doctor), above RM3,000 (per clinic), or an invoice is over 30 days.',
        'Pay each invoice in full to {bank} and upload the receipt in the portal.',
        'Paid more by mistake? The extra is refunded within 7–14 working days.'],
  fix: ['Choose "Show me the design first" or "Proceed with lab standard".',
        'No reply to a design in 48 hours: we proceed, and design disputes are not covered.',
        'No shade photo: shade disputes are not covered.',
        'Digital scan cases need a printed model: sectional RM10 or full arch RM15.',
        'Free remake only for a lab fault (fit, margin, contact).'],
  rem: ['The doctor is responsible for the most accurate bite record possible.',
        'If a bite record or jaw scan is not workable, the lab may ask before deciding to proceed.',
        'Digital denture? Ask the lab first, or follow our video guide, so the flow is smooth.',
        'Printed dentures come with a try-in (RM20 per arch). We finish only after you confirm it.',
        'Changes after try-in approval are charged.',
        'Digital scan cases need a full-jaw model (RM15).',
        'Repairs: see the Repairs section.'],
  ret: ['Made on the scan or model we receive. It fits well if no teeth move between the scan and the issue day, and it is issued soon after it is made.',
        'Hawley add-ons: up to 2 plate colours, 2 glitter colours and 2 characters; text up to 10 letters.',
        'Night guard thickness (2 or 3 mm) must be chosen.',
        'Lost or broken retainers are a new case.'],
  ali: ['Treatment plan RM300. Production starts only after you approve it.',
        'Batches of up to 10 sets per jaw, RM500 per jaw, paid before shipping. First batch +RM200 per jaw accessories.',
        'Wear tracker is required. We remind you about the next batch at 70 days (about set 7).',
        'Unused sets in a paid batch are not refunded.',
        'Inspect the box on arrival. Press Received only if nothing is wrong; report any issue within 3 days. Tray refabrication is RM80 per tray.',
        'Refinement: new plan RM300, paid before planning.'],
  del: ['Courier is charged at actual cost per shipment, added to your invoice. Self collection is free.',
        'Cases ready within 24 hours can go in one shipment. No reply in 24 hours: we ship what is ready.',
        'Mark the case Received when it arrives.',
        'Ask for a remake within 14 days, with photos. A lab fault is remade free once.',
        'Not collected after 30 days: the case may be discarded and new case submission is suspended until the invoice is settled.'],
  rep: ['We repair conventional acrylic dentures: broken base, add or reattach tooth, add clasp, add mesh, reline, rebase.',
        'Send the denture cleaned and disinfected. Additions and relines also need an impression or scan.',
        'Standard repair fee RM50, plus RM12 per added tooth, RM10 per reattached tooth, RM25 per clasp, RM25 per mesh.',
        'Reline RM50 and rebase RM100 (fixed, no standard fee). Turnaround: 1 working day.',
        'Free only for a lab defect reported within 14 days.',
        'A repair does not fix an old fit or bite problem. Very old or worn dentures may need a new one.',
        'Other appliances: ask the lab first.'],
  pdpa: ['Patient name, last 4 IC digits, photos and scans are used only to make and track the case.',
        'They are not shared outside the lab, except partner labs that make part of the case.',
        'You confirm the patient agreed to share these records with the lab.']
};

function bdlTncFill(t) {
  const bank = (typeof BANK !== 'undefined' && BANK.acc) ? `${BANK.name} ${BANK.acc} (${BANK.holder})` : 'the lab bank account';
  const urgent = typeof URGENCY_FEE !== 'undefined' ? 'RM' + URGENCY_FEE : 'RM50';
  return t.replace(/\{bank\}/g, esc(bank)).replace(/\{urgent\}/g, urgent).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
}
function bdlTncList(items) {
  return '<ol class="tnc-full">' + items.map(it => Array.isArray(it)
    ? `<li>${bdlTncFill(it[0])}<ol type="a">${it[1].map(x => `<li>${bdlTncFill(x)}</li>`).join('')}</ol></li>`
    : `<li>${bdlTncFill(it)}</li>`).join('') + '</ol>';
}

// Re-draw each section: summary as bullets, full wording opens inside the portal.
const _bdlTncDraw = tncDraw;
tncDraw = function () {
  _bdlTncDraw.apply(this, arguments);
  document.querySelectorAll('.tnc-sec').forEach((el, i) => {
    const s = TNC[i]; if (!s) return;
    const body = el.querySelector('.tnc-body'); if (!body) return;
    const p = body.querySelector(':scope > p');
    const sum = BDL_TNC_SUM[s.id] ? BDL_TNC_SUM[s.id].map(bdlTncFill) : tncText(s).split(/\s·\s/).map(esc);
    if (p) p.outerHTML = '<ul class="tnc-sum">' + sum.map(x => `<li>${x}</li>`).join('') + '</ul>';
    const a = body.querySelector('a.linkbtn');
    if (a) a.outerHTML = BDL_TNC_FULL[s.id]
      ? `<details class="tnc-more"><summary>Read the full terms</summary>${bdlTncList(BDL_TNC_FULL[s.id])}</details>` : '';
  });
};

// Repairs: its own T&C section, placed before Patient data (PDPA).
if (!TNC.some(s => s.id === 'rep')) {
  const i = TNC.findIndex(s => s.id === 'pdpa');
  TNC.splice(i < 0 ? TNC.length : i, 0, { id: 'rep', icon: '🔧', name: 'Repairs', v: 1, text: 'Denture repairs.' });
}
