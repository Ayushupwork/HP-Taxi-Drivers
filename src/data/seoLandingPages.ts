export interface SeoLandingFaq {
  q: string;
  a: string;
}

export interface SeoLandingPage {
  slug: string;
  kind: "city" | "route";
  /** Short label used in footer links */
  label: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  /** Approximate values, confirm exact figures with the driver */
  facts: { label: string; value: string }[];
  paragraphs: string[];
  faqs: SeoLandingFaq[];
}

const COMMON_HIGHLIGHTS = [
  "Verified local yellow-plate drivers",
  "Direct call or WhatsApp contact with the driver",
  "No hidden charges, no commission",
  "Fare and pickup settled directly with the driver",
];

export const SEO_HIGHLIGHTS = COMMON_HIGHLIGHTS;

export const SEO_LANDING_PAGES: SeoLandingPage[] = [
  {
    slug: "shimla-taxi",
    kind: "city",
    label: "Shimla Taxi",
    h1: "Shimla Taxi Service – Book Local Cab Drivers Directly",
    metaTitle: "Shimla Taxi Service – Local Cab Drivers",
    metaDescription:
      "Book a taxi in Shimla with verified local drivers. Call or WhatsApp directly for sightseeing, airport, railway and outstation cabs. No hidden charges.",
    keywords: ["Shimla taxi", "taxi in Shimla", "Shimla cab service", "Shimla taxi service", "taxi near me Shimla"],
    facts: [
      { label: "Base city", value: "Shimla, Himachal Pradesh" },
      { label: "Popular trips", value: "Kufri, Mashobra, Naldehra, Chail" },
      { label: "Distance to Chandigarh", value: "Approx. 115 km" },
      { label: "Typical travel time", value: "Approx. 3.5 – 4.5 hours to Chandigarh" },
    ],
    paragraphs: [
      "Shimla is the capital of Himachal Pradesh and one of the busiest hill destinations in India. Steep roads, narrow lanes and restricted zones on the Mall Road side make a local taxi driver who knows the town far more useful than a stranger with a map. Taxi Hub connects you directly with verified yellow-plate taxi drivers based in and around Shimla, so you can talk to the person who will actually drive you.",
      "Whether you need a quick pickup from the Shimla bus stand or railway station, a full-day sightseeing trip to Kufri, Mashobra and Naldehra, or an outstation cab to Chandigarh, Manali, Kalka or Delhi, you can choose a driver and vehicle that fits your group. Hatchbacks, sedans, SUVs such as Ertiga and Innova, and tempo travellers are commonly available depending on the driver.",
      "There is no middleman on Taxi Hub. You call or message the driver, describe your trip, and agree the fare, pickup time and any toll or parking charges before you start. That keeps the price transparent and avoids surprises at the end of the ride. Drivers on the platform are listed with their vehicle details so you know what to expect at pickup.",
      "Travelling in winter or the monsoon? Tell the driver your dates. Local drivers know when snowfall, landslides or road work affect the Shimla–Kalka and Shimla–Mandi highways, and can suggest the safest departure time. If you are planning a longer itinerary, ask about multi-day packages that combine Shimla with Kullu, Manali or Dharamshala.",
    ],
    faqs: [
      { q: "How do I book a taxi in Shimla on Taxi Hub?", a: "Open the driver directory, pick a verified Shimla driver and call or WhatsApp them directly. Confirm the fare, pickup point and time with the driver before the trip." },
      { q: "Are there any hidden charges for a Shimla taxi?", a: "Taxi Hub does not charge commission. Any toll, parking or waiting charges should be agreed with the driver in advance so there are no surprises." },
      { q: "Can I hire a Shimla taxi for sightseeing?", a: "Yes. Local drivers offer half-day and full-day sightseeing trips to places like Kufri, Mashobra and Naldehra. Discuss your plan and the fare directly with the driver." },
      { q: "Do Shimla taxis go to Chandigarh and Delhi?", a: "Yes. Many drivers run outstation trips from Shimla to Chandigarh, Kalka, Manali and Delhi. See the Shimla to Chandigarh taxi page for route details." },
    ],
  },
  {
    slug: "mandi-taxi",
    kind: "city",
    label: "Mandi Taxi",
    h1: "Mandi Taxi Service – Verified Local Cabs in Mandi, HP",
    metaTitle: "Mandi Taxi Service – Verified Local Cabs",
    metaDescription:
      "Find a reliable taxi in Mandi, Himachal Pradesh. Contact verified local drivers directly for Manali, Kullu, Chandigarh and local trips. No commission.",
    keywords: ["Mandi taxi", "taxi in Mandi", "Mandi cab service", "Mandi Himachal taxi", "Mandi taxi service"],
    facts: [
      { label: "Base city", value: "Mandi, Himachal Pradesh" },
      { label: "Popular trips", value: "Manali, Kullu, Rewalsar, Prashar Lake" },
      { label: "Distance to Chandigarh", value: "Approx. 200 km" },
      { label: "Typical travel time", value: "Approx. 5 – 6 hours to Chandigarh" },
    ],
    paragraphs: [
      "Mandi sits at the crossroads of central Himachal Pradesh, where the roads from Chandigarh, Shimla, Kullu and Kangra meet along the Beas river. That makes it a natural starting point for trips to Manali, Kullu, Rewalsar, Prashar Lake and the Parashar and Barot valleys. Taxi Hub lists verified local taxi drivers in Mandi so you can book a cab straight from the source.",
      "Need an early-morning pickup for a flight from Chandigarh, a comfortable ride to Manali for a family holiday, or a local cab to a hospital or railway connection? Browse the drivers, check the vehicle type and call or WhatsApp the driver directly. You explain your plan, the driver quotes the fare, and you both agree before the trip begins.",
      "Because Taxi Hub is a directory and not a booking agent, there is no hidden service fee added on top of the fare. Toll, parking and night-halt charges are discussed openly with the driver. Local drivers also know the mountain roads in rain and snow, which matters on the Mandi–Kullu and Mandi–Bilaspur stretches.",
      "Many drivers based in Mandi return empty after dropping passengers in Chandigarh or Shimla. If you are flexible on timing, ask about one-way and return-cab options, which can be more economical. Group travellers can also ask for Innova, Ertiga or tempo traveller options for longer itineraries across Himachal.",
    ],
    faqs: [
      { q: "How can I book a taxi in Mandi?", a: "Choose a verified Mandi driver from the Taxi Hub directory and contact them by call or WhatsApp. Agree the fare and pickup details directly with the driver." },
      { q: "Is there a Mandi to Manali taxi?", a: "Yes. Mandi to Manali is a popular route and many local drivers run it daily. Ask for the current fare and vehicle options when you contact them." },
      { q: "Does Taxi Hub charge a commission?", a: "No. Taxi Hub connects passengers directly with drivers and does not add a commission or hidden fee to your fare." },
      { q: "Can I get a one-way taxi from Mandi?", a: "Often yes. Drivers returning empty to Mandi may offer lower one-way fares. Contact them directly and ask about availability on your travel date." },
    ],
  },
  {
    slug: "bilaspur-taxi",
    kind: "city",
    label: "Bilaspur Taxi",
    h1: "Bilaspur Taxi Service – Local Cabs in Bilaspur, Himachal",
    metaTitle: "Bilaspur Taxi Service – Local HP Cabs",
    metaDescription:
      "Book a taxi in Bilaspur, Himachal Pradesh. Verified local drivers for AIIMS Bilaspur, Chandigarh, Shimla and Manali trips. Call directly, no commission.",
    keywords: ["Bilaspur taxi", "taxi in Bilaspur HP", "Bilaspur Himachal cab", "AIIMS Bilaspur taxi", "Bilaspur taxi service"],
    facts: [
      { label: "Base city", value: "Bilaspur, Himachal Pradesh" },
      { label: "Popular trips", value: "AIIMS Bilaspur, Govind Sagar, Naina Devi, Chandigarh" },
      { label: "Distance to Chandigarh", value: "Approx. 110 km" },
      { label: "Typical travel time", value: "Approx. 3 – 3.5 hours to Chandigarh" },
    ],
    paragraphs: [
      "Bilaspur, on the banks of the Govind Sagar reservoir, is the gateway to central Himachal for travellers coming from Punjab and Chandigarh. It is also home to AIIMS Bilaspur, which means patients and families regularly need dependable transport at short notice. Taxi Hub helps you find verified local taxi drivers in Bilaspur who you can contact directly.",
      "Common trips include Bilaspur to Chandigarh and the airport, Bilaspur to Shimla, Bilaspur to Mandi and Manali, and pilgrimage runs to Naina Devi, Jwalamukhi and Chintpurni. Local drivers know the roads through Kiratpur, Swarghat and Ghumarwin and can advise on timing, especially during the festival rush and winter fog.",
      "You speak to the driver yourself, describe your requirement and agree the fare before you travel. Taxi Hub does not take a commission and does not add hidden charges. Any toll, waiting or night charges are discussed upfront, which is especially helpful for hospital visits where waiting time is hard to predict.",
      "For planned trips, contact the driver a day ahead so the right vehicle is available. Sedans suit most solo and family trips, while SUVs and tempo travellers are better for larger groups or when you are carrying extra luggage or medical equipment.",
    ],
    faqs: [
      { q: "Is there a taxi service for AIIMS Bilaspur?", a: "Yes. Several local drivers regularly serve AIIMS Bilaspur and can be contacted directly for pickups, drops and waiting. Confirm the charges with the driver in advance." },
      { q: "How far is Bilaspur from Chandigarh by taxi?", a: "It is approximately 110 km and usually takes around 3 to 3.5 hours depending on traffic and road conditions. Confirm the timing with your driver." },
      { q: "How do I contact a Bilaspur taxi driver?", a: "Select a verified driver on Taxi Hub and use the call or WhatsApp button to speak to them directly." },
      { q: "Are there extra charges on Taxi Hub?", a: "No. There is no platform commission. Fare, toll and waiting charges are agreed directly between you and the driver." },
    ],
  },
  {
    slug: "manali-taxi",
    kind: "city",
    label: "Manali Taxi",
    h1: "Manali Taxi Service – Book Local Cab Drivers in Manali",
    metaTitle: "Manali Taxi Service – Local Cab Drivers",
    metaDescription:
      "Book a taxi or cab in Manali. Verified local drivers for Rohtang, Solang, Kasol and Chandigarh trips. Call or WhatsApp directly. No hidden charges.",
    keywords: ["Manali taxi", "Manali cab", "taxi in Manali", "Manali cab service", "Manali taxi service"],
    facts: [
      { label: "Base city", value: "Manali, Himachal Pradesh" },
      { label: "Popular trips", value: "Solang Valley, Atal Tunnel, Kasol, Naggar" },
      { label: "Distance to Chandigarh", value: "Approx. 310 km" },
      { label: "Typical travel time", value: "Approx. 8 – 9 hours to Chandigarh" },
    ],
    paragraphs: [
      "Manali is one of India's most visited hill stations, and getting around the valley is easiest with a local taxi. From the old town and Hadimba Temple to Solang Valley, the Atal Tunnel and the villages of Naggar and Kasol, distances are short but the roads are steep and busy in peak season. Taxi Hub lists verified local taxi drivers in Manali so you can contact them directly.",
      "Many travellers arrive by overnight bus or via Chandigarh and Bhuntar airport and need a reliable pickup. Others want a full-day sightseeing cab or a multi-day trip across Kullu, Lahaul and Spiti. Talk to the driver, share your dates and group size, and agree the fare and itinerary before you go. Hatchbacks, sedans, Innova Crysta, Ertiga and tempo travellers are commonly offered.",
      "Taxi Hub is a directory, not a booking agent, so there is no commission and no hidden service fee. Tolls, parking and any permit or restricted-zone charges should be discussed with the driver ahead of time. Local drivers also know which roads are open after snow or rain, and can help you plan around closures.",
      "If you are heading down to Chandigarh or Delhi after your trip, ask about one-way return options. Drivers who return to Manali empty may offer better fares, and early-morning departures generally avoid the worst of the highway traffic near Mandi and Kullu.",
    ],
    faqs: [
      { q: "How do I book a cab in Manali?", a: "Pick a verified driver from the Taxi Hub directory and call or WhatsApp them to confirm availability, vehicle type and fare." },
      { q: "Can I hire a Manali taxi for Solang Valley or Atal Tunnel?", a: "Yes. Local drivers offer point-to-point and full-day sightseeing trips. Agree the route and fare with the driver beforehand." },
      { q: "How long is the drive from Manali to Chandigarh?", a: "It is roughly 310 km and usually takes 8 to 9 hours depending on traffic and weather. Confirm the timing with your driver." },
      { q: "Is there any commission on Taxi Hub?", a: "No. Taxi Hub does not charge commission. You pay the fare agreed directly with the driver." },
    ],
  },
  {
    slug: "shimla-to-chandigarh-taxi",
    kind: "route",
    label: "Shimla to Chandigarh Taxi",
    h1: "Shimla to Chandigarh Taxi – One-Way & Round-Trip Cabs",
    metaTitle: "Shimla to Chandigarh Taxi – One Way Cab",
    metaDescription:
      "Book a Shimla to Chandigarh taxi with verified local drivers. One-way and round-trip cabs to Chandigarh city and airport. Direct call, no hidden charges.",
    keywords: ["Shimla to Chandigarh taxi", "Shimla to Chandigarh cab", "one way taxi Shimla to Chandigarh", "Shimla to Chandigarh airport taxi"],
    facts: [
      { label: "Route", value: "Shimla → Kalka → Chandigarh" },
      { label: "Estimated distance", value: "Approx. 115 km" },
      { label: "Estimated travel time", value: "Approx. 3.5 – 4.5 hours" },
      { label: "Trip type", value: "One-way, round trip, airport drop" },
    ],
    paragraphs: [
      "The Shimla to Chandigarh route is one of the most travelled taxi routes in Himachal Pradesh. The road drops from the hills through Solan and Kalka before reaching the plains near Zirakpur and Chandigarh. It is used daily by tourists heading to the Chandigarh airport, railway station and ISBT, and by families travelling between Himachal and Punjab, Haryana and Delhi.",
      "Taxi Hub lists verified local drivers who run this route regularly. You can contact them directly by call or WhatsApp, share your pickup point in Shimla, your drop in Chandigarh, Mohali or the airport, and agree the fare upfront. Drivers offer hatchbacks, sedans, SUVs and tempo travellers depending on your group size and luggage.",
      "Travel time depends heavily on traffic around Parwanoo, Kalka and Zirakpur, and on weather during the winter and monsoon months. If you have a flight, plan to leave Shimla at least five to six hours before departure so you are not caught in a jam or a temporary road closure. Ask the driver about the best time to start.",
      "Because there is no commission or booking fee on Taxi Hub, the fare you agree is the fare you pay, along with any toll or parking charges you settle in advance. You can also ask about return cabs going back to Shimla, which are sometimes available at a lower one-way rate.",
    ],
    faqs: [
      { q: "How far is Shimla from Chandigarh by taxi?", a: "The distance is approximately 115 km and the drive usually takes 3.5 to 4.5 hours, depending on traffic and weather." },
      { q: "Can I book a one-way taxi from Shimla to Chandigarh?", a: "Yes. Many drivers offer one-way drops as well as round trips. Contact the driver directly to confirm availability and fare." },
      { q: "Is a Shimla to Chandigarh airport taxi available?", a: "Yes. Drivers regularly do airport drops. Leave plenty of buffer time before your flight and discuss the pickup time with the driver." },
      { q: "Are toll charges included in the fare?", a: "That depends on what you agree with the driver. Always confirm whether toll and parking are included before the trip starts." },
    ],
  },
  {
    slug: "mandi-to-chandigarh-taxi",
    kind: "route",
    label: "Mandi to Chandigarh Taxi",
    h1: "Mandi to Chandigarh Taxi – Reliable One-Way & Return Cabs",
    metaTitle: "Mandi to Chandigarh Taxi – One Way Cab",
    metaDescription:
      "Book a Mandi to Chandigarh taxi with verified local drivers. One-way, round-trip and airport cabs. Call or WhatsApp directly. No commission, no hidden charges.",
    keywords: ["Mandi to Chandigarh taxi", "Mandi to Chandigarh cab", "one way taxi Mandi to Chandigarh", "Mandi to Chandigarh airport taxi"],
    facts: [
      { label: "Route", value: "Mandi → Bilaspur → Kiratpur → Chandigarh" },
      { label: "Estimated distance", value: "Approx. 200 km" },
      { label: "Estimated travel time", value: "Approx. 5 – 6 hours" },
      { label: "Trip type", value: "One-way, round trip, airport drop" },
    ],
    paragraphs: [
      "Mandi to Chandigarh is a long but scenic drive that follows the Sutlej and Beas valleys, passing through Sundernagar, Bilaspur, Swarghat and Kiratpur Sahib before joining the plains. It is a key route for people travelling between central Himachal and the Chandigarh airport, railway station and hospitals such as PGI.",
      "Taxi Hub connects you with verified local drivers who make this trip regularly. You can contact them directly by call or WhatsApp, share your pickup point in Mandi or nearby towns, and agree the fare, timing and vehicle type before you travel. Sedans and SUVs are popular for families, while tempo travellers suit larger groups.",
      "Plan your departure with the road in mind. Rain can slow traffic on the Swarghat stretch, and winter fog can reduce visibility in the early morning near the plains. For flights, leave early and build in a generous buffer. Local drivers can advise you on the best departure time for your specific schedule.",
      "Since Taxi Hub does not take commission, you deal only with the driver. Discuss toll, parking and waiting charges in advance. Many Mandi drivers come back empty from Chandigarh, so ask about one-way and return-cab options, which can reduce the cost of travel in one direction.",
    ],
    faqs: [
      { q: "What is the distance from Mandi to Chandigarh?", a: "It is approximately 200 km, and the journey typically takes 5 to 6 hours depending on traffic and weather." },
      { q: "Can I get a taxi from Mandi to Chandigarh airport?", a: "Yes. Local drivers regularly do airport trips. Share your flight time and agree the pickup time and fare with the driver." },
      { q: "Do drivers offer one-way fares on this route?", a: "Often yes, especially when a driver is returning to Mandi empty. Contact the driver and ask about availability." },
      { q: "How do I pay for the taxi?", a: "Payment terms are agreed directly with the driver. Taxi Hub does not handle payments or add a commission." },
    ],
  },
];

export function getSeoLandingPage(slug: string): SeoLandingPage | undefined {
  return SEO_LANDING_PAGES.find((p) => p.slug === slug);
}
