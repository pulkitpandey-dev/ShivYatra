import { additionalChapters } from './story-chapters.ts';

export type StoryKind = 'मान्यता' | 'इतिहास' | 'स्थान';
export type StoryPanel = { kind: StoryKind; title: string; text: string; scene: 'sea' | 'city' | 'mountain' | 'temple' };
export type Source = { label: string; url: string; purpose: string };
export type Chapter = { slug: string; title: string; summary: string; panels: StoryPanel[]; sources?: Source[] };
export type Temple = { slug: 'somnath' | 'kashi' | 'kedarnath'; name: string; region: string; intro: string; chapters: Chapter[]; guide: { location: string; station: string; airport: string; stationPlace: string; airportPlace: string; destinationPlace: string; onward: string[]; note: string }; sources: Source[] };

export const temples: Temple[] = [
  { slug: 'somnath', name: 'सोमनाथ', region: 'गुजरात · अरब सागर का तट', intro: 'समुद्र किनारे बसे मंदिर की मान्यताओं और उसके लंबे इतिहास को पढ़ें।', chapters: [
    { slug: 'parichay', title: 'समुद्र के किनारे', summary: 'मंदिर और उसके स्थान से परिचय', panels: [
      { kind: 'स्थान', title: 'एक समुद्री किनारा', text: 'सोमनाथ मंदिर गुजरात के तट पर है। इस कथा की शुरुआत मंदिर के स्थान और आसपास के परिदृश्य से होती है।', scene: 'sea' },
      { kind: 'मान्यता', title: 'ज्योतिर्लिंग की परंपरा', text: 'भक्तों की परंपरा में सोमनाथ शिव के ज्योतिर्लिंगों में गिना जाता है। यह धार्मिक आस्था का कथन है।', scene: 'temple' },
      { kind: 'इतिहास', title: 'इतिहास की ओर', text: 'मंदिर के इतिहास में निर्माण और पुनर्निर्माण के कई प्रसंग आते हैं। आगे के अध्यायों में परंपरा और दर्ज घटनाओं को अलग पढ़ें।', scene: 'sea' },
    ] },
  ], guide: { location: 'प्रभास पाटन, गुजरात', station: 'सोमनाथ टर्मिनस लगभग 2.5 किमी और वेरावल जंक्शन लगभग 7 किमी — Wikipedia के स्थान विवरण के अनुसार; चुनी गई ट्रेन का वास्तविक स्टेशन जाँचें।', airport: 'केशोद और दीव एयरपोर्ट आसपास के विकल्प हैं; उड़ान उपलब्धता और सड़क मार्ग यात्रा से पहले जाँचें।', stationPlace: 'Somnath railway station Gujarat', airportPlace: 'Keshod Airport', destinationPlace: 'Somnath Temple Prabhas Patan', onward: ['अपने आगमन स्टेशन से स्थानीय ऑटो या टैक्सी द्वारा मंदिर के वर्तमान अनुमत पहुँच बिंदु तक जाएँ।', 'पैदल प्रवेश से पहले जूते और इलेक्ट्रॉनिक सामान संबंधी निर्देश Somnath Trust FAQ पर देखें।'], note: 'स्टेशन की ये अनुमानित दूरियाँ यात्रा मार्ग, प्रवेश बिंदु और सड़क की स्थिति के अनुसार बदल सकती हैं।' }, sources: [
    { label: 'Shree Somnath Trust', url: 'https://somnath.org/somnath-darshan/', purpose: 'मंदिर और स्थान का परिचय' },
    { label: 'Somnath Trust FAQ', url: 'https://somnath.org/faq/', purpose: 'यात्री निर्देश' },
    { label: 'OpenStreetMap', url: 'https://www.openstreetmap.org/way/120383261', purpose: 'मंदिर का मानचित्र स्थान' },
    { label: 'Wikipedia — Somnath Temple', url: 'https://en.wikipedia.org/wiki/Somnath_Temple', purpose: 'स्टेशन की अनुमानित दूरी का cross-check' },
  ] },
  { slug: 'kashi', name: 'काशी विश्वनाथ', region: 'उत्तर प्रदेश · वाराणसी', intro: 'काशी की धार्मिक परंपरा और मंदिर की कहानी को अलग-अलग परतों में समझें।', chapters: [
    { slug: 'parichay', title: 'काशी का परिचय', summary: 'शहर, नदी और मंदिर', panels: [
      { kind: 'स्थान', title: 'वाराणसी', text: 'काशी विश्वनाथ मंदिर वाराणसी में है। शहर और गंगा का संबंध इस स्थान को समझने का महत्वपूर्ण संदर्भ है।', scene: 'city' },
      { kind: 'मान्यता', title: 'विश्वनाथ', text: 'शिव को विश्वनाथ के रूप में पूजने की परंपरा इस मंदिर की धार्मिक पहचान के केंद्र में है।', scene: 'temple' },
      { kind: 'इतिहास', title: 'कथा की अगली परत', text: 'मंदिर परिसर के बदलते रूप की ऐतिहासिक समयरेखा अगले अध्यायों में पढ़ें।', scene: 'city' },
    ] },
  ], guide: { location: 'वाराणसी, उत्तर प्रदेश', station: 'वाराणसी जंक्शन (कैंट) शहर का प्रमुख रेलवे स्टेशन है। मंदिर तक की सड़क दूरी आपके प्रवेश द्वार और वर्तमान वाहन व्यवस्था पर निर्भर है।', airport: 'लाल बहादुर शास्त्री अंतरराष्ट्रीय हवाई अड्डे से शहर की ओर सड़क यात्रा करें। मंदिर तक अंतिम पहुँच के लिए वर्तमान प्रवेश द्वार जाँचें।', stationPlace: 'Varanasi Junction railway station', airportPlace: 'Lal Bahadur Shastri International Airport Varanasi', destinationPlace: 'Shri Kashi Vishwanath Temple Varanasi', onward: ['स्टेशन या एयरपोर्ट से स्थानीय ऑटो/टैक्सी लेकर मंदिर के उस दिन अनुमत पहुँच बिंदु तक जाएँ।', 'वहाँ से चिह्नित पैदल मार्ग और Trust के प्रवेश निर्देशों का पालन करें।', 'फोन और अन्य इलेक्ट्रॉनिक सामान पर Trust के प्रतिबंध तथा उपलब्ध lockers की जानकारी पहले देख लें।'], note: 'जिला प्रशासन स्टेशन का नाम देता है, मंदिर तक निश्चित दूरी नहीं। बिना पुष्टि के कोई किलोमीटर संख्या नहीं दिखाई गई है।' }, sources: [
    { label: 'Shri Kashi Vishwanath Temple Trust FAQ', url: 'https://shrikashivishwanath.org/pdffile/FAQ_SHRI_KASHI_VISHWANTH_TEMPLE_2_0_pdf.pdf', purpose: 'यात्री और प्रवेश संबंधी निर्देश' },
    { label: 'वाराणसी जिला प्रशासन', url: 'https://varanasi.nic.in/tourist-place/shri-kashi-vishwanath-temple/', purpose: 'रेल और हवाई पहुँच का परिचय' },
    { label: 'OpenStreetMap', url: 'https://www.openstreetmap.org/way/1231838840', purpose: 'मंदिर का मानचित्र स्थान' },
  ] },
  { slug: 'kedarnath', name: 'केदारनाथ', region: 'उत्तराखंड · हिमालय', intro: 'पहाड़ों के बीच स्थित धाम की परंपरा और वहाँ तक पहुँचने का मार्ग जानें।', chapters: [
    { slug: 'parichay', title: 'हिमालय में एक धाम', summary: 'स्थान और तीर्थ की परंपरा', panels: [
      { kind: 'स्थान', title: 'पर्वतों के बीच', text: 'केदारनाथ मंदिर उत्तराखंड के हिमालयी क्षेत्र में स्थित है। इसकी यात्रा में सड़क और पैदल मार्ग अलग चरण हैं।', scene: 'mountain' },
      { kind: 'मान्यता', title: 'केदार का स्मरण', text: 'केदारनाथ शिव के ज्योतिर्लिंगों से जुड़ी धार्मिक परंपरा का हिस्सा है। कथा के प्रसंग को इतिहास से अलग पहचान के साथ प्रस्तुत किया जाएगा।', scene: 'temple' },
      { kind: 'इतिहास', title: 'स्रोतों के साथ आगे', text: 'मंदिर की पुरानी स्मृति, 2013 की आपदा और आज की यात्रा के अलग प्रसंग आगे पढ़ें।', scene: 'mountain' },
    ] },
  ], guide: { location: 'रुद्रप्रयाग ज़िला, उत्तराखंड', station: 'Uttarakhand Tourism ऋषिकेश रेलवे स्टेशन को निकटतम विकल्प बताता है। वहाँ से गौरीकुंड तक बस या टैक्सी द्वारा सड़क यात्रा का विकल्प बताया गया है।', airport: 'Uttarakhand Tourism के अनुसार जॉली ग्रांट निकटतम एयरपोर्ट है; वहाँ से गौरीकुंड के लिए सड़क यात्रा करनी होती है।', stationPlace: 'Rishikesh railway station Uttarakhand', airportPlace: 'Jolly Grant Airport Dehradun', destinationPlace: 'Gaurikund Uttarakhand', onward: ['ऋषिकेश या जॉली ग्रांट से वर्तमान सड़क और साझा/निजी परिवहन की उपलब्धता जाँचकर गौरीकुंड पहुँचें।', 'गौरीकुंड के बाद मंदिर तक पैदल मार्ग है; कार और बाइक इस हिस्से में नहीं जातीं।', 'यात्रा पंजीकरण, मार्ग खुलने और मौसम की वर्तमान सूचना Uttarakhand Tourism के registration portal पर जाँचें।'], note: 'Uttarakhand Tourism के एक ही पेज पर गौरीकुंड से दूरी 14 और 16 किमी दोनों दी गई है; Wikipedia 17 किमी कहता है। इसलिए वर्तमान आधिकारिक यात्रा सूचना देखे बिना इसे निश्चित दूरी न मानें।' }, sources: [
    { label: 'Uttarakhand Tourism — Kedarnath', url: 'https://uttarakhandtourism.gov.in/destination/kedarnath', purpose: 'रेल, एयरपोर्ट, सड़क और पैदल मार्ग' },
    { label: 'उत्तराखंड यात्रा पंजीकरण', url: 'https://registrationandtouristcare.uk.gov.in/', purpose: 'मौजूदा यात्रा निर्देश और पंजीकरण' },
    { label: 'OpenStreetMap — गौरीकुंड', url: 'https://www.openstreetmap.org/node/342108397', purpose: 'मानचित्र पर मार्ग का प्रारंभिक संदर्भ' },
    { label: 'OpenStreetMap — केदारनाथ', url: 'https://www.openstreetmap.org/way/226843462', purpose: 'मंदिर का मानचित्र स्थान' },
  ] },
];

for (const temple of temples) temple.chapters.push(...additionalChapters[temple.slug]);

export function getTemple(slug: string) { return temples.find(temple => temple.slug === slug); }
