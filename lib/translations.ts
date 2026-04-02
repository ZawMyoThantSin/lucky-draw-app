export type Language = "en" | "my";

export const translations = {
  en: {
    // Lock Screen
    myanmar: "Myanmar",
    thingyan: "THINGYAN",
    luckyDraw: "LUCKY DRAW",
    subtitle: "Water Festival Lucky Draw",
    start: "START",
    clickToBegin: "Click anywhere or press START to begin",

    // Setup Screen
    definePool: "SET NUMBER RANGE",
    howManyParticipants: "How many participants are joining the draw?",
    totalParticipantsCount: "Total Participants Count",
    quickSelect: "Quick Select",
    placeHolder:"e.g. 100",
    poolInfo: (count: number) =>
      `A set of ${count.toLocaleString()} numbers (1 — ${count.toLocaleString()}) will be created.`,
    createPool: "Start Draw",
    enterNumber: "Please enter a number between 2 and 9999.",

    // Drawing Dashboard
    pool: "Pool",
    drawn: "Drawn",
    history: "History",
    readyToDraw: "Ready to Draw",
    numbersAvailable: (count: number) =>
      `${count.toLocaleString()} numbers available in the pool`,
    allDrawn: "All numbers have been drawn!",
    poolEmpty: "The pool is empty. View history or reset the session.",
    prizeTitle: "Prize Title",
    prizePlaceholder: "e.g. 5 Lakhs Grand Prize",
    quantityToDraw: "Quantity to Draw",
    drawNow: "DRAW NOW",
    drawingFor: "Drawing for",
    selectingWinners: "Selecting winners...",
    winnersFor: "Winners for",
    nextDraw: "Next Draw",
    viewHistory: "View History",
    resetSession: "Reset Session",
    muteMusic: "Mute Music",
    playMusic: "Play Background Music",
    enterPrizeTitle: "Please enter a Prize Title.",
    quantityAtLeast: "Quantity must be at least 1.",
    onlyRemaining: (count: number) => `Only ${count} numbers remain in the pool.`,

    // Reset Modal
    resetConfirm: "Reset Session?",
    resetWarning:
      "This will clear the entire pool, all drawn numbers, and history. This cannot be undone.",
    cancel: "Cancel",
    reset: "Reset",

    // History Panel
    drawHistory: "Draw History",
    drawsCount: (count: number) =>
      `${count} draw${count !== 1 ? "s" : ""}`,
    numbersDrawnCount: (count: number) => `${count} numbers drawn`,
    exportCSV: "Export CSV",
    noDrawsYet: "No draws yet. Start drawing to see history here.",
    totalParticipants: "Total Participants",
    numbersDrawn: "Numbers Drawn",
    remaining: "Remaining",
    winners: (count: number) => `${count} winner${count !== 1 ? "s" : ""}`,
    
    // Session Complete
    sessionComplete: "Session Complete!",
    allNumbersDrawn: "All numbers have been drawn from the pool.",
    showResults: "Show Results",
    finalResults: "Final Results",
    exitSession: "Exit & New Session",
    congratulations: "Congratulations to all winners!",

    // Settings
    language: "Language",
    theme: "Theme",
    darkMode: "Dark",
    lightMode: "Light",
    settings: "Settings",
  },
  my: {
    // Lock Screen
    myanmar: "မြန်မာ",
    thingyan: "သင်္ကြန်",
    luckyDraw: "ကံစမ်းမဲ",
    subtitle: "ရေပက်ပွဲတော် ကံစမ်းမဲ",
    start: "စတင်ရန်",
    clickToBegin: "မည်သည့်နေရာတွင်မဆို နှိပ်ပါ သို့မဟုတ် စတင်ရန် နှိပ်ပါ",

    // Setup Screen
    definePool: "ပါဝင်သူဦးရေ သတ်မှတ်ပါ",
    howManyParticipants: "ကံစမ်းမဲတွင် ပါဝင်သူ ဘယ်နှစ်ယောက်ရှိသလဲ?",
    totalParticipantsCount: "စုစုပေါင်း ပါဝင်သူဦးရေ",
    quickSelect: "အမြန်ရွေးချယ်ရန်",
    placeHolder: "ဥပမာ - ၁၀၀",
    poolInfo: (count: number) =>
      `နံပါတ် ${count.toLocaleString()} ခု (1 မှ ${count.toLocaleString()}) ဖြင့် ဖန်တီးမည်။`,
    createPool: "ရှေ့ဆက်မည်",
    enterNumber: "၂ မှ ၉၉၉၉ အတွင်း နံပါတ်တစ်ခု ထည့်ပါ။",

    // Drawing Dashboard
    pool: "Pool",
    drawn: "ဖွင့်ပြီး",
    history: "မှတ်တမ်း",
    readyToDraw: "မဲဖွင့်ရန် အဆင်သင့်",
    numbersAvailable: (count: number) =>
      `နံပါတ် ${count.toLocaleString()} ခု ကျန်ရှိပါသည်`,
    allDrawn: "နံပါတ်အားလုံး ဖွင့်ပြီးပါပြီ!",
    poolEmpty: "Pool ကုန်သွားပါပြီ။ မှတ်တမ်းကြည့်ပါ သို့မဟုတ် အသစ်စပါ။",
    prizeTitle: "ဆုအမည်",
    prizePlaceholder: "ဥပမာ - ငွေ ၅ သိန်း ပထမဆု",
    quantityToDraw: "ဖွင့်မည့် အရေအတွက်",
    drawNow: "ယခုဖွင့်မည်",
    drawingFor: "ဖွင့်နေသည်",
    selectingWinners: "အနိုင်ရသူများ ရွေးချယ်နေသည်...",
    winnersFor: "အနိုင်ရသူများ",
    nextDraw: "နောက်တစ်ခု",
    viewHistory: "မှတ်တမ်းကြည့်ရန်",
    resetSession: "အသစ်စရန်",
    muteMusic: "တေးသံပိတ်ရန်",
    playMusic: "နောက်ခံတေးသံဖွင့်ရန်",
    enterPrizeTitle: "ဆုအမည် ထည့်ပါ။",
    quantityAtLeast: "အနည်းဆုံး ၁ ခု ဖြစ်ရမည်။",
    onlyRemaining: (count: number) => `Pool တွင် နံပါတ် ${count} ခုသာ ကျန်သည်။`,

    // Reset Modal
    resetConfirm: "အသစ်စမည်?",
    resetWarning:
      "Pool၊ ဖွင့်ပြီးသော နံပါတ်များနှင့် မှတ်တမ်းအားလုံး ပျက်သွားမည်။ ပြန်မရနိုင်ပါ။",
    cancel: "မလုပ်တော့ပါ",
    reset: "အသစ်စ",

    // History Panel
    drawHistory: "မဲဖွင့်မှတ်တမ်း",
    drawsCount: (count: number) => `မဲဖွင့်မှု ${count} ကြိမ်`,
    numbersDrawnCount: (count: number) => `နံပါတ် ${count} ခု ဖွင့်ပြီး`,
    exportCSV: "CSV ထုတ်ရန်",
    noDrawsYet: "မှတ်တမ်းမရှိသေးပါ။ မဲဖွင့်ပြီးမှ ဒီမှာ ပေါ်မည်။",
    totalParticipants: "စုစုပေါင်း ပါဝင်သူ",
    numbersDrawn: "ဖွင့်ပြီး နံပါတ်",
    remaining: "ကျန်ရှိ",
    winners: (count: number) => `အနိုင်ရသူ ${count} ဦး`,
    
    // Session Complete
    sessionComplete: "ပြီးဆုံးပါပြီ!",
    allNumbersDrawn: "Pool ရှိ နံပါတ်အားလုံး ဖွင့်ပြီးပါပြီ။",
    showResults: "ရလဒ်ကြည့်ရန်",
    finalResults: "နောက်ဆုံးရလဒ်များ",
    exitSession: "ထွက်၍ အသစ်စရန်",
    congratulations: "အနိုင်ရသူအားလုံးကို ဂုဏ်ယူပါသည်!",

    // Settings
    language: "ဘာသာစကား",
    theme: "အပြင်အဆင်",
    darkMode: "အမှောင်",
    lightMode: "အလင်း",
    settings: "ဆက်တင်",
  },
} as const;

export type Translations = typeof translations.en;
