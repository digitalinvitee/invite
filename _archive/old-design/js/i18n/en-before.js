/* Every sentence a script can show, in one place. Page copy lives in the HTML so it is indexable and fast. */

export default {
  sound: { on: 'Sound on', off: 'Sound off' },

  film: { play: 'Play video', pause: 'Pause video' },
  method: { stages: 'The four stages' },
  /* what the cats on the first screen say when they are touched */
  party: { invi: ["You’re on the list!", 'Special delivery!', "Don’t tell TÉ."], te: ['Is that cake?', 'I was just looking!', 'Save me a slice!'] },
  /* the three stories under it: who says what */
  stories: {
    delivery: ['Special delivery!', 'You’re invited!', 'Open it!'],
    reveal: ['Ta-da!', 'We’re officially open!', 'That was supposed to happen.'],
    cursor: ['Got it!', 'Who moved my mouse?'],
    looks: ['Very classy.', 'Loud and clear!', 'Website approved!'],
    cut: 'Cut the ribbon', tie: 'Tie the ribbon again'
  },
  catalog: { statusAll: 'Showing all {count} projects', statusSome: 'Showing {shown} of {count} projects: {group}' },

  intro: {
    status: 'A broken television tunes in and shows the name INVITÉ.',
    noSignal: 'NO SIGNAL',
    searching: 'SEARCHING',
    channel: 'CH 01',
    complete: 'TRANSMISSION COMPLETE',
    volume: 'VOLUME'
  },

  journey: [
    { id: 'teaser', when: 'Weeks before', title: 'Teaser', text: 'A coming-soon page and short loops that hint at what is coming. People start asking.' },
    { id: 'reveal', when: 'The reveal', title: 'Reveal', text: 'The name, the product, the date: revealed in motion, in formats for feeds, stories and large screens.' },
    { id: 'invitation', when: 'Invitations out', title: 'Invitation', text: 'A personal invitation for the people who matter most: press, partners and first customers.', more: 'Invitations are service 004' },
    { id: 'rsvp', when: 'Replies in', title: 'RSVP', text: 'Replies, guests and preferences in one place, before anyone arrives.', more: 'Replies are service 004' },
    { id: 'launch', when: 'Launch day and after', title: 'Launch', text: 'The teaser becomes the full site, with everything the launch needs next.' }
  ],

  consent: {
    label: 'Analytics consent',
    text: 'May we count visits with Google Analytics? Nothing is sent unless you allow it.',
    more: 'Privacy notice',
    allow: 'Allow',
    decline: 'No, thanks',
    settings: 'Analytics settings'
  },
  form: {
    required: 'This field is required.',
    name: 'Please tell us your name.',
    email: 'Please add your email so we can reply.',
    phone: 'Please add a phone or WhatsApp number so we can reply.',
    emailFormat: 'This email looks incomplete. Check for a missing @ or domain.',
    category: 'Choose what you need: an invitation, a campaign or a website.',
    description: 'Tell us a little more. A few sentences are enough.',
    message: 'Please write a short message.',
    tooFast: 'That was very fast. Please wait a moment and send again.',
    verifyWait: 'The security check is still running. Please send again in a few seconds.',
    verifyFailed: 'The security check could not load, so this message was not sent. Please try again later or reach us by email.',
    sending: 'Sending',
    sendProject: 'Send',
    prepareEmail: 'Prepare my email',
    prepareCopy: 'Prepare my message',
    reviewType: 'Project type',
    reviewProject: 'Project',
    reviewWhen: 'Date, guests and price',
    reviewTiming: 'Timing and estimate',
    reviewNone: 'Not given',
    reviewEdit: 'Edit',
    sendHello: 'Send message',
    successTitle: 'Thank you, {name}!',
    successText: 'We will write back within 24 hours.',
    successAgain: 'Send another message',
    errorTitle: 'Your message did not send.',
    errorTimeout: 'The studio inbox took too long to answer, so we cannot confirm it arrived.',
    errorNetwork: 'We could not reach the studio inbox. Check your connection.',
    errorRejected: 'The message was not accepted ({detail}).',
    errorGeneric: 'Something went wrong on the way.',
    errorText: 'Everything you wrote is still here. Please try again in a moment.',
    errorTextEmail: 'Everything you wrote is still here. Try again in a moment, or write to {email}.',
    sendWhatsapp: 'Send it on WhatsApp',
    whatsappLink: 'WhatsApp {number} (opens WhatsApp)',
    setupEmail: 'Online sending is being set up. When you finish, we will prepare an email to {email} with everything you wrote.',
    setupCopy: 'Online sending is not connected yet, so this form cannot send. You can still write your brief here; at the end it is prepared for you to copy, so nothing is lost.',
    notConnectedTitle: 'Online sending is not connected yet, so nothing has been sent.',
    notConnectedText: 'Copy it below so nothing you typed is lost.',
    notConnectedEmail: 'Write to {email}, or copy your message below.',
    copy: 'Copy message',
    copied: 'Copied',
    selectCopy: 'Selected. Press Ctrl+C or ⌘+C to copy.',
    successLabel: 'Received',
    draftProject: 'Project brief, INVITÉ Studio',
    draftHello: 'Hello, INVITÉ Studio',
    draftName: 'Name',
    draftEmail: 'Email',
    draftPhone: 'Phone or WhatsApp',
    draftGuests: 'Guests',
    draftSource: 'How you found us',
    draftCompany: 'Company or brand',
    draftPlanning: 'Project type',
    draftTimeline: 'Timeline',
    draftBudget: 'Package',
    draftNotes: 'Notes',
    mailSubjectProject: 'Project brief: {category}',
    mailSubjectHello: 'Hello INVITÉ',
    emailLink: 'Email {email}'
  }
};
