export interface FaqItem {
  id: string;
  tag: {
    en: string;
    hi: string;
  };
  question: {
    en: string;
    hi: string;
  };
  answer: {
    en: string;
    hi: string;
  };
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "free-for-drivers",
    tag: {
      en: "For Drivers",
      hi: "ड्राइवर भाइयों के लिए",
    },
    question: {
      en: "Is HP Taxi Hub free for taxi drivers to join?",
      hi: "क्या एचपी टैक्सी हब पर ड्राइवर रजिस्ट्रेशन नि:शुल्क है?",
    },
    answer: {
      en: "Yes! Driver registration and directory listing are currently free to join under our limited-time introductory launch offer so Himachal Pradesh taxi drivers can list their verified yellow-plate vehicles and receive direct passenger calls with 0% commission. Future listing fees or optional subscription plans may be introduced later with prior notice.",
      hi: "हाँ! सीमित समय के शुरुआती लॉन्च ऑफ़र के तहत अभी हिमाचल प्रदेश के टैक्सी ड्राइवर भाइयों के लिए रजिस्ट्रेशन और लिस्टिंग नि:शुल्क है, ताकि वे 0% कमीशन पर सीधे सवारी के कॉल पा सकें। भविष्य में प्लेटफ़ॉर्म संचालन के लिए लिस्टिंग शुल्क या सब्सक्रिप्शन प्लान पूर्व सूचना के साथ लागू किए जा सकते हैं।",
    },
  },
  {
    id: "zero-commission",
    tag: {
      en: "0% Commission",
      hi: "0% कमीशन",
    },
    question: {
      en: "Is there any booking commission?",
      hi: "क्या कोई बुकिंग कमीशन है?",
    },
    answer: {
      en: "No — 0% commission. Riders call or WhatsApp drivers directly from their profile card and decide the trip fare mutually with zero middlemen or hidden app charges.",
      hi: "नहीं — यहाँ 0% कमीशन है। सवारी सीधे ड्राइवर के नंबर पर कॉल या व्हाट्सएप करती है और आपसी बातचीत से सीधा किराया तय होता है, बीच में कोई एजेंट या ऐप शुल्क नहीं है।",
    },
  },
  {
    id: "daily-cabs",
    tag: {
      en: "Daily Cabs",
      hi: "डेली कैब्स",
    },
    question: {
      en: "What is Daily Cabs?",
      hi: "डेली कैब्स का क्या मतलब है?",
    },
    answer: {
      en: "Drivers returning empty from trips (such as Delhi, Chandigarh, Manali, Shimla, or Dharamshala) can list their available seats in Daily Cabs so passengers travelling along the same route can connect directly and travel comfortably.",
      hi: "जब कोई टैक्सी दिल्ली, चंडीगढ़, मनाली, शिमला या किसी अन्य शहर में सवारी छोड़कर खाली वापस अपने शहर लौट रही होती है, तो ड्राइवर अपनी उपलब्ध सीटों की जानकारी डेली कैब्स में लिस्ट कर सकते हैं ताकि उसी रास्ते के यात्री आराम से सफ़र कर सकें।",
    },
  },
  {
    id: "how-to-add-taxi",
    tag: {
      en: "Quick Setup",
      hi: "आसान रजिस्ट्रेशन",
    },
    question: {
      en: "How do I add my taxi?",
      hi: "मैं अपनी गाड़ी कैसे जोड़ूँ?",
    },
    answer: {
      en: "Sign up for a driver account during our free introductory launch offer, enter your full name, phone/WhatsApp number, location, and vehicle details, and upload just 1 profile photo plus 1 clear front photo of your yellow-plate taxi.",
      hi: "सीमित समय के लॉन्च ऑफ़र के तहत अपना ड्राइवर अकाउंट बनाएं, अपना नाम, फ़ोन व व्हाट्सएप नंबर, शहर/ज़िला और गाड़ी की जानकारी भरें, तथा केवल 1 अपनी प्रोफ़ाइल फ़ोटो और 1 पीली नंबर प्लेट दिखती हुई गाड़ी की सामने की साफ़ फ़ोटो अपलोड करें।",
    },
  },
  {
    id: "passenger-verification",
    tag: {
      en: "For Passengers",
      hi: "यात्रियों के लिए",
    },
    question: {
      en: "How do passengers verify a taxi?",
      hi: "सवारी टैक्सी की जाँच कैसे करे?",
    },
    answer: {
      en: "Check the verified yellow commercial number plate badge and inspect the real car front photo on the driver's profile page, then confirm pickup timing and route details directly on a phone call.",
      hi: "ड्राइवर के प्रोफ़ाइल पेज पर सत्यापित पीली कमर्शियल नंबर प्लेट बैज और गाड़ी की असली सामने की फ़ोटो जांचें, और सीधे फ़ोन कॉल पर पिकअप समय व रूट की पूरी जानकारी पक्की कर लें।",
    },
  },
];
