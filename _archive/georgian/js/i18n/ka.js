/* Georgian UI strings used by scripts (mirror of en.js). Page copy lives in the Georgian HTML under /ka/,
   generated from the English pages by tools/build-ka.mjs. A key missing here falls back to English.

   The intro's on-screen display (NO SIGNAL, SEARCHING, CH 01, TRANSMISSION COMPLETE, VOLUME) is drawn
   in a pixel font with no Georgian letters, as the text on an old television would be, so those five
   stay in Latin on purpose. Only the line read out by screen readers is translated. */

export default {
  sound: { on: 'ხმა ჩართულია', off: 'ხმა გამორთულია' },

  film: { play: 'ვიდეოს ჩართვა', pause: 'ვიდეოს პაუზა' },
  method: { stages: 'ოთხი ეტაპი' },
  /* what the cats on the first screen say when they are touched */
  party: { invi: ['შენც დაპატიჟებული ხარ!', 'შენთან წერილია!', 'ტეს არ უთხრა!'], te: ['ეს ტორტია?', 'მე უბრალოდ ვუყურებდი!', 'ერთი ნაჭერი მეც შემინახე!'] },
  /* the three stories under it: who says what */
  stories: {
    delivery: ['შენთან წერილია!', 'შენც დაპატიჟებული ხარ!', 'გახსენი!'],
    reveal: ['ტა-დაა!', 'ოფიციალურად გავიხსენით!', 'ზუსტად ასე გვქონდა დაგეგმილი.'],
    cursor: ['დავიჭირე!', 'მაუსი ვინ გამიქცია?', 'ვებსაიტი დამტკიცებულია!'],
    cut: 'გაჭერი ლენტი', tie: 'თავიდან შეკარი ლენტი'
  },
  catalog: { statusAll: 'ნაჩვენებია ყველა {count} პროექტი', statusSome: 'ნაჩვენებია {shown} პროექტი {count}-დან: {group}' },

  intro: {
    status: 'გაფუჭებული ტელევიზორი სიგნალს იჭერს და ეკრანზე სახელი INVITÉ ჩნდება.',
    noSignal: 'NO SIGNAL',
    searching: 'SEARCHING',
    channel: 'CH 01',
    complete: 'TRANSMISSION COMPLETE',
    volume: 'VOLUME'
  },

  /* Fig. 01 on the home page: the three stages and what each one says, and the names of the three services as the
     Georgian pages title them. */
  stages: [
    { name: 'ყურადღება', text: 'ბრენდის წარდგენა და ტიზერები, რომლებიც ახალ ბრენდს, პროდუქტს ან სერვისს შესამჩნევს ხდის.' },
    { name: 'ჩართულობა', text: 'ვებსაიტები, რომლებიც ბრენდს ნათლად წარმოაჩენს, ყურადღებას ინარჩუნებს და ნდობას ბადებს.' },
    { name: 'მოქმედება', text: 'ციფრული მოსაწვევები, რომლებიც პასუხს ამარტივებს: დეტალები, რუკა და RSVP ერთ ბმულში.' }
  ],
  services: {
    'get-noticed': 'ციფრული რეკლამა',
    'build-anticipation': 'ციფრული კამპანიები',
    'make-an-impression': 'ბიზნეს ვებსაიტები',
    'youre-invited': 'ინტერაქტიული მოსაწვევები'
  },

  journey: [
    { id: 'teaser', when: 'რამდენიმე კვირით ადრე', title: 'ტიზერი', text: '„მალე“ გვერდი და მოკლე ვიდეოები, რომლებიც მიანიშნებს, რა მოდის. ხალხი კითხვების დასმას იწყებს.' },
    { id: 'reveal', when: 'გამოცხადების მომენტი', title: 'გამოცხადება', text: 'სახელი, პროდუქტი და თარიღი მოძრაობით ცხადდება. ფორმატები მზადაა როგორც ლენტისა და სთორისთვის, ისე დიდი ეკრანებისთვის.' },
    { id: 'invitation', when: 'მოწვევები იგზავნება', title: 'მოწვევა', text: 'პირადი მოწვევა ყველაზე მნიშვნელოვანი ადამიანებისთვის: პრესისთვის, პარტნიორებისთვის და პირველი მომხმარებლებისთვის.', more: 'მოწვევები სერვისში 004 შედის' },
    { id: 'rsvp', when: 'პასუხები შემოდის', title: 'RSVP', text: 'პასუხები, სტუმრები და სურვილები ერთ სივრცეში, სანამ ვინმე მივა.', more: 'პასუხების მიღება სერვისში 004 შედის' },
    { id: 'launch', when: 'ლანსირების დღე და მის შემდეგ', title: 'ლანსირება', text: 'ტიზერი სრულ საიტად იქცევა, მასთან ერთად კი ყველაფერი, რაც ლანსირებას შემდეგ ეტაპზე სჭირდება.' }
  ],

  consent: {
    label: 'ანალიტიკაზე თანხმობა',
    text: 'შეგვიძლია ვიზიტები Google Analytics-ით დავთვალოთ? თანხმობის გარეშე არაფერი იგზავნება.',
    more: 'კონფიდენციალურობის პოლიტიკა',
    allow: 'თანახმა ვარ',
    decline: 'არა, გმადლობთ',
    settings: 'ანალიტიკის პარამეტრები'
  },
  form: {
    required: 'ეს ველი სავალდებულოა.',
    name: 'გთხოვთ, მიუთითოთ თქვენი სახელი.',
    email: 'გთხოვთ, მიუთითოთ ელფოსტა, რომ პასუხი გამოგიგზავნოთ.',
    phone: 'გთხოვთ, მიუთითოთ ტელეფონი ან WhatsApp, რომ დაგიკავშირდეთ.',
    emailFormat: 'ელფოსტა არასრულად გამოიყურება. შეამოწმეთ, ხომ არ გამოგრჩათ @ ან დომენი.',
    category: 'აირჩიეთ, რა გჭირდებათ: მოსაწვევი, კამპანია თუ ვებსაიტი.',
    description: 'მოგვიყევით ცოტა მეტი. რამდენიმე წინადადებაც საკმარისია.',
    message: 'გთხოვთ, დაწეროთ მოკლე შეტყობინება.',
    tooFast: 'ძალიან სწრაფად გაიგზავნა. გთხოვთ, ცოტა ხანი დაელოდოთ და ხელახლა გააგზავნოთ.',
    verifyWait: 'უსაფრთხოების შემოწმება ჯერ კიდევ მიმდინარეობს. რამდენიმე წამში ხელახლა გააგზავნეთ.',
    verifyFailed: 'უსაფრთხოების შემოწმება ვერ ჩაიტვირთა, ამიტომ შეტყობინება არ გაიგზავნა. სცადეთ მოგვიანებით ან მოგვწერეთ ელფოსტით.',
    sending: 'იგზავნება',
    sendProject: 'პროექტის ბრიფის გაგზავნა',
    prepareEmail: 'ელფოსტის მომზადება',
    prepareCopy: 'შეტყობინების მომზადება',
    reviewType: 'პროექტის ტიპი',
    reviewProject: 'პროექტი',
    reviewWhen: 'თარიღი, სტუმრები და ფასი',
    reviewTiming: 'ვადა და სავარაუდო ფასი',
    reviewNone: 'არ არის მითითებული',
    reviewEdit: 'შეცვლა',
    sendHello: 'შეტყობინების გაგზავნა',
    successTitle: 'მადლობა, {name}!',
    successText: '24 საათში დაგიკავშირდებით.',
    successAgain: 'სხვა შეტყობინების გაგზავნა',
    errorTitle: 'თქვენი შეტყობინება არ გაიგზავნა.',
    errorTimeout: 'სტუდიის ფოსტამ პასუხი დააგვიანა, ამიტომ ვერ ვადასტურებთ, რომ შეტყობინება მოვიდა.',
    errorNetwork: 'სტუდიის ელფოსტას ვერ დავუკავშირდით. შეამოწმეთ ინტერნეტკავშირი.',
    errorRejected: 'შეტყობინება არ მიიღეს ({detail}).',
    errorGeneric: 'გაგზავნისას რაღაც შეფერხდა.',
    errorText: 'თქვენი პასუხები ისევ აქაა. გთხოვთ, ცოტა ხანში ხელახლა სცადოთ.',
    errorTextEmail: 'თქვენი პასუხები ისევ აქაა. სცადეთ ცოტა ხანში ან მოგვწერეთ მისამართზე {email}.',
    sendWhatsapp: 'WhatsApp-ით გაგზავნა',
    whatsappLink: 'WhatsApp {number} (იხსნება WhatsApp-ში)',
    setupEmail: 'ონლაინ გაგზავნა ჯერ მზადდება. როცა დაასრულებთ, ყველაფერს, რაც ჩაწერეთ, ელფოსტად მოვამზადებთ მისამართისთვის {email}.',
    setupCopy: 'ონლაინ გაგზავნა ჯერ არ არის დაკავშირებული, ამიტომ ეს ფორმა ვერ გაგზავნის. ბრიფის აქვე ჩაწერა მაინც შეგიძლიათ: ბოლოს მას დასაკოპირებლად მოგიმზადებთ, რომ არაფერი დაიკარგოს.',
    notConnectedTitle: 'ონლაინ გაგზავნა ჯერ არ არის დაკავშირებული, ამიტომ არაფერი გაგზავნილა.',
    notConnectedText: 'დააკოპირეთ ქვემოთ, რომ ჩაწერილი არაფერი დაიკარგოს.',
    notConnectedEmail: 'მოგვწერეთ მისამართზე {email} ან დააკოპირეთ თქვენი შეტყობინება ქვემოთ.',
    copy: 'შეტყობინების კოპირება',
    copied: 'დაკოპირდა',
    selectCopy: 'მონიშნულია. კოპირებისთვის დააჭირეთ Ctrl+C ან ⌘+C.',
    successLabel: 'მიღებულია',
    draftProject: 'პროექტის ბრიფი, INVITÉ Studio',
    draftHello: 'გამარჯობა, INVITÉ Studio',
    draftName: 'სახელი',
    draftEmail: 'ელფოსტა',
    draftPhone: 'ტელეფონი ან WhatsApp',
    draftGuests: 'სტუმრები',
    draftSource: 'როგორ გაგვიცნო',
    draftCompany: 'კომპანია ან ბრენდი',
    draftPlanning: 'პროექტის ტიპი',
    draftTimeline: 'ვადა',
    draftBudget: 'ბიუჯეტი',
    draftNotes: 'შენიშვნები',
    mailSubjectProject: 'პროექტის ბრიფი: {category}',
    mailSubjectHello: 'გამარჯობა, INVITÉ',
    emailLink: 'ელფოსტა: {email}'
  }
};
