"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type Language = "en" | "hi";

const translations = {
  en: {
    topBar: {
      prefix: "For any inquiry, please contact Ayush Thakur —",
      phone: "+91-8219743301",
      phoneHref: "tel:+918219743301",
    },
    nav: {
      brandName: "HP Taxi Hub",
      brandTagline: "Himachal's Direct Cab Directory",
      home: "Home",
      drivers: "Taxi Drivers",
      dailyCabs: "Daily Cabs",
      travelHelp: "Travel Help",
      blog: "Blog",
      about: "About",
      contact: "Contact Us",
      cta: "Create Account for Taxi Driver",
      freeBadge: "LAUNCH OFFER",
      toggleMenuAria: "Toggle navigation menu",
    },
    hero: {
      badge: "Himachal's Own Direct Taxi Directory",
      titleLine1: "No Commission.",
      titleHighlight: "Direct Rides, Direct Earnings!",
      subtitle:
        "Built exclusively for Himachal Pradesh taxi drivers — currently free to join under our introductory launch offer. List your yellow-plate taxi here and get direct Call & WhatsApp inquiries.",
      primaryCta: "+ Add Your Taxi (Free)",
      secondaryCta: "Find a Taxi",
      searchPlaceholder: "Enter town, village, or district (e.g., Sarkaghat, Manali...)",
      searchBtn: "Find Drivers",
      popularLabel: "Quick districts:",
      popularCities: [
        { label: "Sarkaghat", query: "Sarkaghat" },
        { label: "Mandi", query: "Mandi" },
        { label: "Dharamshala", query: "Dharamshala" },
        { label: "Manali", query: "Manali" },
        { label: "Shimla", query: "Shimla" },
      ],
      stats: [
        { value: "12 Districts", label: "Full Himachal Coverage" },
        { value: "0% Commission", label: "Direct Fare With Driver" },
        { value: "24/7 Access", label: "Instant Call & WhatsApp" },
      ],
    },
    about: {
      eyebrow: "Built for Himachal Pradesh",
      title: "Who We Are",
      leadTitle: "Connecting Every Himachal Village & Town Directly With Trusted Local Taxi Owners",
      desc: "HP Taxi Hub (taxihub.in) connects residents, families, hospital commuters, and tourists directly with verified local taxi owners across every corner of Himachal Pradesh — eliminating booking agents and extra fees.",
      subNote: "Built in Himachal, for the people and hardworking taxi drivers of Devbhoomi.",
      trustStats: [
        { value: "12 Districts", label: "Complete Himachal Coverage" },
        { value: "Direct Call", label: "Talk Straight to Driver" },
        { value: "0% Commission", label: "No Middlemen or App Fees" },
        { value: "Hindi & English", label: "1-Tap Bilingual Directory" },
      ],
      roadStops: ["Mandi", "Kullu • Manali", "Kangra • Dharamshala", "Shimla"],
      cards: [
        {
          num: "01",
          badge: "All 12 Districts",
          title: "All Himachal Coverage",
          desc: "From local village pickups in Sarkaghat, Mandi, and Hamirpur to outstation drops from Shimla, Dharamshala, and Manali — find experienced hill drivers wherever you are.",
          highlight: "Villages, Towns & Airports",
        },
        {
          num: "02",
          badge: "Zero Commission",
          title: "Direct Driver Call",
          desc: "No app middlemen, no surge pricing, and no booking fees. Talk straight to the driver who owns the vehicle, discuss your route, and decide a fair price together.",
          highlight: "100% Fare Goes to Driver",
        },
        {
          num: "03",
          badge: "English & Hindi",
          title: "Easy for Everyone",
          desc: "Fast, lightweight, and effortless on any smartphone. Switch between English and Hindi in one tap and connect via direct Phone Call or WhatsApp in seconds.",
          highlight: "No Login Required for Riders",
        },
      ],
    },
    topDrivers: {
      eyebrow: "Verified Local Drivers",
      title: "Top Taxi Drivers",
      desc: "Direct phone & WhatsApp contact with verified local drivers across Himachal Pradesh — zero middlemen.",
      viewAll: "View All Drivers",
      verifiedBadge: "Verified",
      vehicleLabel: "Vehicle",
      seatsLabel: "Capacity",
      expLabel: "Experience",
      seaterSuffix: "Seater",
      experiencePrefix: "Exp:",
      yearsSuffix: "Yrs",
      yearsFullSuffix: "Years",
      tripsSuffix: "Trips",
      callBtn: "Call",
      whatsappBtn: "WhatsApp",
      viewDetailsBtn: "View Details",
      whatsappPrefill:
        "Hello, I found your taxi contact on taxihub.in and would like to inquire about a ride.",
    },
    whyJoin: {
      badge: "A Platform Built for Drivers",
      title: "Why Join HP Taxi Hub?",
      subtitle:
        "No agents, no booking commission — keep 100% of your hard-earned fare.",
      cards: [
        {
          num: "01.",
          tag: "0% Commission",
          title: "Zero Commission Cut",
          desc: "No 20–30% cut like big apps. Riders call your number directly.",
        },
        {
          num: "02.",
          tag: "Direct Bookings",
          title: "Tourist & Local Rides",
          desc: "Tourists from Delhi, Chandigarh, and Punjab can book your cab directly.",
        },
        {
          num: "03.",
          tag: "Quick & Free",
          title: "Ready in 2 Minutes",
          desc: "Just add your name, photo, vehicle details, and yellow plate number — done!",
        },
      ],
    },
    founder: {
      badge: "Founder's Message",
      title: "Founder's Message",
      para1:
        "Living in Himachal Pradesh, I have seen firsthand how difficult it can be to find a reliable taxi on time in our villages and small towns. Whether it is taking a patient to the hospital in an emergency, leaving early in the morning for urgent work, or a student traveling to another district for an exam — proper transport is often hard to arrange. Most families only have one or two taxi numbers saved, and if those drivers are busy, they are left with very few options.",
      para2:
        "On the other side, I noticed a major challenge faced by our hardworking taxi drivers. Every day, hundreds of taxis are booked across Himachal and beyond, yet on the return journey, most vehicles end up coming back empty. Passengers simply don't know which taxi is already heading toward their route or returning from there. If people can easily see which cab is going where and returning when, passengers get a comfortable ride instead of waiting for a bus, and drivers earn on their return trip instead of driving back empty.",
      para3:
        "That is why I built HP Taxi Hub (taxihub.in) — so anyone in Himachal can find a nearby taxi driver's number in seconds and easily check which taxis are traveling or returning on their route. No commission, no middlemen — just direct contact with the driver.",
      name: "Ayush Thakur",
      role: "Founder, HP Taxi Hub",
      signatureLine: "— Ayush Thakur, Founder, HP Taxi Hub",
      email: "founder@taxihub.in",
      location: "Himachal Pradesh, India",
      photoCaptionName: "Ayush Thakur",
      photoCaptionRole: "Founder • taxihub.in",
      mobileCaption: "— Ayush Thakur, Founder, HP Taxi Hub",
      photoAlt: "Ayush Thakur - Founder of HP Taxi Hub",
    },
    howItWorks: {
      eyebrow: "Step-by-Step Guide",
      title: "How It Works",
      desc: "Book your local Himachal taxi in under 30 seconds — no app install, no account required, and zero commission.",
      stepPrefix: "STEP",
      visual1Label: "Search Himachal Town or District",
      visual1Input: "Sarkaghat, Mandi",
      visual1Tag1: "Sarkaghat • 14 Cabs",
      visual1Tag2: "Mandi • 28 Cabs",
      visual1Tag3: "Manali • 35 Cabs",
      visual2Header: "Compare Verified Profiles",
      visual2Driver1: "Rajesh Thakur • Sarkaghat",
      visual2Car1: "Swift Dzire • 4 Seater • 8 Yrs",
      visual2Driver2: "Vikram Sharma • Ner Chowk",
      visual2Car2: "Innova Crysta • 7 Seater • 10 Yrs",
      visual2Selected: "Top Match",
      visual3Status: "Connected Directly to Driver",
      visual3ZeroFee: "0% Commission • Direct Fare",
      visual3From: "Pickup",
      visual3To: "Destination",
      ctaBtn: "Explore All Himachal Drivers",
      steps: [
        {
          num: "01",
          title: "Search Your Area",
          desc: "Type your village, town, or district name — like Sarkaghat, Mandi, Dharamshala, Manali, or Shimla. Instantly view local drivers who actually live and operate in your region.",
          points: [
            "Covers all 12 districts of Himachal Pradesh",
            "Instant town & district autocomplete suggestions",
          ],
        },
        {
          num: "02",
          title: "Choose Your Driver",
          desc: "Review real vehicle details before you call — check whether you need a 4-seater sedan or a 7-seater Innova/Ertiga for family luggage, along with yellow commercial plate details, hill experience, and live availability.",
          points: [
            "Clear vehicle model, seating capacity & commercial yellow plate",
            "Verified badge, real car photos & years of mountain driving",
          ],
        },
        {
          num: "03",
          title: "Call & Travel Directly",
          desc: "Tap Call or WhatsApp on the driver's card to speak straight with the vehicle owner. Confirm your pickup timing and fare transparently with zero middlemen — and enjoy a safe journey!",
          points: [
            "One-tap Direct Phone Call & WhatsApp chat",
            "Zero booking fee, zero agent cut, 100% transparent",
          ],
        },
      ],
    },
    scrollTaxi: {
      ariaLabel: "Scroll progress taxi indicator",
    },
    footer: {
      brandName: "HP Taxi Hub",
      desc: "Himachal Pradesh's trusted directory for direct local taxi contacts across villages and towns. Zero middlemen, 100% direct connection.",
      quickLinksTitle: "Quick Links",
      legalInfoTitle: "Legal & Info",
      home: "Home",
      drivers: "Taxi Drivers",
      dailyCabs: "Daily Cabs",
      travelHelp: "Travel Help",
      blog: "Blog",
      faq: "FAQ",
      terms: "Terms & Conditions",
      privacy: "Privacy Policy",
      contactTitle: "Contact Us",
      location: "Himachal Pradesh, India",
      rights: "All Rights Reserved © 2027 HP Taxi Hub",
      designedByPrefix: "Website is designed and developed by",
      authorName: "Ayush Thakur",
      mobileLabel: "Mobile",
    },
    driversPage: {
      badge: "Himachal Driver Directory",
      title: "All Verified Himachal Taxi Drivers",
      subtitle:
        "Browse verified local taxi operators across all 12 districts of Himachal Pradesh or create your driver profile (currently free to join under our launch offer) to connect directly with passengers.",
      searchLabel: "Search Driver, Town, or Vehicle",
      filterPlaceholder: "Search by driver name, village, town, or vehicle...",
      districtFilterLabel: "Select District",
      allDistrictsOption: "All Districts",
      clearFiltersBtn: "Clear Filters",
      showingCountPrefix: "Showing",
      showingCountSuffix: "verified drivers",
      registerToggleBtn: "Create Driver Account (FREE)",
      closeRegisterBtn: "Close Registration Form",
      noResultsTitle: "No Drivers Found",
      noResults:
        "No drivers matched your selected district or search query. Try choosing All Districts or searching another village, town, or vehicle.",
      clearSearch: "Reset Filters",
      loading: "Loading drivers...",
      registerCardTitle: "Create Your Taxi Driver Account (Launch Offer)",
      registerCardDesc:
        "Join Himachal Pradesh's fastest-growing local taxi directory for free. Fill in your details below so passengers in your area can call or WhatsApp you directly.",
      nameLabel: "Full Name",
      namePlaceholder: "e.g., Kuldeep Thakur",
      phoneLabel: "Mobile / WhatsApp Number",
      phonePlaceholder: "10-digit mobile number",
      townLabel: "Village / Town / Tehsil",
      townPlaceholder: "e.g., Simbal Kothi, Sarkaghat",
      districtLabel: "District",
      districtPlaceholder: "Select your district",
      vehicleLabel: "Vehicle Model & Seats",
      vehiclePlaceholder: "e.g., Maruti Ertiga (6 Seater)",
      submitBtn: "Submit Driver Profile",
      submittedMsg:
        "Thank you! Your driver profile request has been recorded under our introductory launch offer. Our verification team will review and list your number shortly.",
    },
    driverDetail: {
      backToDrivers: "Back to All Taxi Drivers",
      notFoundTitle: "Driver Profile Not Found",
      notFoundDesc:
        "We couldn't find the driver profile you were looking for. Browse all verified Himachal drivers below.",
      browseAllBtn: "Browse All Drivers",
      verifiedOperator: "Verified HP Taxi Operator",
      yellowPlateBadgeTag: "Commercial Yellow Plate",
      locationPillLabel: "Location:",
      galleryEyebrow: "Verified Taxi Inspection",
      galleryHeading: "Vehicle Front Photo",
      gallerySubtitle:
        "Inspect the real commercial taxi and clear yellow number plate before you call.",
      photoFrontLabel: "Front View",
      tapToZoomLabel: "Click to Zoom",
      closeModalLabel: "Close photo preview",
      aboutHeading: "About the Driver",
      verifiedStatusLabel: "Commercial Status",
      verifiedStatusValue: "Verified Yellow-Plate Taxi",
      primaryBaseLabel: "Operating Base",
      unionLabel: "Taxi Union",
      vehicleInfoHeading: "Vehicle & Comfort Details",
      vehicleModelLabel: "Vehicle Model",
      vehicleNoLabel: "Yellow Plate No.",
      seatingLabel: "Seating Capacity",
      experienceLabel: "Hill Driving Experience",
      languagesLabel: "Languages Spoken",
      comfortPointPlatePrefix: "Verified Yellow-Plate Commercial Taxi",
      comfortPointCabinSuffix: "Capacity & Clean Spacious Cabin",
      comfortPointHillPrefix: "Experienced Himachal Hill Driver",
      comfortPointTrips:
        "Ideal for Local, Family, Hospital, Airport & Outstation Trips",
      directContactBadge: "0% Commission • Direct Owner Contact",
      directContactHeading: "Direct Booking — 0% Commission",
      directContactDesc:
        "No middlemen and no hidden app charges. 100% of your fare goes directly to the driver — call or WhatsApp now to confirm availability and fare.",
      safetyHeading: "Quick Safety & Trust Tips",
      safetyTip1:
        "Confirm your pickup point, travel timing, and total fare directly with the driver on call.",
      safetyTip2Prefix: "Verify the yellow commercial number plate",
      safetyTip2Suffix: "when your taxi arrives.",
      safetyTip3:
        "Always speak directly with the registered driver — zero agents or middlemen.",
      callNowBtn: "Call Driver",
      whatsappNowBtn: "Chat on WhatsApp",
    },
    privacyPage: {
      badge: "Legal & Trust",
      title: "Privacy Policy",
      updated: "Last Updated: December 2026 • HP Taxi Hub (taxihub.in)",
      intro:
        "HP Taxi Hub (taxihub.in) respects the privacy of both passengers and independent yellow-plate taxi drivers across Himachal Pradesh. This Privacy Policy explains what information we collect, how it is displayed, and how you can manage or delete your data.",
      sections: [
        {
          heading: "1. What Data We Collect & Why",
          body: "For taxi operators who voluntarily register a listing, we collect business-relevant profile details including full name, phone/WhatsApp number, vehicle model, seating capacity, commercial yellow-plate number, base town/district, years of experience, optional union name, and uploaded profile/vehicle photos. For passengers who submit a Contact Us or Request Cab inquiry, we collect the name, phone/WhatsApp number, optional email, and trip message you provide so we can respond or share your request with local drivers. We also process basic server/technical logs strictly for security, anti-abuse protection, and site reliability.",
        },
        {
          heading: "2. Direct Public Display (Driver Consent)",
          body: "By registering and submitting a taxi profile or Daily Cab listing on HP Taxi Hub, drivers explicitly consent to having their business contact number, WhatsApp link, vehicle details, yellow-plate number, town/district, and approved photos displayed publicly on taxihub.in so tourists and local passengers can call or message them directly with 0% commission.",
        },
        {
          heading: "3. No Payment or Banking Data Stored",
          body: "HP Taxi Hub does NOT process trip payments and does NOT collect, ask for, or store bank account numbers, UPI PINs, debit/credit card details, or trip payment receipts. All fare and advance settlements take place strictly and directly between the passenger and the driver.",
        },
        {
          heading: "4. Third-Party Communication & External Platforms",
          body: "Once a passenger taps 'Call' or 'WhatsApp', all subsequent phone calls, messages, location sharing, and negotiations happen directly between the passenger and the driver on third-party telecom networks or WhatsApp — completely outside HP Taxi Hub's servers, monitoring, or control. We are not responsible for the privacy practices or content of third-party apps.",
        },
        {
          heading: "5. Data Security & No Selling of User Data",
          body: "We protect stored records using HTTPS encryption, strict HTTP security headers, database Row Level Security (RLS) policies, and restricted Super Admin access. We NEVER sell, rent, or trade passenger or driver phone numbers or personal data to third-party advertisers, brokers, or telemarketers.",
        },
        {
          heading: "6. Data Retention, Correction & Deletion Rights",
          body: "Drivers can update their profile details anytime through their Driver Dashboard. Any driver or passenger may request correction or permanent deletion of their listing, photos, or inquiry data at any time via our Contact Us page (/contact), by emailing ayushupwork09@gmail.com, or by calling +91-8219743301.",
        },
      ],
    },
    termsPage: {
      badge: "Platform Guidelines & Legal Disclaimer",
      title: "Terms & Conditions",
      updated: "Last Updated: December 2026 • HP Taxi Hub (taxihub.in)",
      intro:
        "Welcome to HP Taxi Hub (taxihub.in). Please read these Terms & Conditions carefully before browsing, contacting a driver, or listing a vehicle. By using this website, you acknowledge and agree to all terms and disclaimers below.",
      sections: [
        {
          heading: "1. Platform Role — Online Intermediary & Directory Only",
          body: "HP Taxi Hub (taxihub.in) operates strictly as an online information directory and connecting medium designed to bring passengers and independent commercial yellow-plate taxi drivers together in one place. We do NOT own, operate, manage, dispatch, or employ any taxis or drivers, we do not provide transport services ourselves, and we charge 0% commission on trips.",
        },
        {
          heading: "2. No Booking Obligation & Mutual Discretion",
          body: "HP Taxi Hub does not guarantee cab availability or trip confirmation. Whether a passenger chooses to book a taxi or not is solely the passenger's independent decision, and whether a driver accepts or refuses any passenger or trip request is solely the driver's independent decision. HP Taxi Hub has zero involvement, influence, or control over booking decisions.",
        },
        {
          heading: "3. Direct Fare Negotiation & Payment Settlement",
          body: "All fare rates, advance payments, tolls, state taxes, parking charges, waiting charges, and final trip payments are negotiated and settled strictly and directly between the passenger and the driver. HP Taxi Hub is not a party to any financial transaction and does not collect, hold, guarantee, or refund any trip fare.",
        },
        {
          heading: "4. Zero Liability for Disputes, Incidents, or Journey Issues",
          body: "Any dispute, argument, delay, no-show, cancellation, overcharging, route disagreement, lost or damaged luggage, vehicle breakdown, accident, personal injury, misconduct, or inconvenience occurring before, during, or after a journey is strictly a matter between the passenger and the independent driver. HP Taxi Hub, its owner, and its team bear ZERO legal, financial, or personal liability or responsibility for any such disputes, losses, or incidents.",
        },
        {
          heading: "5. Verification & Independent Due Diligence Disclaimer",
          body: "While HP Taxi Hub performs basic manual review of submitted yellow-plate photos and contact details before publishing a directory listing, we do not continuously audit or certify every vehicle or driver. Passengers and drivers are strongly advised to independently verify valid commercial permits, driving license, insurance, vehicle condition, and exact fare terms before starting any journey.",
        },
        {
          heading: "6. Driver Conduct & Listing Removal Rights",
          body: "Drivers listing on taxihub.in must hold valid commercial driving credentials and provide accurate contact and vehicle information. HP Taxi Hub reserves the right to suspend, reject, or permanently remove any listing without prior notice if misleading details, fake plates, or repeated complaints are reported.",
        },
        {
          heading: "7. Introductory Access & Future Platform Fees",
          body: "Driver registration and directory listing on HP Taxi Hub are currently provided free of charge as an introductory launch offer. HP Taxi Hub reserves the right to introduce, modify, or discontinue listing fees, subscription plans, or paid features in the future with prior notice. Any direct ride bookings and fares remain strictly between passengers and drivers with zero commission.",
        },
      ],
    },
    dailyCabsPage: {
      badge: "Empty Return & Scheduled Intercity Cabs",
      title: "Himachal Daily Cabs",
      subtitle:
        "Find scheduled daily cabs and empty-return taxis across Himachal Pradesh, Chandigarh, and Delhi. Contact drivers directly with 0% commission.",
      fromLabel: "From Location",
      fromPlaceholder: "e.g., Sarkaghat, Mandi, Manali",
      toLabel: "To Location",
      toPlaceholder: "e.g., Chandigarh, Shimla, Delhi",
      dateLabel: "Travel Date (Optional)",
      searchBtn: "Search Cabs",
      clearBtn: "Clear",
      showingPrefix: "Showing",
      showingSuffix: "available daily cabs",
      seatsEmptySuffix: "Seats Empty",
      seatEmptySingular: "Seat Empty",
      bookedLabel: "Booked",
      totalLabel: "Total",
      driverLabel: "Driver",
      directNegotiationNote:
        "Call or WhatsApp directly to confirm seat & fare.",
      callDriverBtn: "Call Driver",
      whatsappBtn: "WhatsApp",
      driverProfileBtn: "Driver Profile",
      loadingMsg: "Loading upcoming Daily Cabs...",
      emptyTitle: "No Open Daily Cabs Found",
      emptyDesc:
        "No scheduled cabs match your route or date right now. Try clearing filters or browse our full directory of verified Himachal taxi drivers.",
      browseAllDriversBtn: "Browse All Taxi Drivers",
      driverPromptText: "Are you a taxi driver with an upcoming trip or empty return?",
      driverListCabBtn: "Add Your Vehicle as a Cab",
    },
    aboutPage: {
      bannerBadge: "Devbhoomi's Direct Taxi Network",
      bannerTitle: "About HP Taxi Hub",
      bannerSubtitle:
        "Built in Himachal Pradesh to connect every village, town, and traveler directly with trusted local taxi drivers — with zero middlemen.",
      missionEyebrow: "Why This Platform Was Built",
      missionTitle: "Solving Himachal's Everyday Taxi Problem",
      missionPara1:
        "Across Himachal Pradesh's villages and towns, finding a reliable taxi at the right moment has always depended on word of mouth. Most families only have 1 or 2 local driver phone numbers saved — and when those drivers are already out on a long trip, people end up calling friend after friend, getting passed from one busy number to another during urgent hospital visits, station drops, or family travel.",
      missionPara2:
        "taxihub.in brings verified local taxi operators across all 12 districts of Himachal Pradesh onto one simple, fast, bilingual directory. Passengers can search their village, town, or district and connect straight via Phone Call or WhatsApp — with zero commission and zero middlemen.",
      missionHighlight:
        "Free Introductory Access (Launch Offer) • Direct Call & WhatsApp • Zero Commission",
      missionCtaDrivers: "Browse Verified Drivers",
      missionCtaRegister: "Register as a Driver (FREE)",
      missionPillars: [
        {
          title: "All 12 Himachal Districts",
          desc: "Connecting villagers, town residents, patients, and tourists with local drivers from Sarkaghat and Mandi to Shimla, Kangra, Kullu, and beyond.",
        },
        {
          title: "No More Number-Hunting",
          desc: "Instead of relying on 1–2 saved contacts and endless forwarding chains, instantly view multiple verified taxi owners operating right in your area.",
        },
        {
          title: "Zero Commission & Direct Fare",
          desc: "No booking apps taking a cut and no hidden surge fees. Speak directly with the driver via Call or WhatsApp and decide a fair fare transparently.",
        },
      ],
      founderEyebrow: "Meet the Founder",
      founderSectionTitle: "The Person Behind HP Taxi Hub",
      founderName: "Ayush Thakur",
      founderRole: "Founder & Web Developer, HP Taxi Hub (taxihub.in)",
      founderExpBadge: "10+ Years Experience",
      founderPhotoAlt: "Ayush Thakur — Founder & Web Developer, HP Taxi Hub",
      founderBio:
        "Ayush Thakur is a web developer from Himachal Pradesh with 10+ years of experience building modern, reliable web applications. He created HP Taxi Hub (taxihub.in) to connect passengers and local taxi drivers across Himachal Pradesh on one simple, trusted platform.",
      currentRole: {
        heading: "Current Role",
        badge: "Present",
        title: "Project Manager & Head of Web Development Team",
        company: "Currently working in IT Company, Bengaluru",
      },
      contactHeading: "Founder Contact & Profiles",
      portfolioLabel: "My Personal Website (Portfolio)",
      addressLabel: "Address",
      editableAddress:
        "Village Simbal Kothi, Sarkaghat, Mandi, Himachal Pradesh",
    },
    contactPage: {
      bannerBadge: "Direct Support & Inquiries",
      bannerTitle: "Contact Us",
      bannerSubtitle:
        "Have a question about listing your taxi, finding a local driver, or sharing feedback? Reach out to us directly anytime.",
      detailsHeading: "Contact Information",
      detailsSubtext:
        "Connect directly with HP Taxi Hub via phone or email.",
      phoneLabel: "Phone",
      emailLabel: "Email",
      addressLabel: "Address",
      addressValue:
        "Village Simbal Kothi, Sarkaghat, Mandi, Himachal Pradesh",
      formHeading: "Send Us a Message",
      formSubtext:
        "Fill out the form below and we will get back to you shortly.",
      firstNameLabel: "First Name",
      firstNamePlaceholder: "Enter first name",
      lastNameLabel: "Last Name",
      lastNamePlaceholder: "Enter last name",
      phoneInputLabel: "Phone Number",
      phoneInputPlaceholder: "e.g., +91 98160 00000",
      whatsappLabel: "WhatsApp Number",
      whatsappOptionalTag: "(Optional)",
      whatsappPlaceholder: "e.g., +91 98160 00000",
      emailInputLabel: "Email Address",
      emailOptionalTag: "(Optional)",
      emailInputPlaceholder: "e.g., name@example.com",
      messageLabel: "Message",
      messagePlaceholder: "Write your query or message here...",
      submitBtn: "Submit Message",
      submittingBtn: "Sending Message...",
      submitErrorMsg:
        "Could not send your message right now. Please check your connection or call us directly.",
      errors: {
        firstName: "Please enter your first name.",
        lastName: "Please enter your last name.",
        phone: "Please enter a valid 10-digit phone number.",
        whatsapp: "Please enter a valid WhatsApp number.",
        email: "Please enter a valid email address.",
        message: "Please enter your message.",
      },
      thankYouTitle: "Thank You! Message Received",
      thankYouDesc:
        "Thank you! Your message has been received. We will contact you shortly.",
      sendAnotherBtn: "Send Another Message",
    },
    registerPage: {
      bannerBadge: "Free Introductory Access (Launch Offer) • 0% Commission",
      bannerTitle: "Create Taxi Driver Account (FREE)",
      bannerSubtitle:
        "Register your taxi on taxihub.in so passengers in your village, town, and district can call or WhatsApp you directly — with zero middlemen.",
      cardTitle: "Taxi Driver Profile Details",
      cardSubtitle:
        "Fill in accurate details below. Fields marked with * are mandatory for profile verification.",
      sectionBasic: "1. Driver & Vehicle Information",
      sectionLocation: "2. Primary Location & District",
      sectionContact: "3. Passenger Contact Numbers",
      sectionPhotos: "4. Required Car Front Photo (Yellow Plate)",

      fullNameLabel: "Full Name",
      fullNamePlaceholder: "e.g., Amit or Amit Kumar",

      profilePhotoLabel: "Driver Profile Picture",
      profilePhotoHelper:
        "Upload a clear, recent passport-style photo of your face so passengers can easily recognize you.",
      profilePhotoFormatsTag: "JPG, PNG or WebP • Max 5 MB",
      profileUploadBtn: "Upload Photo",
      profileChangeBtn: "Change Photo",
      profileReadyTag: "Profile Photo Selected",

      taxiNumberLabel: "Taxi / Vehicle Number",
      taxiNumberPlaceholder: "e.g., HP 01 M 1234",
      commercialQuestion:
        "Is this taxi number officially registered (commercial permit)?",
      yesOption: "Yes",
      noOption: "No",

      vehicleNameLabel: "Vehicle Name",
      vehicleNamePlaceholder:
        "e.g., Toyota Innova Crysta, Maruti Swift Dzire, Ertiga",

      capacityLabel: "Seating Capacity",
      capacityPlaceholder: "Select seating capacity",
      capacityOptions: [
        { value: "4 Seater", label: "4 Seater" },
        { value: "5 Seater", label: "5 Seater" },
        { value: "6 Seater", label: "6 Seater" },
        { value: "7 Seater", label: "7 Seater" },
        { value: "8 Seater", label: "8 Seater" },
        {
          value: "12 Seater (Tempo Traveller)",
          label: "12 Seater (Tempo Traveller)",
        },
      ],

      experienceLabel: "Driving Experience",
      experiencePlaceholder: "e.g., 5",
      experienceSuffix: "Years",

      unionNameLabel: "Taxi Union Name",
      optionalTag: "(Optional)",
      unionNameHelper:
        "If you are affiliated with a local taxi union, enter its name (optional).",
      unionNamePlaceholder: "e.g., Taxi Union Sarkaghat",

      locationLabel: "Primary Location (Village / Town / Market)",
      locationHelper:
        "Enter the village, town, or market where your taxi is permanently available so passengers can easily find you in search (e.g., Sarkaghat, Awah Devi, Jahu, Ner Chowk).",
      locationPlaceholder: "e.g., Sarkaghat, Awah Devi, Jahu, Ner Chowk",
      districtLabel: "District (All 12 Himachal Districts)",
      districtPlaceholder: "Select your district",
      locationPreviewLabel: "Live Directory Location Preview:",
      locationPreviewEmptyVillage: "Your Village / Town",
      locationPreviewEmptyDistrict: "District",

      phoneLabel: "Phone Number",
      phonePlaceholder: "10-digit mobile number (e.g., 9816012345)",
      whatsappLabel: "WhatsApp Number",
      sameAsPhoneLabel: "Same as Phone Number",
      whatsappPlaceholder: "10-digit WhatsApp number",
      contactHelperNote:
        "Enter your calling Phone Number and WhatsApp Number below. Passengers will message you directly on WhatsApp. If your Phone and WhatsApp numbers are the same, enter the same number in both (or use the checkbox); if they are different, enter them separately.",

      photoSpecsTag: "JPG, PNG or WebP • Min width 600px",
      choosePhotoBtn: "Upload Photo",
      changePhotoBtn: "Change",
      removePhotoBtn: "Remove",
      photoReadyBadge: "Ready for Verification",
      platePreviewNoticeLabel: "Notice:",
      platePreviewNoticeBody:
        "Make sure the number plate is clearly visible and is a yellow commercial plate. Otherwise, when our team reviews it, your account may be rejected if the yellow plate is not clear.",

      frontPhotoTitle: "Front Photo (Clear Number Plate)",
      frontPhotoDesc:
        "Front view showing the full taxi number plate clearly. Blurry or cropped plates won't pass verification.",

      verificationNote:
        "Verification Note: The taxi and number plate photos you upload will be sent to the HP Taxi Hub (taxihub.in) team for manual verification. If anything appears invalid or unclear, our team will contact you; otherwise, your account will be approved.",
      verificationNoteParts: {
        prefix:
          "Verification Note: The taxi and number plate photos you upload will be sent to the ",
        boldBrand: "HP Taxi Hub (taxihub.in)",
        suffix:
          " team for manual verification. If anything appears invalid or unclear, our team will contact you; otherwise, your account will be approved.",
      },

      declarationTitle: "Mandatory Legal Declaration (Commercial Yellow Plate Only)",
      declarationText: {
        part1:
          "This platform is strictly for yellow number plate (commercial) vehicles and taxi drivers—only they are allowed to register here. If anyone adds a personal (white number plate) car, or gets caught picking up a passenger contacted through this website in a personal car—which our ",
        boldAi: "AI system",
        part2:
          " automatically detects—strict legal action will be taken and a fine of up to ",
        boldFine: "₹1,00,000 (One Lakh Rupees)",
        part3: " will apply. Checking this box acts as a ",
        boldAgreement: "signed agreement document",
        part4:
          " from your side confirming that you are a taxi driver and will strictly use only your registered yellow plate taxi, never a personal car.",
      },
      declarationRequiredHint:
        "Tick the mandatory legal declaration checkbox above to unlock submission.",

      submitBtn: "Submit Driver Account (FREE)",
      submittingBtn: "Uploading Photos & Submitting...",
      submittingStatusNote:
        "Compressing & uploading your 2 verification photos and saving your driver profile — please keep this page open...",

      errors: {
        fullName: "Please enter your full name.",
        profilePhotoRequired: "Please upload a clear driver profile picture.",
        profilePhotoTooLarge:
          "Profile photo is too large (max 5 MB). Please choose a smaller image.",
        profilePhotoTooSmall:
          "Profile photo is too small or blurry (minimum 200×200px required).",
        taxiNumber: "Please enter a valid taxi / vehicle registration number.",
        duplicateTaxiNumber:
          "This taxi number is already registered on HP Taxi Hub. Please verify your vehicle number or contact us to update an existing profile.",
        commercialPermit:
          "Please select Yes or No for commercial permit registration.",
        vehicleName: "Please enter your vehicle name / model.",
        capacity: "Please select your vehicle's seating capacity.",
        experienceYears:
          "Please enter valid driving experience in years (0 to 60).",
        location:
          "Please enter the village, town, or market where your taxi is available.",
        district: "Please select your Himachal Pradesh district.",
        phone: "Please enter a valid 10-digit phone number.",
        whatsapp: "Please enter a valid 10-digit WhatsApp number.",
        photoRequired: "This photo is required for taxi verification.",
        photoInvalidType:
          "Invalid file format. Please upload a JPG, PNG, or WebP image.",
        photoTooLarge:
          "Image file is too large (max 10 MB). Please choose a smaller photo.",
        photoLowResPrefix:
          "Image resolution is too small (min width 600px required so details are readable). Selected:",
        declaration:
          "You must accept the mandatory yellow-plate commercial taxi legal declaration before submitting.",
        supabaseNotConfigured:
          "Database connection is not configured yet. Please check your Supabase environment variables in .env.local.",
        uploadFailed:
          "Could not upload your taxi photos right now. Please check your internet connection or storage bucket permissions and try again.",
        submitFailed:
          "Could not submit your driver profile right now. Please try again in a moment.",
      },

      successBadge: "Under Review • Pending Verification",
      successTitle: "Driver Profile Submitted for Review!",
      successDesc:
        "Thank you for registering on HP Taxi Hub (taxihub.in). Your profile and photos are now under review and will automatically go live on the public directory once verified.",
      summaryHeading: "Submitted Driver Summary",
      summaryName: "Driver Name",
      summaryTaxiNo: "Taxi Number",
      summaryPermitYes: "Commercial Permit: Yes",
      summaryPermitNo: "Commercial Permit: No",
      summaryVehicle: "Vehicle & Capacity",
      summaryExperience: "Experience",
      summaryUnion: "Taxi Union",
      summaryLocation: "Directory Location",
      summaryPhone: "Calling / WhatsApp",
      summaryPhotos: "Uploaded Verification Photos",
      frontShort: "Front View",
      browseDriversBtn: "Browse Taxi Drivers",
      registerAnotherBtn: "Register Another Taxi",
    },
  },
  hi: {
    topBar: {
      prefix: "किसी भी जानकारी के लिए संपर्क करें: आयुष ठाकुर —",
      phone: "+91-8219743301",
      phoneHref: "tel:+918219743301",
    },
    nav: {
      brandName: "एचपी टैक्सी हब",
      brandTagline: "हिमाचल की सीधी टैक्सी डायरेक्टरी",
      home: "होम",
      drivers: "टैक्सी ड्राइवर्स",
      dailyCabs: "डेली कैब्स",
      travelHelp: "यात्रा सहायता",
      blog: "ब्लॉग",
      about: "हमारे बारे में",
      contact: "संपर्क करें",
      cta: "टैक्सी ड्राइवर अकाउंट बनाएं",
      freeBadge: "लॉन्च ऑफ़र",
      toggleMenuAria: "नेविगेशन मेनू खोलें या बंद करें",
    },
    hero: {
      badge: "हिमाचल की अपनी डायरेक्ट टैक्सी डायरेक्टरी",
      titleLine1: "अब कोई कमीशन नहीं।",
      titleHighlight: "सीधी सवारी, सीधा पैसा!",
      subtitle:
        "सिर्फ़ हिमाचल के टैक्सी ड्राइवर भाइयों के लिए बनाया गया प्लेटफ़ॉर्म — सीमित समय के लॉन्च ऑफ़र के तहत अभी रजिस्ट्रेशन नि:शुल्क है। अपनी पीली नंबर प्लेट गाड़ी यहाँ जोड़ें और सीधे सवारी के कॉल या WhatsApp पाएं।",
      primaryCta: "+ अपनी टैक्सी जोड़ें (Free)",
      secondaryCta: "टैक्सी खोजें",
      searchPlaceholder: "गाँव, शहर या ज़िले का नाम लिखें (जैसे: सरकाघाट, मनाली...)",
      searchBtn: "ड्राइवर खोजें",
      popularLabel: "प्रमुख क्षेत्र:",
      popularCities: [
        { label: "सरकाघाट", query: "Sarkaghat" },
        { label: "मंडी", query: "Mandi" },
        { label: "धर्मशाला", query: "Dharamshala" },
        { label: "मनाली", query: "Manali" },
        { label: "शिमला", query: "Shimla" },
      ],
      stats: [
        { value: "सभी 12 ज़िले", label: "पूरे हिमाचल में नेटवर्क" },
        { value: "0% कमीशन", label: "पूरा किराया सीधे ड्राइवर को" },
        { value: "24/7 सुविधा", label: "तुरंत कॉल एवं व्हाट्सएप" },
      ],
    },
    about: {
      eyebrow: "हिमाचल प्रदेश के लिए समर्पित",
      title: "हम कौन हैं",
      leadTitle: "हिमाचल के हर गाँव और शहर को सीधे भरोसेमंद लोकल टैक्सी ड्राइवरों से जोड़ने वाला प्लेटफ़ॉर्म",
      desc: "एचपी टैक्सी हब हिमाचल के आम नागरिकों, परिवारों, अस्पताल जाने वाले मरीजों और पर्यटकों को सभी 12 ज़िलों के सत्यापित लोकल टैक्सी मालिकों से सीधे जोड़ता है — बिना किसी बिचौलिए या अतिरिक्त शुल्क के।",
      subNote: "देवभूमि हिमाचल के यात्रियों और मेहनती टैक्सी ड्राइवर भाइयों के लिए निर्मित।",
      trustStats: [
        { value: "12 ज़िले", label: "पूरे हिमाचल में कवरेज" },
        { value: "सीधी कॉल", label: "ड्राइवर से सीधी बातचीत" },
        { value: "0% कमीशन", label: "कोई एजेंट या ऐप शुल्क नहीं" },
        { value: "हिंदी व अंग्रेज़ी", label: "एक क्लिक में भाषा बदलें" },
      ],
      roadStops: ["मंडी", "कुल्लू • मनाली", "कांगड़ा • धर्मशाला", "शिमला"],
      cards: [
        {
          num: "01",
          badge: "सभी 12 ज़िले",
          title: "पूरे हिमाचल में सेवा",
          desc: "चाहे सरकाघाट, मंडी और हमीरपुर के किसी गाँव से लोकल पिकअप हो या शिमला, धर्मशाला और मनाली से बाहरी यात्रा — हर क्षेत्र के अनुभवी पहाड़ी ड्राइवर एक जगह पाएं।",
          highlight: "गाँव, शहर एवं एयरपोर्ट सेवा",
        },
        {
          num: "02",
          badge: "शून्य कमीशन",
          title: "सीधे ड्राइवर को कॉल",
          desc: "कोई बुकिंग ऐप कमीशन या छुपा चार्ज नहीं। सीधे गाड़ी के मालिक ड्राइवर से फ़ोन पर बात करें, अपना रूट बताएं और आपसी सहमति से उचित किराया तय करें।",
          highlight: "100% किराया सीधे ड्राइवर को",
        },
        {
          num: "03",
          badge: "हिंदी व अंग्रेज़ी सुविधा",
          title: "सबके लिए आसान",
          desc: "हर मोबाइल फ़ोन पर तेज़ और बेहद सरल। एक क्लिक में हिंदी या अंग्रेज़ी भाषा बदलें और बिना किसी लॉगिन के तुरंत कॉल या व्हाट्सएप करें।",
          highlight: "यात्रियों के लिए लॉगिन ज़रूरी नहीं",
        },
      ],
    },
    topDrivers: {
      eyebrow: "सत्यापित लोकल ड्राइवर",
      title: "शीर्ष टैक्सी ड्राइवर",
      desc: "हिमाचल प्रदेश के सत्यापित लोकल टैक्सी ड्राइवरों से सीधे फ़ोन और व्हाट्सएप पर संपर्क करें — शून्य बिचौलिए।",
      viewAll: "सभी ड्राइवर देखें",
      verifiedBadge: "सत्यापित",
      vehicleLabel: "गाड़ी",
      seatsLabel: "क्षमता",
      expLabel: "अनुभव",
      seaterSuffix: "सीटर",
      experiencePrefix: "अनुभव:",
      yearsSuffix: "वर्ष",
      yearsFullSuffix: "वर्ष",
      tripsSuffix: "यात्राएं",
      callBtn: "कॉल करें",
      whatsappBtn: "व्हाट्सएप",
      viewDetailsBtn: "पूरी जानकारी",
      whatsappPrefill:
        "नमस्ते, मुझे आपका टैक्सी नंबर taxihub.in से मिला है। मुझे यात्रा के लिए टैक्सी की जानकारी चाहिए।",
    },
    whyJoin: {
      badge: "ड्राइवर भाइयों का अपना प्लेटफ़ॉर्म",
      title: "HP Taxi Hub पर ही क्यों जुड़ें?",
      subtitle:
        "न कोई एजेंट, न कोई बुकिंग कमीशन — आपकी मेहनत की पूरी कमाई सीधी आपके पास।",
      cards: [
        {
          num: "01.",
          tag: "0% कट • 100% कमाई",
          title: "जेब पर कोई कट नहीं",
          desc: "बड़ी ऐप्स की तरह 20–30% कमीशन नहीं। सवारी का फ़ोन सीधा आपके नंबर पर।",
        },
        {
          num: "02.",
          tag: "सीधी बुकिंग",
          title: "टूरिस्ट और लोकल दोनों सवारी",
          desc: "दिल्ली, चंडीगढ़ और पंजाब से आने वाले टूरिस्ट सीधे यहाँ से गाड़ी बुक कर सकते हैं।",
        },
        {
          num: "03.",
          tag: "आसान व लॉन्च ऑफ़र",
          title: "2 मिनट में प्रोफ़ाइल तैयार",
          desc: "बस नाम, फ़ोटो, गाड़ी की डिटेल और पीली प्लेट नंबर डालें — बस हो गया काम!",
        },
      ],
    },
    founder: {
      badge: "फ़ाउंडर का संदेश",
      title: "फ़ाउंडर का संदेश",
      para1:
        "मैंने हिमाचल में रहते हुए बहुत करीब से देखा है कि हमारे गाँवों और छोटे कस्बों में ज़रूरत के समय एक भरोसेमंद टैक्सी ढूँढना कितना मुश्किल होता है। चाहे किसी मरीज़ को तुरंत अस्पताल ले जाना हो, किसी काम से सुबह जल्दी निकलना हो, या किसी बच्चे का दूसरे ज़िले में पेपर/एग्ज़ाम हो — ऐसी जगहों पर पहुँचने के लिए कई बार सही साधन नहीं मिल पाते। आम तौर पर लोगों के पास सिर्फ़ एक-दो टैक्सी ड्राइवरों के ही नंबर होते हैं, और अगर वे व्यस्त हों तो ज़्यादा विकल्प नहीं बचते।",
      para2:
        "दूसरी सबसे बड़ी बात मैंने हमारे टैक्सी ड्राइवर भाइयों के लिए देखी है। हिमाचल में हर रोज़ बहुत-सी टैक्सियाँ अलग-अलग शहरों और राज्यों के लिए बुक होती हैं, लेकिन वापसी के समय ज़्यादातर गाड़ियाँ खाली लौट आती हैं। आम आदमी को यह पता ही नहीं होता कि कौन-सी टैक्सी कहाँ से बुक होकर जा रही है और कब वापस आएगी। अगर यह जानकारी आसानी से मिल जाए, तो सवारी को बस के इंतज़ार से छुटकारा मिलेगा और ड्राइवर भाई को भी खाली गाड़ी नहीं लौटानी पड़ेगी।",
      para3:
        "मैंने HP Taxi Hub (taxihub.in) इसीलिए बनाया है, ताकि हिमाचल का कोई भी व्यक्ति कुछ ही सेकंड में अपने नज़दीकी टैक्सी ड्राइवर का नंबर निकाल सके और यह भी देख सके कि कौन-सी टैक्सी कहाँ से कहाँ जा रही है या वापस आ रही है। कोई कमीशन नहीं, कोई बिचौलिया नहीं — सीधे ड्राइवर से संपर्क।",
      name: "आयुष ठाकुर",
      role: "फ़ाउंडर, HP Taxi Hub",
      signatureLine: "— आयुष ठाकुर, फ़ाउंडर, HP Taxi Hub",
      email: "founder@taxihub.in",
      location: "हिमाचल प्रदेश, भारत",
      photoCaptionName: "आयुष ठाकुर",
      photoCaptionRole: "फ़ाउंडर • taxihub.in",
      mobileCaption: "— आयुष ठाकुर, फ़ाउंडर, HP Taxi Hub",
      photoAlt: "आयुष ठाकुर - फ़ाउंडर, HP Taxi Hub",
    },
    howItWorks: {
      eyebrow: "आसान चरण-दर-चरण मार्गदर्शिका",
      title: "यह कैसे काम करता है",
      desc: "मात्र 30 सेकंड में अपनी लोकल हिमाचल टैक्सी बुक करें — न कोई ऐप डाउनलोड, न लॉगिन और 0% कमीशन।",
      stepPrefix: "चरण",
      visual1Label: "हिमाचल का शहर या ज़िला खोजें",
      visual1Input: "सरकाघाट, मंडी",
      visual1Tag1: "सरकाघाट • 14 टैक्सी",
      visual1Tag2: "मंडी • 28 टैक्सी",
      visual1Tag3: "मनाली • 35 टैक्सी",
      visual2Header: "सत्यापित ड्राइवर तुलना करें",
      visual2Driver1: "राजेश ठाकुर • सरकाघाट",
      visual2Car1: "स्विफ्ट डिज़ायर • 4 सीटर • 8 वर्ष",
      visual2Driver2: "विक्रम शर्मा • नेर चौक",
      visual2Car2: "इनोवा क्रिस्टा • 7 सीटर • 10 वर्ष",
      visual2Selected: "सर्वश्रेष्ठ विकल्प",
      visual3Status: "ड्राइवर से सीधा संपर्क जुड़ा",
      visual3ZeroFee: "0% कमीशन • सीधा किराया",
      visual3From: "पिकअप",
      visual3To: "मंज़िल",
      ctaBtn: "हिमाचल के सभी ड्राइवर देखें",
      steps: [
        {
          num: "01",
          title: "अपना क्षेत्र खोजें",
          desc: "सर्च बॉक्स में अपने गाँव, कस्बे या ज़िले का नाम लिखें — जैसे सरकाघाट, मंडी, धर्मशाला, मनाली या शिमला। तुरंत अपने क्षेत्र में सेवा देने वाले लोकल टैक्सी ड्राइवरों की सूची देखें।",
          points: [
            "हिमाचल प्रदेश के सभी 12 ज़िलों में उपलब्ध",
            "शहर और ज़िले के नाम का तुरंत ऑटो-सुझाव",
          ],
        },
        {
          num: "02",
          title: "अपना ड्राइवर चुनें",
          desc: "कॉल करने से पहले गाड़ी और ड्राइवर की पूरी जानकारी जांचें — परिवार व सामान के अनुसार 4-सीटर सेडान या 7-सीटर इनोवा/अर्टिगा, पीली कमर्शियल नंबर प्लेट, पहाड़ी अनुभव और लाइव उपलब्धता देखें।",
          points: [
            "गाड़ी का मॉडल, सीट क्षमता और पीली नंबर प्लेट की स्पष्ट जानकारी",
            "सत्यापित बैज, गाड़ी की असली तस्वीरें और पहाड़ी ड्राइविंग अनुभव",
          ],
        },
        {
          num: "03",
          title: "सीधे कॉल करें और यात्रा करें",
          desc: "ड्राइवर कार्ड पर दिए गए कॉल या व्हाट्सएप बटन को दबाएं और सीधे गाड़ी मालिक से बात करें। बिना किसी एजेंट के पिकअप समय और किराया तय करें और सुरक्षित सफ़र का आनंद लें!",
          points: [
            "एक क्लिक में सीधी फ़ोन कॉल और व्हाट्सएप चैट",
            "शून्य बुकिंग शुल्क, कोई बिचौलिया नहीं, 100% पारदर्शी",
          ],
        },
      ],
    },
    scrollTaxi: {
      ariaLabel: "स्क्रॉल टैक्सी प्रगति संकेतक",
    },
    footer: {
      brandName: "एचपी टैक्सी हब",
      desc: "हिमाचल प्रदेश के सभी गाँवों और शहरों के लिए विश्वसनीय लोकल टैक्सी ड्राइवरों की सीधी डायरेक्टरी। शून्य कमीशन, 100% सीधा संपर्क।",
      quickLinksTitle: "महत्वपूर्ण लिंक",
      legalInfoTitle: "कानूनी एवं सहायता",
      home: "होम",
      drivers: "टैक्सी ड्राइवर",
      dailyCabs: "डेली कैब",
      travelHelp: "यात्रा सहायता",
      blog: "ब्लॉग",
      faq: "सामान्य प्रश्न",
      terms: "नियम एवं शर्तें",
      privacy: "गोपनीयता नीति",
      contactTitle: "संपर्क करें",
      location: "हिमाचल प्रदेश, भारत",
      rights: "सर्वाधिकार सुरक्षित © 2027 एचपी टैक्सी हब",
      designedByPrefix: "वेबसाइट डिज़ाइन एवं विकास:",
      authorName: "आयुष ठाकुर",
      mobileLabel: "मोबाइल",
    },
    driversPage: {
      badge: "हिमाचल ड्राइवर डायरेक्टरी",
      title: "हिमाचल के सभी टैक्सी ड्राइवर",
      subtitle:
        "हिमाचल प्रदेश के सभी 12 ज़िलों के सत्यापित लोकल टैक्सी ड्राइवरों की सूची देखें या सीमित समय के लॉन्च ऑफ़र के तहत अभी अपना ड्राइवर अकाउंट बनाएं।",
      searchLabel: "ड्राइवर, शहर या गाड़ी खोजें",
      filterPlaceholder: "ड्राइवर नाम, गाँव, शहर या गाड़ी से खोजें...",
      districtFilterLabel: "ज़िला चुनें",
      allDistrictsOption: "सभी ज़िले",
      clearFiltersBtn: "फ़िल्टर हटाएं",
      showingCountPrefix: "कुल",
      showingCountSuffix: "सत्यापित ड्राइवर उपलब्ध",
      registerToggleBtn: "ड्राइवर अकाउंट बनाएं (लॉन्च ऑफ़र)",
      closeRegisterBtn: "फ़ॉर्म बंद करें",
      noResultsTitle: "कोई ड्राइवर नहीं मिला",
      noResults:
        "चयनित ज़िले या आपकी खोज से कोई ड्राइवर नहीं मिला। कृपया 'सभी ज़िले' चुनें या किसी अन्य गाँव, शहर या गाड़ी का नाम लिखें।",
      clearSearch: "फ़िल्टर रीसेट करें",
      loading: "ड्राइवर लोड हो रहे हैं...",
      registerCardTitle: "अपना टैक्सी ड्राइवर अकाउंट बनाएं (लॉन्च ऑफ़र)",
      registerCardDesc:
        "सीमित समय के लॉन्च ऑफ़र के तहत अभी हिमाचल प्रदेश की लोकल टैक्सी डायरेक्टरी से नि:शुल्क जुड़ें। नीचे अपनी जानकारी भरें ताकि आपके क्षेत्र के यात्री सीधे आपको कॉल या व्हाट्सएप कर सकें।",
      nameLabel: "पूरा नाम",
      namePlaceholder: "जैसे: कुलदीप ठाकुर",
      phoneLabel: "मोबाइल / व्हाट्सएप नंबर",
      phonePlaceholder: "10 अंकों का मोबाइल नंबर",
      townLabel: "गाँव / शहर / तहसील",
      townPlaceholder: "जैसे: सिंबल कोठी, सरकाघाट",
      districtLabel: "ज़िला",
      districtPlaceholder: "अपना ज़िला चुनें",
      vehicleLabel: "गाड़ी का मॉडल व सीटें",
      vehiclePlaceholder: "जैसे: मारुति अर्टिगा (6 सीटर)",
      submitBtn: "ड्राइवर प्रोफ़ाइल भेजें",
      submittedMsg:
        "धन्यवाद! आपकी ड्राइवर प्रोफ़ाइल जानकारी दर्ज कर ली गई है। सत्यापन के बाद आपका नंबर जल्द ही सूची में जोड़ दिया जाएगा।",
    },
    driverDetail: {
      backToDrivers: "सभी टैक्सी ड्राइवरों पर वापस जाएं",
      notFoundTitle: "ड्राइवर प्रोफ़ाइल नहीं मिली",
      notFoundDesc:
        "आप जिस ड्राइवर प्रोफ़ाइल को खोज रहे हैं वह उपलब्ध नहीं है। नीचे सभी सत्यापित ड्राइवर देखें।",
      browseAllBtn: "सभी ड्राइवर देखें",
      verifiedOperator: "सत्यापित एचपी टैक्सी चालक",
      yellowPlateBadgeTag: "पीली कमर्शियल प्लेट",
      locationPillLabel: "स्थान:",
      galleryEyebrow: "सत्यापित टैक्सी निरीक्षण",
      galleryHeading: "गाड़ी की सामने की तस्वीर",
      gallerySubtitle:
        "कॉल करने से पहले असली कमर्शियल टैक्सी और साफ़ पीली नंबर प्लेट की तस्वीर देखें।",
      photoFrontLabel: "आगे से",
      tapToZoomLabel: "बड़ा करके देखें",
      closeModalLabel: "फ़ोटो बंद करें",
      aboutHeading: "ड्राइवर का परिचय",
      verifiedStatusLabel: "कमर्शियल स्थिति",
      verifiedStatusValue: "सत्यापित पीली नंबर प्लेट टैक्सी",
      primaryBaseLabel: "प्रमुख स्थान",
      unionLabel: "टैक्सी यूनियन",
      vehicleInfoHeading: "गाड़ी एवं सुविधा विवरण",
      vehicleModelLabel: "गाड़ी का मॉडल",
      vehicleNoLabel: "पीली प्लेट नंबर",
      seatingLabel: "बैठने की क्षमता",
      experienceLabel: "पहाड़ी ड्राइविंग अनुभव",
      languagesLabel: "बोली जाने वाली भाषाएं",
      comfortPointPlatePrefix: "सत्यापित पीली नंबर प्लेट कमर्शियल टैक्सी",
      comfortPointCabinSuffix: "क्षमता एवं साफ़ आरामदायक केबिन",
      comfortPointHillPrefix: "अनुभवी हिमाचल पहाड़ी ड्राइवर",
      comfortPointTrips:
        "लोकल, पारिवारिक, अस्पताल, एयरपोर्ट एवं बाहरी यात्राओं के लिए उत्तम",
      directContactBadge: "0% कमीशन • सीधा ड्राइवर संपर्क",
      directContactHeading: "सीधी बुकिंग — 0% कमीशन",
      directContactDesc:
        "कोई बिचौलिया नहीं और कोई छुपा ऐप शुल्क नहीं। आपका 100% किराया सीधे ड्राइवर को जाता है — उपलब्धता और किराया तय करने के लिए अभी कॉल या व्हाट्सएप करें।",
      safetyHeading: "सुरक्षित यात्रा के लिए सुझाव",
      safetyTip1:
        "कॉल पर ड्राइवर से पिकअप स्थान, यात्रा का समय और कुल किराया पहले ही स्पष्ट तय कर लें।",
      safetyTip2Prefix: "गाड़ी आने पर पीली कमर्शियल नंबर प्लेट",
      safetyTip2Suffix: "अवश्य जांच लें।",
      safetyTip3:
        "हमेशा पंजीकृत ड्राइवर से सीधे बात करें — किसी एजेंट या बिचौलिए की आवश्यकता नहीं है।",
      callNowBtn: "ड्राइवर को कॉल करें",
      whatsappNowBtn: "व्हाट्सएप पर बात करें",
    },
    privacyPage: {
      badge: "गोपनीयता एवं विश्वास",
      title: "गोपनीयता नीति (Privacy Policy)",
      updated: "अंतिम अपडेट: दिसंबर 2026 • एचपी टैक्सी हब (taxihub.in)",
      intro:
        "एचपी टैक्सी हब (taxihub.in) हिमाचल प्रदेश के यात्रियों और स्वतंत्र पीली नंबर प्लेट टैक्सी ड्राइवरों की गोपनीयता का पूरा सम्मान करता है। यह नीति बताती है कि हम कौन सी जानकारी एकत्र करते हैं, उसे कैसे दिखाते हैं और आप अपना डेटा कैसे हटा सकते हैं।",
      sections: [
        {
          heading: "1. हम कौन सा डेटा एकत्र करते हैं और क्यों",
          body: "पंजीकरण करने वाले ड्राइवरों से हम केवल व्यावसायिक जानकारी एकत्र करते हैं — जैसे नाम, फ़ोन/व्हाट्सएप नंबर, गाड़ी का मॉडल, सीट क्षमता, पीली नंबर प्लेट, शहर/ज़िला, अनुभव और प्रोफ़ाइल/गाड़ी की फ़ोटो। संपर्क (Contact Us) या 'Request Cab' फ़ॉर्म भरने वाले यात्रियों का नाम, फ़ोन नंबर और रूट संदेश केवल सहायता व लोकल ड्राइवर से जोड़ने के लिए उपयोग किया जाता है। वेबसाइट सुरक्षा के लिए सामान्य तकनीकी लॉग भी सुरक्षित रखे जाते हैं।",
        },
        {
          heading: "2. सार्वजनिक प्रदर्शन (ड्राइवर की सहमति)",
          body: "एचपी टैक्सी हब पर प्रोफ़ाइल या डेली कैब लिस्टिंग सबमिट करके ड्राइवर इस बात की सहमति देते हैं कि उनका फ़ोन नंबर, व्हाट्सएप लिंक, गाड़ी का विवरण, पीली नंबर प्लेट और फ़ोटो वेबसाइट पर सार्वजनिक रूप से दिखाए जाएंगे ताकि यात्री बिना किसी कमीशन के सीधे संपर्क कर सकें।",
        },
        {
          heading: "3. कोई भी पेमेंट या बैंक डेटा संग्रहीत नहीं",
          body: "एचपी टैक्सी हब किसी भी प्रकार की ऑनलाइन बुकिंग पेमेंट प्रोसेस नहीं करता और न ही किसी का बैंक अकाउंट नंबर, UPI पिन, कार्ड नंबर या भुगतान रसीद सेव करता है। किराए का पूरा लेन-देन सीधे यात्री और ड्राइवर के बीच होता है।",
        },
        {
          heading: "4. थर्ड-पार्टी कॉल और व्हाट्सएप संवाद",
          body: "जैसे ही यात्री 'कॉल करें' या 'WhatsApp' बटन पर क्लिक करते हैं, आगे की पूरी बातचीत सीधे फ़ोन नेटवर्क या व्हाट्सएप पर यात्री और ड्राइवर के बीच होती है। इस बाहरी संवाद पर एचपी टैक्सी हब का कोई नियंत्रण या निगरानी नहीं होती।",
        },
        {
          heading: "5. डेटा सुरक्षा और डेटा बिक्री पर पूर्ण रोक",
          body: "हम HTTPS एन्क्रिप्शन, सुरक्षित डेटाबेस नीतियों (RLS) और सीमित एडमिन एक्सेस का उपयोग करते हैं। हम यात्रियों या ड्राइवरों का फ़ोन नंबर या डेटा कभी भी किसी विज्ञापनदाता या थर्ड-पार्टी को नहीं बेचते।",
        },
        {
          heading: "6. डेटा अपडेट व स्थायी रूप से हटाने का अधिकार",
          body: "ड्राइवर अपने डैशबोर्ड से कभी भी जानकारी अपडेट कर सकते हैं। कोई भी ड्राइवर या यात्री अपनी लिस्टिंग, फ़ोटो या डेटा को सही करवाने या स्थायी रूप से हटवाने के लिए Contact Us (/contact), ईमेल ayushupwork09@gmail.com या +91-8219743301 पर संपर्क कर सकता है।",
        },
      ],
    },
    termsPage: {
      badge: "प्लेटफ़ॉर्म नियम एवं कानूनी सूचना",
      title: "नियम एवं शर्तें (Terms & Conditions)",
      updated: "अंतिम अपडेट: दिसंबर 2026 • एचपी टैक्सी हब (taxihub.in)",
      intro:
        "एचपी टैक्सी हब (taxihub.in) पर आपका स्वागत है। वेबसाइट का उपयोग करने, किसी ड्राइवर को कॉल करने या अपनी टैक्सी सूचीबद्ध करने से पहले कृपया नीचे दिए गए नियम और कानूनी शर्तें ध्यान से पढ़ें।",
      sections: [
        {
          heading: "1. प्लेटफ़ॉर्म की भूमिका — केवल ऑनलाइन डायरेक्टरी / माध्यम",
          body: "एचपी टैक्सी हब केवल एक ऑनलाइन डायरेक्टरी और संपर्क माध्यम है जो यात्रियों और स्वतंत्र पीली नंबर प्लेट टैक्सी ड्राइवरों को एक ही जगह जोड़ता है। हम किसी भी टैक्सी के मालिक नहीं हैं, किसी ड्राइवर को नौकरी पर नहीं रखते और न ही किसी यात्रा पर कोई कमीशन लेते हैं।",
        },
        {
          heading: "2. बुकिंग की कोई बाध्यता नहीं (आपसी निर्णय)",
          body: "यात्री को टैक्सी बुक करनी है या नहीं, यह पूरी तरह यात्री का अपना निर्णय है। इसी प्रकार किसी यात्री को ले जाना है या नहीं, यह पूरी तरह ड्राइवर का अपना निर्णय है। इसमें एचपी टैक्सी हब का कोई हस्तक्षेप या नियंत्रण नहीं है।",
        },
        {
          heading: "3. सीधा किराया तय करना और भुगतान",
          body: "यात्रा का किराया, एडवांस पेमेंट, टोल, पार्किंग, राज्य टैक्स और अंतिम भुगतान पूरी तरह सीधे यात्री और ड्राइवर के बीच तय व निपटाया जाता है। एचपी टैक्सी हब किसी भी वित्तीय लेन-देन का हिस्सा नहीं है और न ही कोई किराया वसूलता या रिफ़ंड करता है।",
        },
        {
          heading: "4. यात्रा के दौरान किसी भी विवाद या घटना के लिए शून्य ज़िम्मेदारी",
          body: "यात्रा से पहले, यात्रा के दौरान या बाद में ड्राइवर और यात्री के बीच यदि कोई भी विवाद, बहस, देरी, कैंसलेशन, अधिक किराया, सामान खोना, गाड़ी ख़राब होना, दुर्घटना, चोट या असुविधा होती है, तो वह पूरी तरह ड्राइवर और यात्री का आपसी मामला होगा। एचपी टैक्सी हब, इसके मालिक या टीम की इस पर कोई भी कानूनी या वित्तीय ज़िम्मेदारी नहीं होगी।",
        },
        {
          heading: "5. सत्यापन और स्वयं जांच की सलाह",
          body: "हालांकि लिस्टिंग पब्लिश करने से पहले पीली नंबर प्लेट और बुनियादी विवरण की सामान्य जांच की जाती है, फिर भी यात्रा शुरू करने से पहले यात्री और ड्राइवर को स्वयं वाहन के दस्तावेज़, परमिट, लाइसेंस और किराए की शर्तें जांच लेने की सलाह दी जाती है।",
        },
        {
          heading: "6. ड्राइवर आचरण और लिस्टिंग हटाने का अधिकार",
          body: "गलत जानकारी, नकली नंबर प्लेट या बार-बार शिकायत मिलने पर एचपी टैक्सी हब को बिना पूर्व सूचना के किसी भी लिस्टिंग को हटाने या निलंबित करने का पूरा अधिकार है।",
        },
        {
          heading: "7. शुरुआती लॉन्च ऑफ़र और भविष्य के प्लेटफ़ॉर्म शुल्क",
          body: "HP Taxi Hub पर वर्तमान में ड्राइवर रजिस्ट्रेशन और लिस्टिंग शुरुआती लॉन्च ऑफ़र के तहत नि:शुल्क प्रदान की जा रही है। भविष्य में प्लेटफॉर्म के संचालन, रखरखाव और नए फ़ीचर्स के लिए लिस्टिंग शुल्क, सब्सक्रिप्शन या पेड प्लान लागू करने, बदलने या बंद करने का अधिकार HP Taxi Hub के पास सुरक्षित है (जिसकी पूर्व सूचना दी जाएगी)।",
        },
      ],
    },
    dailyCabsPage: {
      badge: "खाली वापसी एवं शेड्यूल्ड इंटरसिटी कैब",
      title: "हिमाचल डेली कैब सेवा",
      subtitle:
        "हिमाचल प्रदेश, चंडीगढ़ और दिल्ली के बीच चलने वाली दैनिक शेड्यूल्ड कैब और खाली वापसी टैक्सियाँ खोजें। बिना किसी कमीशन के सीधे ड्राइवर से बात करें।",
      fromLabel: "कहाँ से (From)",
      fromPlaceholder: "जैसे: सरकाघाट, मंडी, मनाली",
      toLabel: "कहाँ तक (To)",
      toPlaceholder: "जैसे: चंडीगढ़, शिमला, दिल्ली",
      dateLabel: "यात्रा की तारीख (वैकल्पिक)",
      searchBtn: "कैब खोजें",
      clearBtn: "रीसेट करें",
      showingPrefix: "कुल",
      showingSuffix: "उपलब्ध डेली कैब",
      seatsEmptySuffix: "सीटें खाली",
      seatEmptySingular: "सीट खाली",
      bookedLabel: "बुक",
      totalLabel: "कुल",
      driverLabel: "ड्राइवर",
      directNegotiationNote:
        "सीट और किराया तय करने के लिए सीधे कॉल या व्हाट्सएप करें।",
      callDriverBtn: "ड्राइवर को कॉल करें",
      whatsappBtn: "व्हाट्सएप",
      driverProfileBtn: "ड्राइवर प्रोफ़ाइल",
      loadingMsg: "आगामी डेली कैब लोड हो रही हैं...",
      emptyTitle: "कोई खुली डेली कैब नहीं मिली",
      emptyDesc:
        "इस रूट या तारीख पर अभी कोई शेड्यूल्ड कैब उपलब्ध नहीं है। फ़िल्टर हटाकर देखें या सभी सत्यापित हिमाचल टैक्सी ड्राइवरों से संपर्क करें।",
      browseAllDriversBtn: "सभी टैक्सी ड्राइवर देखें",
      driverPromptText: "क्या आप टैक्सी ड्राइवर हैं और आपकी गाड़ी किसी रूट पर जा रही है?",
      driverListCabBtn: "अपनी गाड़ी को कैब में जोड़ें",
    },
    aboutPage: {
      bannerBadge: "देवभूमि का सीधा टैक्सी नेटवर्क",
      bannerTitle: "एचपी टैक्सी हब के बारे में",
      bannerSubtitle:
        "हिमाचल प्रदेश के हर गाँव, शहर और यात्री को बिना किसी बिचौलिए के सीधे विश्वसनीय लोकल टैक्सी ड्राइवरों से जोड़ने की पहल।",
      missionEyebrow: "यह प्लेटफ़ॉर्म क्यों बनाया गया",
      missionTitle: "हिमाचल की रोज़मर्रा की टैक्सी समस्या का सरल समाधान",
      missionPara1:
        "हिमाचल प्रदेश के गाँवों और छोटे शहरों में समय पर भरोसेमंद टैक्सी मिलना हमेशा से एक बड़ी चुनौती रही है। ज़्यादातर परिवारों के पास केवल 1 या 2 लोकल ड्राइवरों के नंबर होते हैं — और जब वे ड्राइवर किसी अन्य रूट पर व्यस्त होते हैं, तो अस्पताल जाने, स्टेशन पहुँचने या पारिवारिक यात्रा के समय एक दोस्त से दूसरे दोस्त के नंबर पर फ़ोन घुमाना पड़ता है।",
      missionPara2:
        "taxihub.in हिमाचल प्रदेश के सभी 12 ज़िलों के सत्यापित लोकल टैक्सी चालकों को एक तेज़, सरल और द्विभाषी (हिंदी/अंग्रेज़ी) प्लेटफ़ॉर्म पर लाता है। यात्री अपने गाँव, शहर या ज़िले का नाम खोजकर सीधे कॉल या व्हाट्सएप कर सकते हैं — शून्य कमीशन और बिना किसी एजेंट के।",
      missionHighlight:
        "सीमित समय का लॉन्च ऑफ़र — अभी रजिस्ट्रेशन नि:शुल्क • सीधी कॉल व व्हाट्सएप • 0% कमीशन",
      missionCtaDrivers: "सत्यापित ड्राइवर देखें",
      missionCtaRegister: "ड्राइवर रजिस्टर करें (लॉन्च ऑफ़र)",
      missionPillars: [
        {
          title: "हिमाचल के सभी 12 ज़िले",
          desc: "सरकाघाट और मंडी से लेकर शिमला, कांगड़ा, कुल्लू और पूरे हिमाचल के ग्रामीणों, नागरिकों व पर्यटकों के लिए सीधा संपर्क।",
        },
        {
          title: "नंबर ढूँढने की परेशानी खत्म",
          desc: "केवल 1–2 नंबरों पर निर्भर रहने और बार-बार दूसरों से नंबर मांगने के बजाय, अपने क्षेत्र के कई उपलब्ध ड्राइवर तुरंत देखें।",
        },
        {
          title: "0% कमीशन — सीधा किराया",
          desc: "कोई बुकिंग ऐप कमीशन या छुपा चार्ज नहीं। सीधे गाड़ी मालिक ड्राइवर से कॉल या व्हाट्सएप पर बात करें और उचित किराया तय करें।",
        },
      ],
      founderEyebrow: "संस्थापक परिचय",
      founderSectionTitle: "एचपी टैक्सी हब के संस्थापक",
      founderName: "आयुष ठाकुर",
      founderRole: "फाउंडर और वेब डेवलपर, एचपी टैक्सी हब (taxihub.in)",
      founderExpBadge: "10+ वर्षों का अनुभव",
      founderPhotoAlt: "आयुष ठाकुर — फाउंडर और वेब डेवलपर, एचपी टैक्सी हब",
      founderBio:
        "आयुष ठाकुर हिमाचल प्रदेश के एक अनुभवी वेब डेवलपर हैं, जिन्हें आधुनिक और भरोसेमंद वेब एप्लिकेशन बनाने का 10+ वर्षों का अनुभव है। उन्होंने हिमाचल के यात्रियों और लोकल टैक्सी ड्राइवरों को एक ही सरल और विश्वसनीय प्लेटफ़ॉर्म पर जोड़ने के लिए एचपी टैक्सी हब (taxihub.in) बनाया है।",
      currentRole: {
        heading: "वर्तमान भूमिका",
        badge: "वर्तमान",
        title: "प्रोजेक्ट मैनेजर एवं हेड ऑफ वेब डेवलपमेंट टीम",
        company: "वर्तमान में आईटी कंपनी, बेंगलुरु में कार्यरत",
      },
      contactHeading: "संस्थापक संपर्क एवं प्रोफ़ाइल",
      portfolioLabel: "मेरी पर्सनल वेबसाइट (पोर्टफोलियो)",
      addressLabel: "पता",
      editableAddress:
        "गाँव सिम्बल कोठी, सरकाघाट, मंडी, हिमाचल प्रदेश",
    },
    contactPage: {
      bannerBadge: "सीधी सहायता एवं संपर्क",
      bannerTitle: "संपर्क करें",
      bannerSubtitle:
        "अपनी टैक्सी रजिस्टर करने, लोकल ड्राइवर खोजने या किसी भी सुझाव व जानकारी के लिए हमसे सीधे संपर्क करें।",
      detailsHeading: "संपर्क विवरण",
      detailsSubtext:
        "फ़ोन या ईमेल के माध्यम से एचपी टैक्सी हब से सीधे जुड़ें।",
      phoneLabel: "फ़ोन",
      emailLabel: "ईमेल",
      addressLabel: "पता",
      addressValue:
        "गाँव सिम्बल कोठी, सरकाघाट, मंडी, हिमाचल प्रदेश",
      formHeading: "हमें संदेश भेजें",
      formSubtext:
        "नीचे दिया गया फ़ॉर्म भरें, हम जल्द ही आपसे संपर्क करेंगे।",
      firstNameLabel: "पहला नाम",
      firstNamePlaceholder: "अपना पहला नाम लिखें",
      lastNameLabel: "उपनाम (Last Name)",
      lastNamePlaceholder: "अपना उपनाम लिखें",
      phoneInputLabel: "फ़ोन नंबर",
      phoneInputPlaceholder: "जैसे: +91 98160 00000",
      whatsappLabel: "व्हाट्सएप नंबर",
      whatsappOptionalTag: "(वैकल्पिक)",
      whatsappPlaceholder: "जैसे: +91 98160 00000",
      emailInputLabel: "ईमेल पता",
      emailOptionalTag: "(वैकल्पिक)",
      emailInputPlaceholder: "जैसे: name@example.com",
      messageLabel: "संदेश",
      messagePlaceholder: "अपना सवाल या संदेश यहाँ लिखें...",
      submitBtn: "संदेश भेजें",
      submittingBtn: "संदेश भेजा जा रहा है...",
      submitErrorMsg:
        "अभी आपका संदेश भेजा नहीं जा सका। कृपया इंटरनेट कनेक्शन जाँचें या हमें सीधे कॉल करें।",
      errors: {
        firstName: "कृपया अपना पहला नाम दर्ज करें।",
        lastName: "कृपया अपना उपनाम दर्ज करें।",
        phone: "कृपया सही 10-अंकों का फ़ोन नंबर दर्ज करें।",
        whatsapp: "कृपया सही व्हाट्सएप नंबर दर्ज करें।",
        email: "कृपया सही ईमेल पता दर्ज करें।",
        message: "कृपया अपना संदेश लिखें।",
      },
      thankYouTitle: "धन्यवाद! आपका संदेश प्राप्त हो गया है",
      thankYouDesc:
        "धन्यवाद! आपका संदेश प्राप्त हो गया है। हम जल्द ही आपसे संपर्क करेंगे।",
      sendAnotherBtn: "नया संदेश भेजें",
    },
    registerPage: {
      bannerBadge: "सीमित समय का लॉन्च ऑफ़र — अभी रजिस्ट्रेशन नि:शुल्क • 0% कमीशन",
      bannerTitle: "टैक्सी ड्राइवर अकाउंट बनाएं (फ्री)",
      bannerSubtitle:
        "taxihub.in पर अपनी टैक्सी निःशुल्क रजिस्टर करें ताकि आपके गाँव, शहर और ज़िले के यात्री बिना किसी एजेंट के सीधे आपको कॉल या व्हाट्सएप कर सकें।",
      cardTitle: "टैक्सी ड्राइवर प्रोफ़ाइल विवरण",
      cardSubtitle:
        "कृपया नीचे सही जानकारी भरें। * चिह्नित फ़ील्ड प्रोफ़ाइल सत्यापन के लिए अनिवार्य हैं।",
      sectionBasic: "1. ड्राइवर एवं गाड़ी की जानकारी",
      sectionLocation: "2. प्रमुख स्थान एवं ज़िला",
      sectionContact: "3. यात्रियों के संपर्क हेतु फ़ोन नंबर",
      sectionPhotos: "4. गाड़ी के सामने की आवश्यक फ़ोटो (पीली प्लेट)",

      fullNameLabel: "पूरा नाम",
      fullNamePlaceholder: "जैसे: अमित या अमित कुमार",

      profilePhotoLabel: "ड्राइवर प्रोफ़ाइल फ़ोटो",
      profilePhotoHelper:
        "अपनी साफ़ और हाल ही की फ़ोटो अपलोड करें ताकि यात्री आपको आसानी से पहचान सकें।",
      profilePhotoFormatsTag: "JPG, PNG या WebP • अधिकतम 5 MB",
      profileUploadBtn: "फ़ोटो अपलोड करें",
      profileChangeBtn: "फ़ोटो बदलें",
      profileReadyTag: "प्रोफ़ाइल फ़ोटो जुड़ गई",

      taxiNumberLabel: "टैक्सी / गाड़ी का नंबर",
      taxiNumberPlaceholder: "जैसे: HP 01 M 1234",
      commercialQuestion:
        "क्या यह टैक्सी नंबर आधिकारिक रूप से रजिस्टर्ड (कमर्शियल परमिट) है?",
      yesOption: "हाँ",
      noOption: "नहीं",

      vehicleNameLabel: "गाड़ी का नाम",
      vehicleNamePlaceholder:
        "जैसे: Toyota Innova Crysta, Maruti Swift Dzire, Ertiga",

      capacityLabel: "बैठने की क्षमता (Seating Capacity)",
      capacityPlaceholder: "सीटिंग क्षमता चुनें",
      capacityOptions: [
        { value: "4 Seater", label: "4 सीटर (4 Seater)" },
        { value: "5 Seater", label: "5 सीटर (5 Seater)" },
        { value: "6 Seater", label: "6 सीटर (6 Seater)" },
        { value: "7 Seater", label: "7 सीटर (7 Seater)" },
        { value: "8 Seater", label: "8 सीटर (8 Seater)" },
        {
          value: "12 Seater (Tempo Traveller)",
          label: "12 सीटर (टेम्पो ट्रैवलर)",
        },
      ],

      experienceLabel: "ड्राइविंग अनुभव",
      experiencePlaceholder: "जैसे: 5",
      experienceSuffix: "वर्ष",

      unionNameLabel: "टैक्सी यूनियन का नाम",
      optionalTag: "(वैकल्पिक)",
      unionNameHelper:
        "यदि आप किसी लोकल टैक्सी यूनियन से जुड़े हैं, तो उसका नाम लिखें (वैकल्पिक)।",
      unionNamePlaceholder: "जैसे: टैक्सी यूनियन सरकाघाट",

      locationLabel: "प्रमुख स्थान (गाँव / शहर / बाज़ार)",
      locationHelper:
        "अपने गाँव, शहर या बाज़ार का नाम डालें जहाँ आपकी टैक्सी हमेशा उपलब्ध रहती है, ताकि यात्री आपको आसानी से सर्च कर सकें।",
      locationPlaceholder: "जैसे: सरकाघाट, अवाह देवी, जाहू, नेर चौक",
      districtLabel: "ज़िला (हिमाचल के सभी 12 ज़िले)",
      districtPlaceholder: "अपना ज़िला चुनें",
      locationPreviewLabel: "लाइव लोकेशन प्रीव्यू:",
      locationPreviewEmptyVillage: "आपका गाँव / शहर",
      locationPreviewEmptyDistrict: "ज़िला",

      phoneLabel: "फ़ोन नंबर",
      phonePlaceholder: "10 अंकों का मोबाइल नंबर (जैसे: 9816012345)",
      whatsappLabel: "व्हाट्सएप नंबर",
      sameAsPhoneLabel: "फ़ोन नंबर के समान",
      whatsappPlaceholder: "10 अंकों का व्हाट्सएप नंबर",
      contactHelperNote:
        "नीचे अपना कॉलिंग फ़ोन नंबर और WhatsApp नंबर डालें — यात्रियों का सीधा मैसेज आपको WhatsApp पर आएगा। अगर आपका फ़ोन और WhatsApp नंबर एक ही है तो दोनों जगह वही डालें, और अगर दोनों अलग-अलग हैं तो अलग-अलग नंबर डालें।",

      photoSpecsTag: "JPG, PNG या WebP • न्यूनतम चौड़ाई 600px",
      choosePhotoBtn: "फ़ोटो अपलोड करें",
      changePhotoBtn: "बदलें",
      removePhotoBtn: "हटाएं",
      photoReadyBadge: "सत्यापन हेतु तैयार",
      platePreviewNoticeLabel: "सूचना:",
      platePreviewNoticeBody:
        "इस बात का ध्यान रखें कि नंबर प्लेट क्लियर दिखनी चाहिए और पीली प्लेट ही होनी चाहिए, अन्यथा जब हमारी टीम इसे चेक करेगी तो पीली प्लेट साफ़-सुथरी न होने पर आपका अकाउंट रिजेक्ट किया जा सकता है।",

      frontPhotoTitle: "सामने की फ़ोटो (नंबर प्लेट साफ़ दिखाई दे)",
      frontPhotoDesc:
        "टैक्सी के सामने की फ़ोटो जिसमें पूरी नंबर प्लेट बिल्कुल साफ़ दिखाई दे। धुंधली या कटी हुई नंबर प्लेट सत्यापन में पास नहीं होगी।",

      verificationNote:
        "सत्यापन सूचना: आपकी द्वारा अपलोड की गई नंबर प्लेट और टैक्सी की फ़ोटो अब एचपी टैक्सी हब (taxihub.in) टीम के पास सत्यापन के लिए जाएँगी। यदि फ़ोटो में कुछ गलत या अमान्य लगता है तो टीम आपको मैसेज करेगी, अन्यथा आपका अकाउंट अप्रूव कर दिया जाएगा।",
      verificationNoteParts: {
        prefix:
          "सत्यापन सूचना: आपकी द्वारा अपलोड की गई नंबर प्लेट और टैक्सी की फ़ोटो अब ",
        boldBrand: "एचपी टैक्सी हब (taxihub.in)",
        suffix:
          " टीम के पास सत्यापन के लिए जाएँगी। यदि फ़ोटो में कुछ गलत या अमान्य लगता है तो टीम आपको मैसेज करेगी, अन्यथा आपका अकाउंट अप्रूव कर दिया जाएगा।",
      },

      declarationTitle:
        "अनिवार्य कानूनी घोषणा (केवल पीली नंबर प्लेट कमर्शियल टैक्सी हेतु)",
      declarationText: {
        part1:
          "यह प्लेटफ़ॉर्म केवल पीली नंबर प्लेट (कमर्शियल) गाड़ियों और टैक्सी ड्राइवरों के लिए बना है — यहाँ सिर्फ़ वही रजिस्टर कर सकते हैं। अगर कोई व्यक्ति अपनी पर्सनल (सफ़ेद नंबर प्लेट) गाड़ी यहाँ रजिस्टर करता है, या इस वेबसाइट से किसी सवारी से बात करके उसे पर्सनल गाड़ी में ले जाते हुए पकड़ा जाता है — जिसे हमारा ",
        boldAi: "AI सिस्टम",
        part2:
          " तुरंत डिटेक्ट कर लेगा — तो उसके ख़िलाफ़ सख़्त कानूनी कार्रवाई की जाएगी और ",
        boldFine: "₹1,00,000 (एक लाख रुपये) तक का जुर्माना",
        part3: " लगेगा। इस बॉक्स पर क्लिक करने का मतलब है कि यह आपकी तरफ़ से एक ",
        boldAgreement: "साइन किया हुआ सहमति डॉक्यूमेंट",
        part4:
          " हमारे पास आ जाएगा कि आप एक टैक्सी ड्राइवर हैं और केवल अपनी रजिस्टर्ड पीली प्लेट टैक्सी का ही इस्तेमाल करेंगे — पर्सनल गाड़ी का नहीं।",
      },
      declarationRequiredHint:
        "अकाउंट सबमिट करने के लिए ऊपर दिए गए अनिवार्य कानूनी घोषणा बॉक्स पर टिक करें।",

      submitBtn: "ड्राइवर अकाउंट सबमिट करें (फ्री)",
      submittingBtn: "फ़ोटो अपलोड और सबमिट हो रहा है...",
      submittingStatusNote:
        "आपकी दोनों सत्यापन फ़ोटो कंप्रेस व अपलोड हो रही हैं और ड्राइवर प्रोफ़ाइल सेव की जा रही है — कृपया पेज खुला रखें...",

      errors: {
        fullName: "कृपया अपना पूरा नाम दर्ज करें।",
        profilePhotoRequired: "कृपया अपनी साफ़ ड्राइवर प्रोफ़ाइल फ़ोटो अपलोड करें।",
        profilePhotoTooLarge:
          "प्रोफ़ाइल फ़ोटो का साइज़ बहुत बड़ा है (अधिकतम 5 MB)। कृपया छोटी फ़ोटो चुनें।",
        profilePhotoTooSmall:
          "प्रोफ़ाइल फ़ोटो बहुत छोटी या धुंधली है (न्यूनतम 200×200px आवश्यक)।",
        taxiNumber: "कृपया सही टैक्सी / गाड़ी रजिस्ट्रेशन नंबर दर्ज करें।",
        duplicateTaxiNumber:
          "यह टैक्सी नंबर पहले से ही एचपी टैक्सी हब पर रजिस्टर्ड है। कृपया अपना गाड़ी नंबर जाँचें या मौजूदा प्रोफ़ाइल अपडेट करने हेतु हमसे संपर्क करें।",
        commercialPermit:
          "कृपया कमर्शियल परमिट के लिए 'हाँ' या 'नहीं' चुनें।",
        vehicleName: "कृपया अपनी गाड़ी का नाम / मॉडल दर्ज करें।",
        capacity: "कृपया गाड़ी की सीटिंग क्षमता चुनें।",
        experienceYears:
          "कृपया वर्षों में सही ड्राइविंग अनुभव दर्ज करें (0 से 60)।",
        location:
          "कृपया उस गाँव, शहर या बाज़ार का नाम लिखें जहाँ आपकी टैक्सी उपलब्ध रहती है।",
        district: "कृपया अपना हिमाचल प्रदेश का ज़िला चुनें।",
        phone: "कृपया सही 10-अंकों का फ़ोन नंबर दर्ज करें।",
        whatsapp: "कृपया सही 10-अंकों का व्हाट्सएप नंबर दर्ज करें।",
        photoRequired: "टैक्सी सत्यापन के लिए यह फ़ोटो अपलोड करना अनिवार्य है।",
        photoInvalidType:
          "अमान्य फ़ाइल प्रकार। कृपया केवल JPG, PNG या WebP फ़ोटो अपलोड करें।",
        photoTooLarge:
          "फ़ोटो का साइज़ बहुत बड़ा है (अधिकतम 10 MB)। कृपया छोटी फ़ोटो चुनें।",
        photoLowResPrefix:
          "फ़ोटो का रेज़ोल्यूशन बहुत कम है (साफ़ दिखने के लिए चौड़ाई कम से कम 600px होनी चाहिए)। चुनी गई फ़ोटो:",
        declaration:
          "सबमिट करने से पहले अनिवार्य पीली-प्लेट कमर्शियल टैक्सी कानूनी घोषणा को स्वीकार करना आवश्यक है।",
        supabaseNotConfigured:
          "डेटाबेस कनेक्शन अभी कॉन्फ़िगर नहीं है। कृपया अपनी Supabase सेटिंग्स जाँचें।",
        uploadFailed:
          "अभी आपकी टैक्सी फ़ोटो अपलोड नहीं हो सकीं। कृपया इंटरनेट कनेक्शन जाँचें और पुनः प्रयास करें।",
        submitFailed:
          "अभी आपकी ड्राइवर प्रोफ़ाइल सबमिट नहीं हो सकी। कृपया कुछ देर बाद पुनः प्रयास करें।",
      },

      successBadge: "समीक्षाधीन • सत्यापन प्रक्रियाधीन",
      successTitle: "ड्राइवर प्रोफ़ाइल समीक्षा हेतु सबमिट हो गई!",
      successDesc:
        "एचपी टैक्सी हब (taxihub.in) पर रजिस्टर करने के लिए धन्यवाद। आपकी प्रोफ़ाइल और फ़ोटो अभी समीक्षा में हैं और सत्यापन पूरा होते ही वेबसाइट पर लाइव हो जाएंगी।",
      summaryHeading: "सबमिट किया गया ड्राइवर विवरण",
      summaryName: "ड्राइवर का नाम",
      summaryTaxiNo: "टैक्सी नंबर",
      summaryPermitYes: "कमर्शियल परमिट: हाँ",
      summaryPermitNo: "कमर्शियल परमिट: नहीं",
      summaryVehicle: "गाड़ी एवं क्षमता",
      summaryExperience: "अनुभव",
      summaryUnion: "टैक्सी यूनियन",
      summaryLocation: "डायरेक्टरी लोकेशन",
      summaryPhone: "कॉल / व्हाट्सएप नंबर",
      summaryPhotos: "अपलोड की गई सत्यापन फ़ोटो",
      frontShort: "सामने की फ़ोटो",
      browseDriversBtn: "सभी टैक्सी ड्राइवर देखें",
      registerAnotherBtn: "एक और टैक्सी रजिस्टर करें",
    },
  },
};

export type Translations = (typeof translations)["en"];

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

const LANG_STORAGE_KEY = "hp_taxi_lang";

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === "hi" || saved === "en") {
        setLangState(saved);
      }
    } catch {
      // Ignore storage access errors in restricted browsers
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute("data-lang", lang);
  }, [lang]);

  const setLang = (nextLang: Language) => {
    setLangState(nextLang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage write errors
    }
  };

  const toggleLang = () => {
    setLang(lang === "en" ? "hi" : "en");
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t: translations[lang],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
