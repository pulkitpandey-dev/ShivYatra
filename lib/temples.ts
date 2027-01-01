export type StoryKind = 'मान्यता' | 'इतिहास' | 'स्थान';
export type StoryPanel = { kind: StoryKind; title: string; text: string; scene: 'sea' | 'city' | 'mountain' | 'temple' };
export type Chapter = { slug: string; title: string; summary: string; panels: StoryPanel[] };
export type Temple = { slug: 'somnath' | 'kashi' | 'kedarnath'; name: string; region: string; intro: string; chapters: Chapter[]; guide: { location: string; station: string; airport: string; onward: string[]; note: string }; sources: { label: string; url: string; purpose: string }[] };

export const temples: Temple[] = [
  { slug: 'somnath', name: 'सोमनाथ', region: 'गुजरात · अरब सागर का तट', intro: 'समुद्र किनारे बसे मंदिर की मान्यताओं और उसके लंबे इतिहास को पढ़ें।', chapters: [
    { slug: 'parichay', title: 'समुद्र के किनारे', summary: 'मंदिर और उसके स्थान से परिचय', panels: [
      { kind: 'स्थान', title: 'एक समुद्री किनारा', text: 'सोमनाथ मंदिर गुजरात के तट पर है। इस कथा की शुरुआत मंदिर के स्थान और आसपास के परिदृश्य से होती है।', scene: 'sea' },
      { kind: 'मान्यता', title: 'ज्योतिर्लिंग की परंपरा', text: 'भक्तों की परंपरा में सोमनाथ शिव के ज्योतिर्लिंगों में गिना जाता है। यह धार्मिक आस्था का कथन है।', scene: 'temple' },
      { kind: 'इतिहास', title: 'इतिहास की ओर', text: 'मंदिर के इतिहास में निर्माण और पुनर्निर्माण के कई प्रसंग आते हैं। प्रत्येक कालखंड का अध्याय स्रोतों की जाँच के बाद जोड़ा जाएगा।', scene: 'sea' },
    ] },
  ], guide: { location: 'प्रभास पाटन, गुजरात', station: 'वेरावल रेलवे स्टेशन — स्टेशन से दूरी की पुष्टि बाकी', airport: 'नज़दीकी एयरपोर्ट और आगे का मार्ग सत्यापन के बाद', onward: ['स्टेशन से मंदिर तक स्थानीय परिवहन विकल्प प्रकाशित करने से पहले सत्यापित किए जाएँगे।', 'मंदिर में प्रवेश और सामान संबंधी वर्तमान निर्देश आधिकारिक ट्रस्ट से जाँचें।'], note: 'इस शुरुआती गाइड में दूरी या यात्रा समय का अनुमान प्रकाशित नहीं किया गया है।' }, sources: [
    { label: 'Shree Somnath Trust', url: 'https://somnath.org/somnath-darshan/', purpose: 'मंदिर और स्थान का परिचय' },
    { label: 'Somnath Trust FAQ', url: 'https://somnath.org/faq/', purpose: 'यात्री निर्देश' },
    { label: 'OpenStreetMap', url: 'https://www.openstreetmap.org/way/120383261', purpose: 'मंदिर का मानचित्र स्थान' },
  ] },
  { slug: 'kashi', name: 'काशी विश्वनाथ', region: 'उत्तर प्रदेश · वाराणसी', intro: 'काशी की धार्मिक परंपरा और मंदिर की कहानी को अलग-अलग परतों में समझें।', chapters: [
    { slug: 'parichay', title: 'काशी का परिचय', summary: 'शहर, नदी और मंदिर', panels: [
      { kind: 'स्थान', title: 'वाराणसी', text: 'काशी विश्वनाथ मंदिर वाराणसी में है। शहर और गंगा का संबंध इस स्थान को समझने का महत्वपूर्ण संदर्भ है।', scene: 'city' },
      { kind: 'मान्यता', title: 'विश्वनाथ', text: 'शिव को विश्वनाथ के रूप में पूजने की परंपरा इस मंदिर की धार्मिक पहचान के केंद्र में है।', scene: 'temple' },
      { kind: 'इतिहास', title: 'कथा की अगली परत', text: 'मंदिर परिसर और उसके परिवर्तन की ऐतिहासिक समयरेखा स्रोत-जाँच के बाद अगले अध्यायों में आएगी।', scene: 'city' },
    ] },
  ], guide: { location: 'वाराणसी, उत्तर प्रदेश', station: 'वाराणसी जंक्शन — स्टेशन से दूरी की पुष्टि बाकी', airport: 'लाल बहादुर शास्त्री अंतरराष्ट्रीय हवाई अड्डा — आगे का मार्ग सत्यापन के बाद', onward: ['स्थानीय परिवहन से मंदिर के वर्तमान अनुमत प्रवेश बिंदु तक पहुँचने का मार्ग सत्यापित किया जाएगा।', 'दर्शन के प्रवेश द्वार, समय और सामान संबंधी नियम ट्रस्ट के वर्तमान निर्देशों से जाँचें।'], note: 'मंदिर परिसर के पास वाहन प्रवेश बदल सकता है; अभी कोई निश्चित drop point नहीं बताया जा रहा।' }, sources: [
    { label: 'Shri Kashi Vishwanath Temple Trust FAQ', url: 'https://shrikashivishwanath.org/pdffile/FAQ_SHRI_KASHI_VISHWANTH_TEMPLE_2_0_pdf.pdf', purpose: 'यात्री और प्रवेश संबंधी निर्देश' },
    { label: 'OpenStreetMap', url: 'https://www.openstreetmap.org/way/1231838840', purpose: 'मंदिर का मानचित्र स्थान' },
  ] },
  { slug: 'kedarnath', name: 'केदारनाथ', region: 'उत्तराखंड · हिमालय', intro: 'पहाड़ों के बीच स्थित धाम की परंपरा और वहाँ तक पहुँचने का मार्ग जानें।', chapters: [
    { slug: 'parichay', title: 'हिमालय में एक धाम', summary: 'स्थान और तीर्थ की परंपरा', panels: [
      { kind: 'स्थान', title: 'पर्वतों के बीच', text: 'केदारनाथ मंदिर उत्तराखंड के हिमालयी क्षेत्र में स्थित है। इसकी यात्रा में सड़क और पैदल मार्ग अलग चरण हैं।', scene: 'mountain' },
      { kind: 'मान्यता', title: 'केदार का स्मरण', text: 'केदारनाथ शिव के ज्योतिर्लिंगों से जुड़ी धार्मिक परंपरा का हिस्सा है। कथा के प्रसंग को इतिहास से अलग पहचान के साथ प्रस्तुत किया जाएगा।', scene: 'temple' },
      { kind: 'इतिहास', title: 'स्रोतों के साथ आगे', text: 'मंदिर की ऐतिहासिक समयरेखा और मार्ग में हुए बदलावों पर विस्तृत अध्याय स्रोत-जाँच के बाद जोड़े जाएँगे।', scene: 'mountain' },
    ] },
  ], guide: { location: 'रुद्रप्रयाग ज़िला, उत्तराखंड', station: 'ऋषिकेश या हरिद्वार — उपयुक्त स्टेशन और आगे का सड़क मार्ग सत्यापन के बाद', airport: 'जॉली ग्रांट हवाई अड्डा — सड़क मार्ग का सत्यापन बाकी', onward: ['सड़क यात्रा के अंतिम अनुमत पड़ाव और वहाँ से गौरीकुंड तक की व्यवस्था आधिकारिक सूचना से जाँचनी होगी।', 'गौरीकुंड से आगे पैदल यात्रा का वर्तमान मार्ग, दूरी, पंजीकरण और मौसम संबंधी नियम सत्यापन के बाद प्रकाशित होंगे।', 'इस पैदल हिस्से को वाहन मार्ग के रूप में नहीं दिखाया जाएगा।'], note: 'पुराने map extract की लगभग 14.6 किमी horizontal line को वर्तमान तीर्थयात्रा की दूरी न मानें।' }, sources: [
    { label: 'OpenStreetMap — गौरीकुंड', url: 'https://www.openstreetmap.org/node/342108397', purpose: 'मानचित्र पर मार्ग का प्रारंभिक संदर्भ' },
    { label: 'OpenStreetMap — केदारनाथ', url: 'https://www.openstreetmap.org/way/226843462', purpose: 'मंदिर का मानचित्र स्थान' },
  ] },
];

export function getTemple(slug: string) { return temples.find(temple => temple.slug === slug); }
