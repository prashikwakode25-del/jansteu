import type { Department, IssueType, Language, ReportStatus, Severity } from '../types';

export const LANGUAGE_LABELS: Record<Language, string> = {
  en: 'English',
  hi: 'हिंदी',
  mr: 'मराठी',
};

export interface Translations {
  brand: string;
  tagline: string;
  nav: {
    map: string;
    report: string;
    dashboard: string;
    profile: string;
    admin: string;
    signIn: string;
    signOut: string;
  };
  landing: {
    badge: string;
    heroTitle: string;
    heroSub: string;
    ctaReport: string;
    ctaMap: string;
    statReported: string;
    statFixed: string;
    statCitizens: string;
    howTitle: string;
    howSub: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    mapPreviewTitle: string;
    mapPreviewSub: string;
    openFullMap: string;
    footerNote: string;
  };
  auth: {
    title: string;
    subtitle: string;
    googleBtn: string;
    orDivider: string;
    loginTab: string;
    signupTab: string;
    nameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    forgotPassword: string;
    resetSent: string;
    submitLogin: string;
    submitSignup: string;
    redirectNotice: string;
  };
  wizard: {
    title: string;
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    uploadTitle: string;
    uploadHint: string;
    cameraBtn: string;
    sampleBtn: string;
    analyzeBtn: string;
    analyzingTitle: string;
    analyzingSub: string;
    aiResultTitle: string;
    issueType: string;
    severity: string;
    department: string;
    description: string;
    nextLocation: string;
    detectGps: string;
    searchPlace: string;
    dragHint: string;
    selectedAddress: string;
    wardLabel: string;
    duplicateTitle: string;
    duplicateSub: string;
    supportInstead: string;
    supportedSuccess: string;
    nextLetter: string;
    letterTitle: string;
    voiceBtn: string;
    voiceListening: string;
    regenerateBtn: string;
    submitReport: string;
    submitting: string;
    sendEmail: string;
    shareWhatsapp: string;
    downloadPdf: string;
    back: string;
    successTitle: string;
    successSub: string;
    reportIdLabel: string;
    viewReport: string;
    reportAnother: string;
  };
  map: {
    nearMe: string;
    heatmap: string;
    pinsView: string;
    within500m: string;
    allTypes: string;
    allStatuses: string;
    allDistances: string;
    within1km: string;
    within3km: string;
    within5km: string;
    supportIssue: string;
    supported: string;
    viewDetails: string;
    emptyFilter: string;
  };
  detail: {
    backToMap: string;
    timelineTitle: string;
    beforeAfterTitle: string;
    beforeLabel: string;
    afterLabel: string;
    escalateTitle: string;
    escalateDesc: string;
    escalateBtn: string;
    escalateDraftTitle: string;
    commentsTitle: string;
    commentPlaceholder: string;
    postComment: string;
    signInToInteract: string;
    departmentLabel: string;
    wardLabel: string;
    reportedBy: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    totalReports: string;
    percentFixed: string;
    avgFixTime: string;
    daysUnit: string;
    byCategoryTitle: string;
    overTimeTitle: string;
    wardSpeedTitle: string;
    hotspotsTitle: string;
    wardCol: string;
    fixedCol: string;
    avgDaysCol: string;
  };
  profile: {
    title: string;
    myReports: string;
    supportedReports: string;
    badgesTitle: string;
    languagePref: string;
    noReportsYet: string;
    noSupportedYet: string;
    badgeFirstTitle: string;
    badgeFirstDesc: string;
    badgeFiveTitle: string;
    badgeFiveDesc: string;
    badgeHeroTitle: string;
    badgeHeroDesc: string;
  };
  admin: {
    title: string;
    subtitle: string;
    accessDenied: string;
    searchPlaceholder: string;
    seedDemoBtn: string;
    seeding: string;
    statusCol: string;
    issueCol: string;
    wardCol: string;
    afterPhotoCol: string;
    uploadAfter: string;
  };
  issues: Record<IssueType, string>;
  statuses: Record<ReportStatus, string>;
  severities: Record<Severity, string>;
  departments: Record<Department, string>;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    brand: 'JanSetu',
    tagline: "Snap it. Report it. Track it until it's fixed.",
    nav: {
      map: 'Live Map',
      report: 'Report',
      dashboard: 'Insights',
      profile: 'Profile',
      admin: 'Admin',
      signIn: 'Sign In',
      signOut: 'Sign Out',
    },
    landing: {
      badge: 'Pune Civic Action Network',
      heroTitle: "Snap it. Report it. Track it until it's fixed.",
      heroSub:
        'Report potholes, overflowing garbage, broken streetlights, water leaks, and drainage issues across Pune with instant photo analysis and transparent municipal tracking.',
      ctaReport: 'Report an Issue',
      ctaMap: 'Explore Live Map',
      statReported: 'Issues Reported',
      statFixed: 'Issues Fixed',
      statCitizens: 'Active Citizens',
      howTitle: 'How JanSetu works',
      howSub: 'From a quick smartphone photo to verified resolution in three clear steps.',
      step1Title: '01. Snap & AI Diagnose',
      step1Desc:
        'Capture or upload a photo. Gemini AI automatically classifies the issue type, severity, and responsible Pune Municipal department.',
      step2Title: '02. Pinpoint & Check Nearby',
      step2Desc:
        'Confirm your GPS location on Google Maps, check if a neighbour already reported it within 50 m, or generate a formal complaint letter in your language.',
      step3Title: '03. Track Until Fixed',
      step3Desc:
        'Follow live status updates from Reported to Fixed, rally citizen upvotes, and compare before-and-after repair photos.',
      mapPreviewTitle: 'Live Civic Pulse across Pune',
      mapPreviewSub:
        'Real-time reports spanning Shivajinagar, Kothrud, Hinjewadi, Hadapsar, and Viman Nagar.',
      openFullMap: 'Open Full Map',
      footerNote: 'JanSetu · Built for transparent civic accountability in Pune, India.',
    },
    auth: {
      title: 'Join JanSetu Pune',
      subtitle: 'Sign in to report civic issues, support neighbours, and track resolutions.',
      googleBtn: 'Continue with Google',
      orDivider: 'or continue with email',
      loginTab: 'Sign In',
      signupTab: 'Create Account',
      nameLabel: 'Full Name',
      emailLabel: 'Email Address',
      passwordLabel: 'Password',
      forgotPassword: 'Forgot password?',
      resetSent: 'Password reset link sent to your email.',
      submitLogin: 'Sign In',
      submitSignup: 'Create Citizen Account',
      redirectNotice: 'Authentication required to submit reports or access citizen dashboard.',
    },
    wizard: {
      title: 'Report a Civic Issue',
      step1: 'Photo',
      step2: 'AI Analysis',
      step3: 'Location',
      step4: 'Complaint Letter',
      uploadTitle: 'Upload or capture a clear photo of the issue',
      uploadHint: 'JPEG, PNG, or WebP. Clear daylight shots help Gemini diagnose faster.',
      cameraBtn: 'Take Photo / Upload',
      sampleBtn: 'Use Sample Pothole Photo',
      analyzeBtn: 'Analyze Photo with AI',
      analyzingTitle: 'Analysing your photo...',
      analyzingSub: 'Identifying issue category, severity, and responsible PMC department.',
      aiResultTitle: 'AI Assessment (Editable)',
      issueType: 'Issue Type',
      severity: 'Severity',
      department: 'Responsible Department',
      description: 'Short Description',
      nextLocation: 'Confirm & Set Location',
      detectGps: 'Detect My GPS',
      searchPlace: 'Search Pune street or landmark...',
      dragHint: 'Drag the saffron pin on the map to adjust the exact spot.',
      selectedAddress: 'Detected Address',
      wardLabel: 'Pune Ward',
      duplicateTitle: 'Already reported nearby. Support it instead?',
      duplicateSub: 'We found a matching active report within 50 m of this spot.',
      supportInstead: 'Support Existing Report',
      supportedSuccess: 'Supported! Your upvote strengthens priority.',
      nextLetter: 'Generate Complaint Letter',
      letterTitle: 'Formal Complaint Letter',
      voiceBtn: 'Add Voice Details',
      voiceListening: 'Listening... speak now',
      regenerateBtn: 'Regenerate in Language',
      submitReport: 'Submit Report',
      submitting: 'Submitting report...',
      sendEmail: 'Send via Email',
      shareWhatsapp: 'Share on WhatsApp',
      downloadPdf: 'Download PDF',
      back: 'Back',
      successTitle: 'Report Submitted Successfully!',
      successSub: 'Your civic complaint is now live on the Pune map and queued for municipal review.',
      reportIdLabel: 'Report Reference ID',
      viewReport: 'Track Report Status',
      reportAnother: 'Report Another Issue',
    },
    map: {
      nearMe: 'Near Me',
      heatmap: 'Heatmap',
      pinsView: 'Issue Pins',
      within500m: 'issues within 500 m of you',
      allTypes: 'All Types',
      allStatuses: 'All Statuses',
      allDistances: 'All Pune',
      within1km: 'Within 1 km',
      within3km: 'Within 3 km',
      within5km: 'Within 5 km',
      supportIssue: 'Support',
      supported: 'Supported',
      viewDetails: 'Full Details & Comments',
      emptyFilter: 'No civic issues match the active filters.',
    },
    detail: {
      backToMap: 'Back to Live Map',
      timelineTitle: 'Resolution Timeline',
      beforeAfterTitle: 'Before & After Repair Verification',
      beforeLabel: 'Before',
      afterLabel: 'After Fix',
      escalateTitle: 'Unresolved for over 7 days',
      escalateDesc:
        'This issue has remained in Reported status for more than 7 days. Draft a formal escalation reminder to the PMC Municipal Commissioner.',
      escalateBtn: 'Escalate to Higher Authority',
      escalateDraftTitle: 'AI Escalation Reminder Draft',
      commentsTitle: 'Citizen & Official Updates',
      commentPlaceholder: 'Add a ground update or comment...',
      postComment: 'Post Comment',
      signInToInteract: 'Sign in to upvote or post a comment.',
      departmentLabel: 'Department',
      wardLabel: 'Ward',
      reportedBy: 'Reported by',
    },
    dashboard: {
      title: 'Pune Civic Insights',
      subtitle: 'City-wide resolution performance, category breakdowns, and ward accountability.',
      totalReports: 'Total Reports',
      percentFixed: 'Resolution Rate',
      avgFixTime: 'Avg Fix Time',
      daysUnit: 'days',
      byCategoryTitle: 'Issues by Category',
      overTimeTitle: 'Reports & Fixes Over Time',
      wardSpeedTitle: 'Pune Wards Ranked by Fix Speed',
      hotspotsTitle: 'Top 5 Priority Hotspots',
      wardCol: 'Ward',
      fixedCol: 'Fixed',
      avgDaysCol: 'Avg Time',
    },
    profile: {
      title: 'Citizen Profile',
      myReports: 'My Reports',
      supportedReports: 'Supported Issues',
      badgesTitle: 'Civic Badges',
      languagePref: 'Preferred Language',
      noReportsYet: 'You have not reported any issues yet.',
      noSupportedYet: 'You have not supported any nearby issues yet.',
      badgeFirstTitle: 'First Report',
      badgeFirstDesc: 'Submitted your first verified civic report.',
      badgeFiveTitle: '5 Reports',
      badgeFiveDesc: 'Reported 5 civic problems to improve Pune.',
      badgeHeroTitle: 'Community Hero',
      badgeHeroDesc: '10+ combined reports and citizen upvotes.',
    },
    admin: {
      title: 'Municipal Admin Console',
      subtitle: 'Update issue statuses, assign resolution milestones, and upload after-repair photos.',
      accessDenied: 'Admin access required. Sign in with a municipal administrator account.',
      searchPlaceholder: 'Search by ID, address, or ward...',
      seedDemoBtn: 'Sync Demo Pune Reports to Firestore',
      seeding: 'Syncing...',
      statusCol: 'Status',
      issueCol: 'Issue & Location',
      wardCol: 'Ward',
      afterPhotoCol: 'Verification Photo',
      uploadAfter: 'Upload After Photo',
    },
    issues: {
      Pothole: 'Pothole',
      Garbage: 'Garbage',
      'Broken Streetlight': 'Broken Streetlight',
      'Water Leak': 'Water Leak',
      Drainage: 'Drainage',
      'Illegal Dumping': 'Illegal Dumping',
    },
    statuses: {
      Reported: 'Reported',
      Acknowledged: 'Acknowledged',
      'In Progress': 'In Progress',
      Fixed: 'Fixed',
    },
    severities: {
      low: 'Low',
      medium: 'Medium',
      high: 'High',
    },
    departments: {
      Roads: 'Roads',
      Sanitation: 'Sanitation',
      Electricity: 'Electricity',
      'Water Supply': 'Water Supply',
      Drainage: 'Drainage',
    },
  },
  hi: {
    brand: 'जनसेतु',
    tagline: 'फ़ोटो लें। शिकायत दर्ज करें। ठीक होने तक ट्रैक करें।',
    nav: {
      map: 'लाइव मैप',
      report: 'रिपोर्ट करें',
      dashboard: 'डैशबोर्ड',
      profile: 'प्रोफ़ाइल',
      admin: 'एडमिन',
      signIn: 'लॉग इन',
      signOut: 'लॉग आउट',
    },
    landing: {
      badge: 'पुणे नागरिक सहभागिता मंच',
      heroTitle: 'फ़ोटो लें। शिकायत दर्ज करें। ठीक होने तक ट्रैक करें।',
      heroSub:
        'पुणे में गड्ढे, कचरा, खराब स्ट्रीटलाइट, पानी रिसाव और ड्रेनेज समस्याओं की रिपोर्ट फ़ोटो और AI विश्लेषण के साथ तुरंत दर्ज करें।',
      ctaReport: 'समस्या रिपोर्ट करें',
      ctaMap: 'लाइव मैप देखें',
      statReported: 'दर्ज शिकायतें',
      statFixed: 'हल हुई समस्याएं',
      statCitizens: 'सक्रिय नागरिक',
      howTitle: 'जनसेतु कैसे काम करता है',
      howSub: 'एक फ़ोटो से लेकर सत्यापित समाधान तक तीन आसान चरण।',
      step1Title: '01. फ़ोटो और AI जांच',
      step1Desc:
        'समस्या की फ़ोटो अपलोड करें। Gemini AI अपने आप समस्या का प्रकार, गंभीरता और संबंधित विभाग पहचान लेता है।',
      step2Title: '02. लोकेशन और डुप्लिकेट जांच',
      step2Desc:
        'Google Maps पर लोकेशन सेट करें, 50 मीटर के भीतर पहले से दर्ज रिपोर्ट को सपोर्ट करें या अपनी भाषा में पत्र तैयार करें।',
      step3Title: '03. समाधान तक ट्रैकिंग',
      step3Desc:
        'शिकायत की स्थिति को "दर्ज" से "ठीक हुआ" तक ट्रैक करें और मरम्मत से पहले और बाद की फ़ोटो देखें।',
      mapPreviewTitle: 'पुणे का लाइव नागरिक मैप',
      mapPreviewSub: 'शिवाजीनगर, कोथरूड, हिंजवडी, हडपसर और विमान नगर की ताज़ा रिपोर्ट।',
      openFullMap: 'पूरा मैप खोलें',
      footerNote: 'जनसेतु · पुणे में पारदर्शी नागरिक जवाबदेही के लिए।',
    },
    auth: {
      title: 'जनसेतु पुणे से जुड़ें',
      subtitle: 'समस्या रिपोर्ट करने और ट्रैक करने के लिए साइन इन करें।',
      googleBtn: 'Google से जारी रखें',
      orDivider: 'या ईमेल से जारी रखें',
      loginTab: 'लॉग इन',
      signupTab: 'नया खाता',
      nameLabel: 'पूरा नाम',
      emailLabel: 'ईमेल पता',
      passwordLabel: 'पासवर्ड',
      forgotPassword: 'पासवर्ड भूल गए?',
      resetSent: 'पासवर्ड रीसेट लिंक आपके ईमेल पर भेजा गया है।',
      submitLogin: 'लॉग इन करें',
      submitSignup: 'नागरिक खाता बनाएं',
      redirectNotice: 'रिपोर्ट दर्ज करने के लिए लॉग इन आवश्यक है।',
    },
    wizard: {
      title: 'नागरिक समस्या रिपोर्ट करें',
      step1: 'फ़ोटो',
      step2: 'AI विश्लेषण',
      step3: 'स्थान',
      step4: 'शिकायत पत्र',
      uploadTitle: 'समस्या की स्पष्ट फ़ोटो अपलोड करें',
      uploadHint: 'JPEG, PNG या WebP। दिन के उजाले की फ़ोटो बेहतर होती है।',
      cameraBtn: 'फ़ोटो लें / अपलोड करें',
      sampleBtn: 'सैंपल फ़ोटो उपयोग करें',
      analyzeBtn: 'AI से फ़ोटो जांचें',
      analyzingTitle: 'आपकी फ़ोटो का विश्लेषण हो रहा है...',
      analyzingSub: 'समस्या का प्रकार, गंभीरता और संबंधित PMC विभाग पहचाना जा रहा है।',
      aiResultTitle: 'AI विश्लेषण (संपादन योग्य)',
      issueType: 'समस्या का प्रकार',
      severity: 'गंभीरता',
      department: 'जिम्मेदार विभाग',
      description: 'संक्षिप्त विवरण',
      nextLocation: 'पुष्टि करें और स्थान चुनें',
      detectGps: 'मेरा GPS पहचानें',
      searchPlace: 'पुणे में सड़क या क्षेत्र खोजें...',
      dragHint: 'सही स्थान चुनने के लिए मैप पर पिन को ड्रैग करें।',
      selectedAddress: 'पहचाना गया पता',
      wardLabel: 'पुणे वार्ड',
      duplicateTitle: 'पास में पहले से रिपोर्ट दर्ज है। इसे सपोर्ट करें?',
      duplicateSub: '50 मीटर के भीतर इसी प्रकार की सक्रिय शिकायत मिली है।',
      supportInstead: 'मौजूदा रिपोर्ट को सपोर्ट करें',
      supportedSuccess: 'सपोर्ट दर्ज! आपका वोट प्राथमिकता बढ़ाता है।',
      nextLetter: 'शिकायत पत्र तैयार करें',
      letterTitle: 'औपचारिक शिकायत पत्र',
      voiceBtn: 'आवाज़ से विवरण जोड़ें',
      voiceListening: 'सुन रहे हैं... अब बोलें',
      regenerateBtn: 'भाषा में फिर से लिखें',
      submitReport: 'रिपोर्ट सबमिट करें',
      submitting: 'सबमिट हो रहा है...',
      sendEmail: 'ईमेल से भेजें',
      shareWhatsapp: 'WhatsApp पर शेयर करें',
      downloadPdf: 'PDF डाउनलोड करें',
      back: 'पीछे',
      successTitle: 'शिकायत सफलतापूर्वक दर्ज!',
      successSub: 'आपकी रिपोर्ट पुणे लाइव मैप पर प्रकाशित हो चुकी है।',
      reportIdLabel: 'रिपोर्ट संदर्भ आईडी',
      viewReport: 'स्थिति ट्रैक करें',
      reportAnother: 'एक और समस्या रिपोर्ट करें',
    },
    map: {
      nearMe: 'मेरे पास',
      heatmap: 'हीटमैप',
      pinsView: 'पिन व्यू',
      within500m: 'समस्याएं आपके 500 मीटर के भीतर',
      allTypes: 'सभी प्रकार',
      allStatuses: 'सभी स्थितियाँ',
      allDistances: 'पूरा पुणे',
      within1km: '1 किमी के भीतर',
      within3km: '3 किमी के भीतर',
      within5km: '5 किमी के भीतर',
      supportIssue: 'सपोर्ट करें',
      supported: 'सपोर्ट किया गया',
      viewDetails: 'पूरा विवरण और टिप्पणियाँ',
      emptyFilter: 'चयनित फ़िल्टर से कोई शिकायत नहीं मिली।',
    },
    detail: {
      backToMap: 'लाइव मैप पर लौटें',
      timelineTitle: 'समाधान समयरेखा',
      beforeAfterTitle: 'मरम्मत से पहले और बाद की तुलना',
      beforeLabel: 'पहले',
      afterLabel: 'मरम्मत के बाद',
      escalateTitle: '7 दिनों से अधिक लंबित',
      escalateDesc:
        'यह शिकायत 7 दिनों से अधिक समय से लंबित है। उच्च अधिकारी को औपचारिक अनुस्मारक भेजें।',
      escalateBtn: 'उच्च अधिकारी को एस्केलेट करें',
      escalateDraftTitle: 'AI एस्केलेशन पत्र मसौदा',
      commentsTitle: 'नागरिक और आधिकारिक टिप्पणियाँ',
      commentPlaceholder: 'अपनी टिप्पणी या अपडेट लिखें...',
      postComment: 'टिप्पणी भेजें',
      signInToInteract: 'वोट या टिप्पणी करने के लिए साइन इन करें।',
      departmentLabel: 'विभाग',
      wardLabel: 'वार्ड',
      reportedBy: 'रिपोर्टकर्ता',
    },
    dashboard: {
      title: 'पुणे नागरिक डेटा डैशबोर्ड',
      subtitle: 'शहर-व्यापी शिकायत निवारण दर, श्रेणी विश्लेषण और वार्ड रैंकिंग।',
      totalReports: 'कुल रिपोर्ट',
      percentFixed: 'समाधान दर',
      avgFixTime: 'औसत सुधार समय',
      daysUnit: 'दिन',
      byCategoryTitle: 'श्रेणी के अनुसार समस्याएं',
      overTimeTitle: 'समय के साथ रिपोर्ट और समाधान',
      wardSpeedTitle: 'सुधार गति के अनुसार पुणे वार्ड',
      hotspotsTitle: 'शीर्ष 5 हॉटस्पॉट',
      wardCol: 'वार्ड',
      fixedCol: 'सुधार',
      avgDaysCol: 'औसत समय',
    },
    profile: {
      title: 'नागरिक प्रोफ़ाइल',
      myReports: 'मेरी रिपोर्ट',
      supportedReports: 'सपोर्ट की गई रिपोर्ट',
      badgesTitle: 'नागरिक बैज',
      languagePref: 'पसंदीदा भाषा',
      noReportsYet: 'आपने अभी तक कोई शिकायत दर्ज नहीं की है।',
      noSupportedYet: 'आपने अभी तक किसी रिपोर्ट को सपोर्ट नहीं किया है।',
      badgeFirstTitle: 'पहली रिपोर्ट',
      badgeFirstDesc: 'अपनी पहली नागरिक शिकायत दर्ज की।',
      badgeFiveTitle: '5 रिपोर्ट',
      badgeFiveDesc: 'पुणे को बेहतर बनाने के लिए 5 रिपोर्ट दर्ज कीं।',
      badgeHeroTitle: 'कम्युनिटी हीरो',
      badgeHeroDesc: '10+ कुल रिपोर्ट और नागरिक सपोर्ट।',
    },
    admin: {
      title: 'म्यूनिसिपल एडमिन पैनल',
      subtitle: 'शिकायत की स्थिति बदलें और मरम्मत के बाद की फ़ोटो अपलोड करें।',
      accessDenied: 'एडमिन अनुमति आवश्यक है। कृपया एडमिन खाते से लॉग इन करें।',
      searchPlaceholder: 'आईडी, पता या वार्ड खोजें...',
      seedDemoBtn: 'पुणे डेमो डेटा Firestore में सिंक करें',
      seeding: 'सिंक हो रहा है...',
      statusCol: 'स्थिति',
      issueCol: 'समस्या और स्थान',
      wardCol: 'वार्ड',
      afterPhotoCol: 'मरम्मत फ़ोटो',
      uploadAfter: 'आफ़्टर फ़ोटो अपलोड करें',
    },
    issues: {
      Pothole: 'गड्ढा (Pothole)',
      Garbage: 'कचरा',
      'Broken Streetlight': 'खराब स्ट्रीटलाइट',
      'Water Leak': 'पानी रिसाव',
      Drainage: 'ड्रेनेज / जलजमाव',
      'Illegal Dumping': 'अवैध कचरा डंपिंग',
    },
    statuses: {
      Reported: 'दर्ज (Reported)',
      Acknowledged: 'स्वीकृत',
      'In Progress': 'प्रगति पर',
      Fixed: 'ठीक हुआ',
    },
    severities: {
      low: 'कम',
      medium: 'मध्यम',
      high: 'गंभीर',
    },
    departments: {
      Roads: 'सड़क विभाग',
      Sanitation: 'स्वच्छता विभाग',
      Electricity: 'विद्युत विभाग',
      'Water Supply': 'जल आपूर्ति',
      Drainage: 'ड्रेनेज विभाग',
    },
  },
  mr: {
    brand: 'जनसेतु',
    tagline: 'फोटो काढा. तक्रार नोंदवा. काम पूर्ण होईपर्यंत ट्रॅक करा.',
    nav: {
      map: 'लाइव्ह मॅप',
      report: 'तक्रार नोंदवा',
      dashboard: 'डॅशबोर्ड',
      profile: 'प्रोफाइल',
      admin: 'अ‍ॅडमिन',
      signIn: 'लॉग इन',
      signOut: 'लॉग आउट',
    },
    landing: {
      badge: 'पुणे नागरी कृती नेटवर्क',
      heroTitle: 'फोटो काढा. तक्रार नोंदवा. काम पूर्ण होईपर्यंत ट्रॅक करा.',
      heroSub:
        'पुण्यातील खड्डे, कचरा, बंद पथदिवे, पाणी गळती आणि ड्रेनेज समस्या फोटो आणि AI विश्लेषणासह तत्काळ नोंदवा.',
      ctaReport: 'समस्या नोंदवा',
      ctaMap: 'लाइव्ह मॅप पहा',
      statReported: 'नोंदवलेल्या तक्रारी',
      statFixed: 'सोडवलेल्या समस्या',
      statCitizens: 'सक्रिय नागरिक',
      howTitle: 'जनसेतु कसे कार्य करते',
      howSub: 'फोटोपासून ते प्रत्यक्ष निराकरणापर्यंत तीन सोपे टप्पे.',
      step1Title: '०१. फोटो व AI तपासणी',
      step1Desc:
        'समस्येचा फोटो अपलोड करा. Gemini AI तक्रारीचा प्रकार, तीव्रता आणि संबंधित महापालिका विभाग आपोआप ओळखतो.',
      step2Title: '०२. अचूक ठिकाण व जवळील तपासणी',
      step2Desc:
        'Google Maps वर ठिकाण निश्चित करा, ५० मीटरमधील जुन्या तक्रारीला पाठिंबा द्या किंवा तुमच्या भाषेत अर्ज तयार करा.',
      step3Title: '०३. पूर्ण होईपर्यंत पाठपुरावा',
      step3Desc:
        'तक्रारीची स्थिती पहा, नागरिकांचा पाठिंबा मिळवा आणि दुरुस्तीपूर्वी व नंतरचे फोटो तपासा.',
      mapPreviewTitle: 'पुण्यातील थेट नागरी स्थिती',
      mapPreviewSub: 'शिवाजीनगर, कोथरूड, हिंजवडी, हडपसर आणि विमान नगरमधील ताज्या तक्रारी.',
      openFullMap: 'पूर्ण मॅप उघडा',
      footerNote: 'जनसेतु · पुण्यातील पारदर्शक नागरी प्रशासनासाठी.',
    },
    auth: {
      title: 'जनसेतु पुणेमध्ये सहभागी व्हा',
      subtitle: 'तक्रारी नोंदवण्यासाठी आणि शेजाऱ्यांना पाठिंबा देण्यासाठी साइन इन करा.',
      googleBtn: 'Google ने पुढे जा',
      orDivider: 'किंवा ईमेलने लॉग इन करा',
      loginTab: 'लॉग इन',
      signupTab: 'नवीन खाते',
      nameLabel: 'पूर्ण नाव',
      emailLabel: 'ईमेल पत्ता',
      passwordLabel: 'पासवर्ड',
      forgotPassword: 'पासवर्ड विसरलात?',
      resetSent: 'पासवर्ड रीसेट लिंक तुमच्या ईमेलवर पाठवली आहे.',
      submitLogin: 'लॉग इन करा',
      submitSignup: 'नागरी खाते तयार करा',
      redirectNotice: 'तक्रार नोंदवण्यासाठी लॉग इन आवश्यक आहे.',
    },
    wizard: {
      title: 'नागरी समस्या नोंदवा',
      step1: 'फोटो',
      step2: 'AI विश्लेषण',
      step3: 'ठिकाण',
      step4: 'तक्रार पत्र',
      uploadTitle: 'समस्येचा स्पष्ट फोटो अपलोड करा',
      uploadHint: 'JPEG, PNG किंवा WebP. दिवसाच्या उजेडातील फोटो अधिक अचूक असतात.',
      cameraBtn: 'फोटो काढा / अपलोड करा',
      sampleBtn: 'नमुना फोटो वापरा',
      analyzeBtn: 'AI ने फोटो तपासा',
      analyzingTitle: 'तुमच्या फोटोचे विश्लेषण सुरू आहे...',
      analyzingSub: 'समस्येचा प्रकार, तीव्रता आणि संबंधित PMC विभाग ओळखला जात आहे.',
      aiResultTitle: 'AI निष्कर्ष (संपादन योग्य)',
      issueType: 'समस्येचा प्रकार',
      severity: 'तीव्रता',
      department: 'संबंधित विभाग',
      description: 'थोडक्यात वर्णन',
      nextLocation: 'निश्चित करा व ठिकाण निवडा',
      detectGps: 'माझे GPS शोधा',
      searchPlace: 'पुण्यातील रस्ता किंवा परिसर शोधा...',
      dragHint: 'अचूक ठिकाणासाठी मॅपवरील पिन ड्रॅग करा.',
      selectedAddress: 'ओळखलेला पत्ता',
      wardLabel: 'पुणे प्रभाग',
      duplicateTitle: 'जवळपास आधीच तक्रार नोंदवली आहे. पाठिंबा द्यायचा का?',
      duplicateSub: '५० मीटरच्या आत याच प्रकारची सक्रिय तक्रार आढळली आहे.',
      supportInstead: 'विद्यमान तक्रारीला पाठिंबा द्या',
      supportedSuccess: 'पाठिंबा नोंदवला! तुमचे मत प्राधान्य वाढवते.',
      nextLetter: 'तक्रार पत्र तयार करा',
      letterTitle: 'औपचारिक तक्रार पत्र',
      voiceBtn: 'आवाजाने माहिती जोडा',
      voiceListening: 'ऐकत आहोत... आता बोला',
      regenerateBtn: 'या भाषेत पुन्हा लिहा',
      submitReport: 'तक्रार सबमिट करा',
      submitting: 'सबमिट होत आहे...',
      sendEmail: 'ईमेलद्वारे पाठवा',
      shareWhatsapp: 'WhatsApp वर शेअर करा',
      downloadPdf: 'PDF डाउनलोड करा',
      back: 'मागे',
      successTitle: 'तक्रार यशस्वीरित्या नोंदवली!',
      successSub: 'तुमची तक्रार पुणे लाइव्ह मॅपवर प्रसिद्ध झाली आहे.',
      reportIdLabel: 'तक्रार संदर्भ क्रमांक',
      viewReport: 'स्थिती पहा',
      reportAnother: 'आणखी एक समस्या नोंदवा',
    },
    map: {
      nearMe: 'माझ्या जवळ',
      heatmap: 'हीटमॅप',
      pinsView: 'पिन व्ह्यू',
      within500m: 'समस्या तुमच्या ५०० मीटरच्या परिसरात',
      allTypes: 'सर्व प्रकार',
      allStatuses: 'सर्व स्थिती',
      allDistances: 'संपूर्ण पुणे',
      within1km: '१ किमीच्या आत',
      within3km: '३ किमीच्या आत',
      within5km: '५ किमीच्या आत',
      supportIssue: 'पाठिंबा द्या',
      supported: 'पाठिंबा दिला',
      viewDetails: 'संपूर्ण तपशील व टिप्पण्या',
      emptyFilter: 'निवडलेल्या फिल्टरनुसार कोणतीही तक्रार आढळली नाही.',
    },
    detail: {
      backToMap: 'लाइव्ह मॅपवर परत जा',
      timelineTitle: 'निराकरण वेळापत्रक',
      beforeAfterTitle: 'दुरुस्तीपूर्वी व नंतरची तुलना',
      beforeLabel: 'पूर्वी',
      afterLabel: 'दुरुस्तीनंतर',
      escalateTitle: '७ दिवसांपेक्षा जास्त प्रलंबित',
      escalateDesc:
        'ही तक्रार ७ दिवसांपेक्षा जास्त काळ प्रलंबित आहे. वरिष्ठ अधिकाऱ्यांना स्मरणपत्र पाठवा.',
      escalateBtn: 'वरिष्ठ अधिकाऱ्यांकडे पाठपुरावा करा',
      escalateDraftTitle: 'AI स्मरणपत्र मसुदा',
      commentsTitle: 'नागरिक व अधिकृत अद्यतने',
      commentPlaceholder: 'सद्यस्थिती किंवा टिप्पणी लिहा...',
      postComment: 'टिप्पणी पाठवा',
      signInToInteract: 'पाठिंबा देण्यासाठी किंवा टिप्पणी करण्यासाठी लॉग इन करा.',
      departmentLabel: 'विभाग',
      wardLabel: 'प्रभाग',
      reportedBy: 'तक्रारदार',
    },
    dashboard: {
      title: 'पुणे नागरी कामकाज डॅशबोर्ड',
      subtitle: 'शहरभरातील तक्रार निवारण वेग, वर्गवारी आणि प्रभाग क्रमवारी.',
      totalReports: 'एकूण तक्रारी',
      percentFixed: 'निराकरण दर',
      avgFixTime: 'सरासरी निवारण वेळ',
      daysUnit: 'दिवस',
      byCategoryTitle: 'प्रकारानुसार तक्रारी',
      overTimeTitle: 'वेळेनुसार तक्रारी व निराकरण',
      wardSpeedTitle: 'निवारण वेगानुसार पुणे प्रभाग',
      hotspotsTitle: 'प्रमुख ५ हॉटस्पॉट्स',
      wardCol: 'प्रभाग',
      fixedCol: 'पूर्ण',
      avgDaysCol: 'सरासरी वेळ',
    },
    profile: {
      title: 'नागरिक प्रोफाइल',
      myReports: 'माझ्या तक्रारी',
      supportedReports: 'पाठिंबा दिलेल्या तक्रारी',
      badgesTitle: 'नागरी बॅजेस',
      languagePref: 'पसंतीची भाषा',
      noReportsYet: 'तुम्ही अद्याप कोणतीही तक्रार नोंदवलेली नाही.',
      noSupportedYet: 'तुम्ही अद्याप कोणत्याही तक्रारीला पाठिंबा दिलेला नाही.',
      badgeFirstTitle: 'पहिली तक्रार',
      badgeFirstDesc: 'तुमची पहिली नागरी तक्रार नोंदवली.',
      badgeFiveTitle: '५ तक्रारी',
      badgeFiveDesc: 'पुणे सुधारण्यासाठी ५ समस्या नोंदवल्या.',
      badgeHeroTitle: 'कम्युनिटी हीरो',
      badgeHeroDesc: '१०+ एकत्रित तक्रारी आणि पाठिंबा.',
    },
    admin: {
      title: 'महापालिका अ‍ॅडमिन कन्सोल',
      subtitle: 'तक्रारीची स्थिती बदला आणि दुरुस्तीनंतरचा फोटो अपलोड करा.',
      accessDenied: 'अ‍ॅडमिन प्रवेश आवश्यक आहे. कृपया अ‍ॅडमिन खात्याने लॉग इन करा.',
      searchPlaceholder: 'आयडी, पत्ता किंवा प्रभाग शोधा...',
      seedDemoBtn: 'पुणे डेमो डेटा Firestore मध्ये सिंक करा',
      seeding: 'सिंक होत आहे...',
      statusCol: 'स्थिती',
      issueCol: 'समस्या व ठिकाण',
      wardCol: 'प्रभाग',
      afterPhotoCol: 'दुरुस्ती फोटो',
      uploadAfter: 'नंतरचा फोटो अपलोड करा',
    },
    issues: {
      Pothole: 'खड्डा (Pothole)',
      Garbage: 'कचरा',
      'Broken Streetlight': 'बंद पथदिवा',
      'Water Leak': 'पाणी गळती',
      Drainage: 'ड्रेनेज / गटार',
      'Illegal Dumping': 'बेकायदेशीर कचरा टाकणे',
    },
    statuses: {
      Reported: 'नोंदवलेली',
      Acknowledged: 'मान्य केलेली',
      'In Progress': 'काम सुरू',
      Fixed: 'दुरुस्त झाली',
    },
    severities: {
      low: 'कमी',
      medium: 'मध्यम',
      high: 'तीव्र',
    },
    departments: {
      Roads: 'रस्ते विभाग',
      Sanitation: 'स्वच्छता विभाग',
      Electricity: 'विद्युत विभाग',
      'Water Supply': 'पाणी पुरवठा',
      Drainage: 'ड्रेनेज विभाग',
    },
  },
};
