import type { CVData, TemplateId } from './schema';

export type CareerTrackId =
  | 'fresh'
  | 'accounting'
  | 'sales'
  | 'marketing'
  | 'admin_hr'
  | 'tech'
  | 'engineering'
  | 'medical'
  | 'operations';

export interface BilingualSuggestion {
  en: string;
  ar: string;
}

export interface SummaryPreset {
  id: string;
  arTitle: string;
  enTitle: string;
  arMeaning: string;
  en: string; // supports {ROLE} token replaced with user's title or track defaultRole
}

export interface SkillPresetGroup {
  category: string;
  arCat: string;
  items: string[];
}

export interface ProjectStarter {
  arTitle: string;
  enTitle: string;
  name: string;
  stack: string;
  dates: string;
  bullets: string[];
}

export interface CareerTrack {
  id: CareerTrackId;
  arLabel: string;
  enLabel: string;
  arDesc: string;
  enDesc: string;
  recommendedTemplate: TemplateId;
  defaultRole: string;
  titles: BilingualSuggestion[];
  summaries: SummaryPreset[];
  experienceRoles: BilingualSuggestion[];
  experienceBullets: BilingualSuggestion[];
  projectExamples: ProjectStarter[];
  skillGroups: SkillPresetGroup[];
  certifications: BilingualSuggestion[];
  // Never contains fake personal contact info (fullName, email, phone, location, links)
  starterCv: Omit<CVData, 'fullName' | 'email' | 'phone' | 'location' | 'links'>;
}

export const CITY_SUGGESTIONS: BilingualSuggestion[] = [
  { en: 'Cairo, Egypt', ar: 'القاهرة' },
  { en: 'Giza, Egypt', ar: 'الجيزة' },
  { en: 'Alexandria, Egypt', ar: 'الإسكندرية' },
  { en: 'Port Said, Egypt', ar: 'بورسعيد' },
  { en: 'Mansoura, Egypt', ar: 'المنصورة' },
  { en: 'Tanta, Egypt', ar: 'طنطا' },
  { en: 'Riyadh, Saudi Arabia', ar: 'الرياض' },
  { en: 'Dubai, UAE', ar: 'دبي' },
  { en: 'Remote', ar: 'عمل عن بُعد' },
];

export const DEGREE_SUGGESTIONS: BilingualSuggestion[] = [
  { en: 'Bachelor of Commerce (B.Com.)', ar: 'بكالوريوس تجارة' },
  { en: 'Bachelor of Business Administration (BBA)', ar: 'إدارة أعمال' },
  { en: 'B.Sc. in Computer Science', ar: 'حاسبات ومعلومات' },
  { en: 'B.Sc. in Engineering', ar: 'بكالوريوس هندسة' },
  { en: 'Bachelor of Pharmacy (B.Pharm.)', ar: 'بكالوريوس صيدلة' },
  { en: 'Bachelor of Arts (B.A.)', ar: 'بكالوريوس/ليسانس آداب' },
  { en: 'Bachelor of Science (B.Sc.)', ar: 'بكالوريوس علوم' },
  { en: 'Bachelor of Laws (LL.B.)', ar: 'ليسانس حقوق' },
  { en: 'Bachelor of Education (B.Ed.)', ar: 'بكالوريوس تربية' },
  { en: 'Diploma / Technical Institute', ar: 'دبلوم / معهد فني' },
];

export const UNIVERSITY_SUGGESTIONS: BilingualSuggestion[] = [
  { en: 'Cairo University', ar: 'جامعة القاهرة' },
  { en: 'Ain Shams University', ar: 'جامعة عين شمس' },
  { en: 'Alexandria University', ar: 'جامعة الإسكندرية' },
  { en: 'Helwan University', ar: 'جامعة حلوان' },
  { en: 'Mansoura University', ar: 'جامعة المنصورة' },
  { en: 'Port Said University', ar: 'جامعة بورسعيد' },
  { en: 'Zagazig University', ar: 'جامعة الزقازيق' },
  { en: 'Tanta University', ar: 'جامعة طنطا' },
  { en: 'Assiut University', ar: 'جامعة أسيوط' },
  { en: 'Arab Academy (AASTMT)', ar: 'الأكاديمية العربية' },
  { en: 'German University in Cairo (GUC)', ar: 'الألمانية GUC' },
  { en: 'British University in Egypt (BUE)', ar: 'البريطانية BUE' },
];

export const GRADE_SUGGESTIONS: BilingualSuggestion[] = [
  { en: 'Grade: Excellent with Honors', ar: 'امتياز مع مرتبة الشرف' },
  { en: 'Grade: Excellent', ar: 'امتياز' },
  { en: 'Grade: Very Good', ar: 'جيد جدًا' },
  { en: 'Grade: Good', ar: 'جيد' },
  { en: 'GPA: 3.5 / 4.0', ar: 'معدل 3.5 من 4' },
];

export const EDU_DATE_SUGGESTIONS: BilingualSuggestion[] = [
  { en: '2021 - 2025', ar: '2021 - 2025' },
  { en: '2020 - 2024', ar: '2020 - 2024' },
  { en: 'Class of 2025', ar: 'دفعة 2025' },
  { en: 'Expected 2026', ar: 'متوقع التخرج 2026' },
  { en: '2019 - 2023', ar: '2019 - 2023' },
];

export const EXP_DATE_SUGGESTIONS: BilingualSuggestion[] = [
  { en: '2024 - Present', ar: '2024 - حتى الآن' },
  { en: '2023 - Present', ar: '2023 - حتى الآن' },
  { en: '2022 - 2024', ar: '2022 - 2024' },
  { en: 'Summer 2025', ar: 'صيف 2025 (تدريب)' },
  { en: 'Jan 2024 - Present', ar: 'يناير 2024 - حتى الآن' },
];

export const SKILL_AR_MAP: Record<string, string> = {
  'Microsoft Excel': 'إكسل (جداول البيانات)',
  'Microsoft Word': 'وورد (تنسيق المستندات)',
  'PowerPoint': 'باوربوينت (العروض)',
  'Data Entry': 'إدخال البيانات',
  'Report Writing': 'كتابة التقارير',
  'Internet Research': 'البحث عبر الإنترنت',
  'Google Workspace': 'أدوات جوجل المكتبية',
  'Canva': 'تصميم على كانفا',
  'Email Communication': 'التواصل بالإيميل',
  'Calendar Scheduling': 'تنظيم المواعيد',
  'Communication': 'مهارات التواصل',
  'Teamwork': 'العمل ضمن فريق',
  'Time Management': 'إدارة الوقت',
  'Fast Learner': 'سرعة التعلم',
  'Problem Solving': 'حل المشكلات',
  'Adaptability': 'المرونة والتكيف',
  'Journal Entries': 'القيود اليومية',
  'Bank Reconciliation': 'المطابقة البنكية',
  'AP / AR': 'حسابات موردين وعملاء',
  'Trial Balance': 'ميزان المراجعة',
  'Month-End Closing': 'إقفال شهري',
  'Petty Cash': 'العهدة والمصروفات النثرية',
  'Tax & VAT Basics': 'أساسيات الضرائب والقيمة المضافة',
  'Financial Reporting': 'التقارير المالية',
  'Pivot Tables & VLOOKUP': 'الجداول المحورية والبحث في إكسل',
  'QuickBooks': 'برنامج QuickBooks المحاسبي',
  'Odoo': 'نظام أودو (Odoo)',
  'SAP Basics': 'أساسيات نظام SAP',
  'Google Sheets': 'جداول جوجل',
  'Attention to Detail': 'الدقة والانتباه للتفاصيل',
  'Analytical Thinking': 'التفكير التحليلي',
  'Confidentiality': 'السرية والأمانة',
  'Lead Follow-Up': 'متابعة العملاء المحتملين',
  'Cold Calling': 'الاتصال المباشر بالعملاء',
  'Negotiation': 'التفاوض',
  'Complaint Resolution': 'حل شكاوى العملاء',
  'Closing Deals': 'إغلاق الصفقات',
  'Customer Retention': 'الحفاظ على العملاء',
  'CRM Systems': 'أنظمة إدارة العملاء (CRM)',
  'WhatsApp Business': 'واتساب بزنس',
  'Live Chat Support': 'دعم عبر المحادثة المباشرة',
  'Active Listening': 'الاستماع الجيد',
  'Persuasion': 'مهارات الإقناع',
  'Patience': 'الصبر',
  'Working Under Pressure': 'العمل تحت الضغط',
  'Content Calendars': 'خطة نشر المحتوى',
  'Copywriting': 'كتابة محتوى تسويقي',
  'Social Media Management': 'إدارة صفحات السوشيال ميديا',
  'Meta Ads': 'إعلانات فيسبوك وإنستجرام',
  'Audience Research': 'دراسة الجمهور المستهدف',
  'SEO Basics': 'أساسيات تحسين محركات البحث',
  'Meta Business Suite': 'منصة Meta Business Suite',
  'CapCut': 'مونتاج فيديو (CapCut)',
  'Google Analytics': 'تحليلات جوجل',
  'ChatGPT / AI Tools': 'استخدام أدوات الذكاء الاصطناعي',
  'Creativity': 'الإبداع',
  'Storytelling': 'سرد القصص التسويقي',
  'Trend Awareness': 'متابعة الترندات',
  'Deadline Management': 'الالتزام بالمواعيد',
  'Scheduling': 'الجدولة والتنظيم',
  'Filing & Archiving': 'الحفظ والأرشفة',
  'CV Screening': 'فرز السير الذاتية',
  'Attendance Tracking': 'متابعة الحضور والانصراف',
  'Onboarding': 'تهيئة الموظفين الجدد',
  'Outlook': 'بريد أوتلوك',
  'Fast Typing': 'سرعة الكتابة',
  'Organization': 'التنظيم',
  'Multitasking': 'إدارة أكثر من مهمة',
  'Professional Etiquette': 'إتيكيت العمل',
  'HTML': 'هيكلة صفحات الويب',
  'CSS': 'تنسيق صفحات الويب',
  'JavaScript': 'لغة جافاسكريبت',
  'TypeScript': 'لغة تايب سكريبت',
  'React': 'مكتبة React للواجهات',
  'Next.js': 'إطار Next.js',
  'Node.js': 'تشغيل الخادم Node.js',
  'Python': 'لغة بايثون',
  'SQL': 'قواعد البيانات SQL',
  'Git & GitHub': 'إدارة الكود Git & GitHub',
  'VS Code': 'محرر الأكواد VS Code',
  'REST APIs': 'واجهات الربط البرمجي',
  'Postman': 'اختبار الـ API (Postman)',
  'Linux Basics': 'أساسيات لينكس',
  'Excel / Power BI': 'تحليل البيانات (Excel / Power BI)',
  'Debugging': 'اكتشاف وإصلاح الأخطاء',
  'Team Collaboration': 'التعاون مع الفريق',
  'Self-Learning': 'التعلم الذاتي',
  'Clear Documentation': 'توثيق العمل بوضوح',
  'Site Supervision': 'الإشراف على الموقع',
  'Shop Drawings': 'الرسومات التنفيذية',
  'BOQ & Estimation': 'حصر الكميات والمقايسات',
  'Quality Control (QC)': 'مراقبة الجودة',
  'Preventive Maintenance': 'الصيانة الوقائية',
  'HSE Safety': 'السلامة والصحة المهنية',
  'AutoCAD': 'برنامج أوتوكاد',
  'Revit': 'برنامج ريفيت (BIM)',
  'SAP2000 / ETABS': 'برامج التحليل الإنشائي',
  'Primavera P6': 'تخطيط المشاريع (Primavera)',
  'SolidWorks': 'التصميم الميكانيكي SolidWorks',
  'Team Leadership': 'قيادة الفريق',
  'Reporting': 'إعداد التقارير',
  'Patient Counseling': 'توجيه وإرشاد المرضى',
  'Prescription Review': 'مراجعة الروشتات',
  'Drug Interactions': 'التداخلات الدوائية',
  'Inventory Control': 'ضبط المخزون',
  'Vital Signs': 'قياس العلامات الحيوية',
  'Infection Control': 'مكافحة العدوى',
  'Pharmacy Management Systems': 'برامج إدارة الصيدليات',
  'Medical Terminology': 'المصطلحات الطبية',
  'CRM Reporting': 'تقارير العملاء (CRM)',
  'Insurance Claims': 'مطالبات التأمين الطبي',
  'Empathy': 'التعاطف وحسن التعامل',
  'Calm Under Pressure': 'الهدوء تحت الضغط',
  'Ethics & Privacy': 'أخلاقيات المهنة والخصوصية',
  'Inventory Management': 'إدارة المخازن',
  'Purchase Orders': 'أوامر الشراء',
  'Vendor Negotiation': 'التفاوض مع الموردين',
  'Dispatch Planning': 'تخطيط التوزيع والشحن',
  'Cycle Counting': 'الجرد الدوري',
  'Shipment Tracking': 'تتبع الشحنات',
  'ERP Basics (Odoo/SAP)': 'أساسيات أنظمة ERP',
  'Barcode Systems': 'أنظمة الباركود',
};

export const LANGUAGE_PRESETS: BilingualSuggestion[] = [
  { en: 'Arabic (Native), English (Very Good)', ar: 'عربي أم + إنجليزي جيد جدًا' },
  { en: 'Arabic (Native), English (Good)', ar: 'عربي أم + إنجليزي جيد' },
  { en: 'Arabic (Native), English (Fluent)', ar: 'عربي أم + إنجليزي بطلاقة' },
  { en: 'Arabic (Native), English (Intermediate)', ar: 'عربي أم + إنجليزي متوسط' },
];

export const LANGUAGE_ADDONS: BilingualSuggestion[] = [
  { en: 'French (Basic)', ar: '+ فرنسي' },
  { en: 'German (Basic)', ar: '+ ألماني' },
];

export const CAREER_TRACKS: CareerTrack[] = [
  {
    id: 'fresh',
    arLabel: 'حديث تخرج / أول وظيفة',
    enLabel: 'Fresh Graduate / First Job',
    arDesc: 'طالب أو خريج جديد بدون خبرة طويلة',
    enDesc: 'Student or new grad with little experience',
    recommendedTemplate: 'swiss',
    defaultRole: 'Fresh Graduate',
    titles: [
      { en: 'Fresh Graduate', ar: 'حديث تخرج' },
      { en: 'Entry-Level Specialist', ar: 'أخصائي مبتدئ' },
      { en: 'Management Trainee', ar: 'متدرب إداري' },
      { en: 'Junior Operations Coordinator', ar: 'منسق عمليات مبتدئ' },
      { en: 'Customer Service Representative', ar: 'خدمة عملاء' },
    ],
    summaries: [
      {
        id: 'fresh_entry',
        arTitle: 'حديث تخرج طموح',
        enTitle: 'Fresh Graduate',
        arMeaning: 'خريج جديد منظم وسريع التعلم، يبحث عن فرصة أولى للتطور والمساهمة في فريق عمل.',
        en: 'Motivated {ROLE} with strong communication, teamwork, and Microsoft Office skills. Quick learner eager to contribute to a dynamic team and build practical experience in a growth-oriented environment.',
      },
      {
        id: 'fresh_general',
        arTitle: 'خريج بمشاركة جامعية أو تدريب',
        enTitle: 'Trained Graduate',
        arMeaning: 'يركز على التدريب العملي والمشاريع الجامعية مع القدرة على العمل تحت الضغط.',
        en: 'Detail-oriented {ROLE} with hands-on exposure from academic projects and training programs. Skilled in problem solving, time management, and delivering organized work under deadlines.',
      },
      {
        id: 'fresh_results',
        arTitle: 'موجّه للنتائج والتعلم السريع',
        enTitle: 'Results-Driven Starter',
        arMeaning: 'شخص عملي ومرن يجيد التعامل مع العملاء والمهام اليومية بكفاءة.',
        en: 'Reliable {ROLE} passionate about delivering quality work and continuously improving technical and interpersonal skills. Ready to support daily operations, serve customers professionally, and achieve team targets.',
      },
    ],
    experienceRoles: [
      { en: 'Summer Intern', ar: 'تدريب صيفي' },
      { en: 'Student Activity Member', ar: 'نشاط طلابي' },
      { en: 'Volunteer Coordinator', ar: 'منسق متطوع' },
      { en: 'Part-Time Assistant', ar: 'مساعد دوام جزئي' },
    ],
    experienceBullets: [
      {
        en: 'Supported daily tasks and team schedules to ensure smooth workflow and on-time completion.',
        ar: 'ساعدت في المهام اليومية وجدولة الفريق لضمان إنجاز العمل في وقته.',
      },
      {
        en: 'Organized reports, spreadsheets, and tracking files using Microsoft Excel and Google Sheets.',
        ar: 'نظّمت التقارير والملفات باستخدام إكسيل وجوجل شيت.',
      },
      {
        en: 'Collaborated with team members to prepare presentations and meet project deadlines.',
        ar: 'تعاونت مع الفريق لإعداد العروض التقديمية والالتزام بالمواعيد.',
      },
      {
        en: 'Communicated with customers and visitors professionally to answer inquiries and resolve issues.',
        ar: 'تواصلت مع العملاء باحترافية للرد على الاستفسارات وحل المشاكل.',
      },
      {
        en: 'Completed hands-on training assignments covering workplace communication and reporting.',
        ar: 'أنهيت مهام تدريب عملي في التواصل المؤسسي وإعداد التقارير.',
      },
      {
        en: 'Assisted in coordinating events and student activities for 50+ participants.',
        ar: 'شاركت في تنظيم فعاليات وأنشطة لأكثر من 50 مشاركًا.',
      },
      {
        en: 'Entered and verified data accurately to maintain clean and reliable records.',
        ar: 'أدخلت وراجعت البيانات بدقة للحفاظ على سجلات مرتبة وصحيحة.',
      },
      {
        en: 'Learned new tools quickly and adapted to changing priorities across team tasks.',
        ar: 'تعلمت أدوات جديدة بسرعة وتكيّفت مع أولويات العمل المتغيرة.',
      },
    ],
    projectExamples: [
      {
        arTitle: 'مشروع تخرج جاهز',
        enTitle: 'Graduation Project',
        name: 'Graduation Project',
        stack: 'Research, Excel, PowerPoint',
        dates: '2025',
        bullets: [
          'Conducted research and analyzed data with a team of 4 students to deliver a practical final project.',
          'Presented key findings clearly using structured charts and slides to faculty evaluators.',
        ],
      },
      {
        arTitle: 'مبادرة أو نشاط طلابي',
        enTitle: 'Campus Initiative',
        name: 'University Community Initiative',
        stack: 'Planning, Teamwork, Social Media',
        dates: '2024',
        bullets: [
          'Coordinated logistics, registration sheets, and participant follow-ups for a campus workshop.',
          'Supported promotion and attendee feedback collection to improve future sessions.',
        ],
      },
    ],
    skillGroups: [
      {
        category: 'Core Skills',
        arCat: 'مهارات أساسية',
        items: ['Microsoft Excel', 'Microsoft Word', 'PowerPoint', 'Data Entry', 'Report Writing', 'Internet Research'],
      },
      {
        category: 'Tools',
        arCat: 'برامج وأدوات',
        items: ['Google Workspace', 'Canva', 'Email Communication', 'Calendar Scheduling'],
      },
      {
        category: 'Soft Skills',
        arCat: 'مهارات شخصية',
        items: ['Communication', 'Teamwork', 'Time Management', 'Fast Learner', 'Problem Solving', 'Adaptability'],
      },
    ],
    certifications: [
      { en: 'Microsoft Office Specialist (MOS) - Excel', ar: 'شهادة إكسيل من مايكروسوفت' },
      { en: 'Google Workspace Basics Certificate', ar: 'أساسيات أدوات جوجل' },
      { en: 'Business English Communication Course', ar: 'كورس إنجليزي للأعمال' },
      { en: 'Soft Skills & Interview Preparation Workshop', ar: 'ورشة مهارات شخصية ومقابلات' },
    ],
    starterCv: {
      title: 'Fresh Graduate',
      summary:
        'Motivated Fresh Graduate with strong communication, teamwork, and Microsoft Office skills. Quick learner eager to contribute to a dynamic team and build practical experience in a growth-oriented environment.',
      experience: [
        {
          role: 'Summer Intern',
          company: '',
          location: '',
          dates: 'Summer 2025',
          bullets: [
            'Supported daily tasks and team schedules to ensure smooth workflow and on-time completion.',
            'Organized reports, spreadsheets, and tracking files using Microsoft Excel and Google Sheets.',
            'Collaborated with team members to prepare presentations and meet project deadlines.',
          ],
        },
      ],
      projects: [
        {
          name: 'Graduation Project',
          stack: 'Research, Excel, PowerPoint',
          dates: '2025',
          link: '',
          bullets: [
            'Conducted research and analyzed data with a team of 4 students to deliver a practical final project.',
            'Presented key findings clearly using structured charts and slides to faculty evaluators.',
          ],
        },
      ],
      education: [{ degree: 'Bachelor of Commerce (B.Com.)', school: '', location: '', dates: '', details: '' }],
      skills: [
        { category: 'Core Skills', items: 'Microsoft Excel, Microsoft Word, PowerPoint, Report Writing' },
        { category: 'Soft Skills', items: 'Communication, Teamwork, Time Management, Fast Learner' },
      ],
      certifications: [],
      languages: 'Arabic (Native), English (Very Good)',
    },
  },
  {
    id: 'accounting',
    arLabel: 'محاسبة ومالية',
    enLabel: 'Accounting & Finance',
    arDesc: 'محاسب، مراجع، خزينة، أو تجارة',
    enDesc: 'Accountant, audit, treasury, banking',
    recommendedTemplate: 'harvard',
    defaultRole: 'Junior Accountant',
    titles: [
      { en: 'Junior Accountant', ar: 'محاسب مبتدئ' },
      { en: 'General Accountant', ar: 'محاسب عام' },
      { en: 'Accounts Payable / Receivable Specialist', ar: 'حسابات موردين وعملاء' },
      { en: 'Financial Analyst', ar: 'محلل مالي' },
      { en: 'Junior Auditor', ar: 'مراجع حسابات مبتدئ' },
      { en: 'Treasury Accountant', ar: 'محاسب خزينة' },
    ],
    summaries: [
      {
        id: 'acc_fresh',
        arTitle: 'حديث تخرج محاسبة وتجارة',
        enTitle: 'Accounting Graduate',
        arMeaning: 'خريج تجارة دقيق في الأرقام، يجيد أساسيات المحاسبة وإكسيل، جاهز للانضمام لفريق مالي.',
        en: 'Detail-oriented {ROLE} with a solid foundation in financial accounting, journal entries, and bank reconciliations. Proficient in Microsoft Excel and eager to support accurate reporting and month-end closing.',
      },
      {
        id: 'acc_general',
        arTitle: 'محاسب بخبرة يومية',
        enTitle: 'Hands-on Accountant',
        arMeaning: 'محاسب منظم يدير الفواتير والقيود اليومية والمطابقات البنكية بدقة عالية.',
        en: 'Organized {ROLE} experienced in recording daily transactions, managing AP/AR invoices, and preparing monthly financial summaries. Known for accuracy, integrity, and meeting strict reporting deadlines.',
      },
      {
        id: 'acc_results',
        arTitle: 'مركّز على الدقة وتقليل الأخطاء',
        enTitle: 'Accuracy-Focused',
        arMeaning: 'يركز على مراجعة الحسابات وضبط التدفقات النقدية وتحسين تقارير Excel.',
        en: 'Results-driven {ROLE} skilled in expense tracking, tax documentation, and Excel-based reconciliation models. Committed to maintaining clean ledgers, reducing discrepancies, and improving financial visibility.',
      },
    ],
    experienceRoles: [
      { en: 'Junior Accountant', ar: 'محاسب مبتدئ' },
      { en: 'Accounting Intern', ar: 'تدريب محاسبة' },
      { en: 'Accounts Payable Clerk', ar: 'مسؤول فواتير وموردين' },
      { en: 'Cashier / Treasury Assistant', ar: 'خزينة وكاشير' },
    ],
    experienceBullets: [
      {
        en: 'Recorded daily journal entries, invoices, and receipts accurately in the accounting ledger.',
        ar: 'سجلت القيود اليومية والفواتير والإيصالات بدقة في الدفاتر.',
      },
      {
        en: 'Prepared monthly bank reconciliations and resolved balance discrepancies promptly.',
        ar: 'أعددت التسويات البنكية الشهرية وعالجت الفروقات بسرعة.',
      },
      {
        en: 'Managed accounts payable and receivable follow-ups to keep vendor and client balances updated.',
        ar: 'تابعت حسابات الموردين والعملاء لتحديث الأرصدة باستمرار.',
      },
      {
        en: 'Assisted in month-end and year-end closing procedures, trial balances, and audit files.',
        ar: 'ساعدت في إقفال الحسابات الشهرية والسنوية وميزان المراجعة.',
      },
      {
        en: 'Built Excel tracking sheets using VLOOKUP and Pivot Tables to monitor expenses and cash flow.',
        ar: 'صممت شيتات إكسيل بـ VLOOKUP وPivot Tables لمتابعة المصروفات.',
      },
      {
        en: 'Reviewed petty cash requests, verified supporting documents, and processed reimbursements.',
        ar: 'راجعت العهد النقدية والمستندات المؤيدة وصرف التسويات.',
      },
      {
        en: 'Supported VAT and withholding tax filing preparation by organizing compliant invoice records.',
        ar: 'ساهمت في تجهيز ملفات ضريبة القيمة المضافة والخصم وتنظيم الفواتير.',
      },
      {
        en: 'Coordinated with sales and procurement teams to verify purchase orders and delivery notes.',
        ar: 'نسقت مع المبيعات والمشتريات لمطابقة أوامر الشراء وأذون الاستلام.',
      },
    ],
    projectExamples: [
      {
        arTitle: 'ملف متابعة مالية على إكسيل',
        enTitle: 'Excel Cash Flow Tracker',
        name: 'Monthly Budget & Cash Flow Sheet',
        stack: 'Microsoft Excel, Pivot Tables',
        dates: '2025',
        bullets: [
          'Created an automated Excel sheet to track revenues, expenses, and monthly net balance.',
          'Added summary charts and category filters to simplify quick financial reviews.',
        ],
      },
      {
        arTitle: 'مشروع تخرج محاسبي',
        enTitle: 'Financial Analysis Project',
        name: 'Corporate Financial Ratio Analysis',
        stack: 'Excel, Financial Statements',
        dates: '2024',
        bullets: [
          'Analyzed 3-year income statements and balance sheets to evaluate liquidity and profitability.',
          'Summarized key findings and recommendations in a concise executive presentation.',
        ],
      },
    ],
    skillGroups: [
      {
        category: 'Accounting',
        arCat: 'مهارات محاسبية',
        items: ['Journal Entries', 'Bank Reconciliation', 'AP / AR', 'Trial Balance', 'Month-End Closing', 'Petty Cash', 'Tax & VAT Basics', 'Financial Reporting'],
      },
      {
        category: 'Software & Tools',
        arCat: 'برامج وأدوات',
        items: ['Microsoft Excel', 'Pivot Tables & VLOOKUP', 'QuickBooks', 'Odoo', 'SAP Basics', 'Google Sheets'],
      },
      {
        category: 'Soft Skills',
        arCat: 'مهارات شخصية',
        items: ['Attention to Detail', 'Analytical Thinking', 'Confidentiality', 'Time Management', 'Teamwork'],
      },
    ],
    certifications: [
      { en: 'Professional Financial Accountant (PFA) Course', ar: 'دورة المحاسب المالي المحترف' },
      { en: 'Advanced Microsoft Excel for Finance', ar: 'إكسيل متقدم للمحاسبين' },
      { en: 'Odoo Accounting Fundamentals', ar: 'أساسيات محاسبة Odoo' },
      { en: 'FMVA / Financial Modeling Basics', ar: 'أساسيات التحليل والنمذجة المالية' },
    ],
    starterCv: {
      title: 'Junior Accountant',
      summary:
        'Detail-oriented Junior Accountant with a solid foundation in financial accounting, journal entries, and bank reconciliations. Proficient in Microsoft Excel and eager to support accurate reporting and month-end closing.',
      experience: [
        {
          role: 'Junior Accountant',
          company: '',
          location: '',
          dates: '2024 - Present',
          bullets: [
            'Recorded daily journal entries, invoices, and receipts accurately in the accounting ledger.',
            'Prepared monthly bank reconciliations and resolved balance discrepancies promptly.',
            'Built Excel tracking sheets using VLOOKUP and Pivot Tables to monitor expenses and cash flow.',
          ],
        },
      ],
      projects: [],
      education: [{ degree: 'Bachelor of Commerce (B.Com.)', school: '', location: '', dates: '', details: '' }],
      skills: [
        { category: 'Accounting', items: 'Journal Entries, Bank Reconciliation, AP / AR, Trial Balance, Petty Cash' },
        { category: 'Software & Tools', items: 'Microsoft Excel, Pivot Tables & VLOOKUP, Google Sheets' },
        { category: 'Soft Skills', items: 'Attention to Detail, Analytical Thinking, Time Management' },
      ],
      certifications: [],
      languages: 'Arabic (Native), English (Very Good)',
    },
  },
  {
    id: 'sales',
    arLabel: 'مبيعات وخدمة عملاء',
    enLabel: 'Sales & Customer Service',
    arDesc: 'مبيعات، عقارات، كول سنتر، تلي سيلز',
    enDesc: 'Sales, real estate, call center, support',
    recommendedTemplate: 'executive',
    defaultRole: 'Sales Representative',
    titles: [
      { en: 'Sales Representative', ar: 'ممثل مبيعات' },
      { en: 'Customer Service Representative', ar: 'خدمة عملاء' },
      { en: 'Telesales Executive', ar: 'تلي سيلز' },
      { en: 'Account Manager', ar: 'مدير حسابات عملاء' },
      { en: 'Real Estate Property Consultant', ar: 'مستشار عقاري' },
      { en: 'Call Center Agent', ar: 'موظف كول سنتر' },
    ],
    summaries: [
      {
        id: 'sales_fresh',
        arTitle: 'حديث تخرج لبق في التعامل',
        enTitle: 'Customer-Focused Starter',
        arMeaning: 'شخص ودود وسريع في التواصل، يحب مساعدة العملاء وإقناعهم بالحل المناسب.',
        en: 'Energetic {ROLE} with strong persuasion, active listening, and problem-solving skills. Eager to build lasting client relationships, handle inquiries smoothly, and consistently support sales targets.',
      },
      {
        id: 'sales_general',
        arTitle: 'خبرة في المبيعات وخدمة العملاء',
        enTitle: 'Proven Service & Sales',
        arMeaning: 'يجيد متابعة العملاء وحل الشكاوى وإغلاق الصفقات عبر الهاتف أو المقابلات.',
        en: 'Customer-oriented {ROLE} skilled in lead follow-up, objection handling, and resolving customer complaints efficiently. Comfortable managing CRM pipelines and achieving monthly KPIs across phone and chat channels.',
      },
      {
        id: 'sales_results',
        arTitle: 'محقق للأهداف والـ KPIs',
        enTitle: 'Target-Driven',
        arMeaning: 'مركّز على زيادة المبيعات ورفع رضا العملاء وتحويل الاستفسارات لعملاء دائمين.',
        en: 'Target-driven {ROLE} committed to maximizing conversion rates and customer retention through consultative selling and timely follow-up. Organized multitasker focused on fast response times and high satisfaction scores.',
      },
    ],
    experienceRoles: [
      { en: 'Sales Representative', ar: 'ممثل مبيعات' },
      { en: 'Customer Service Agent', ar: 'خدمة عملاء' },
      { en: 'Telesales Specialist', ar: 'تلي سيلز' },
      { en: 'Sales Intern', ar: 'تدريب مبيعات' },
    ],
    experienceBullets: [
      {
        en: 'Handled incoming customer inquiries via phone, WhatsApp, and email with a calm, professional tone.',
        ar: 'رديت على استفسارات العملاء عبر الهاتف وواتساب والإيميل باحترافية.',
      },
      {
        en: 'Followed up with prospective leads to explain product benefits and close sales deals.',
        ar: 'تابعت العملاء المحتملين وشرحت مميزات المنتج لإتمام البيع.',
      },
      {
        en: 'Consistently met or exceeded monthly sales quotas and response-time targets.',
        ar: 'حققت أهداف المبيعات الشهرية ومعدلات سرعة الرد بانتظام.',
      },
      {
        en: 'Resolved customer complaints calmly, escalating complex cases while protecting client loyalty.',
        ar: 'حللت شكاوى العملاء بهدوء مع الحفاظ على رضاهم وولائهم.',
      },
      {
        en: 'Updated customer records, call notes, and deal stages accurately inside the CRM system.',
        ar: 'حدّثت بيانات العملاء وملاحظات المكالمات ومراحل البيع في الـ CRM.',
      },
      {
        en: 'Identified cross-selling and upselling opportunities based on actual customer needs.',
        ar: 'اقترحت منتجات إضافية ومناسبة لزيادة قيمة الطلب للعميل.',
      },
      {
        en: 'Prepared weekly activity summaries tracking calls made, conversions, and follow-up tasks.',
        ar: 'أعددت ملخصات أسبوعية بعدد المكالمات والعملاء المتعاقدين.',
      },
      {
        en: 'Supported new clients during onboarding to ensure a smooth first experience with the service.',
        ar: 'ساعدت العملاء الجدد في البداية لضمان تجربة سهلة ومريحة.',
      },
    ],
    projectExamples: [
      {
        arTitle: 'حملة متابعة عملاء',
        enTitle: 'Lead Follow-Up Sheet',
        name: 'Customer Pipeline Tracker',
        stack: 'Excel, WhatsApp Business, CRM',
        dates: '2025',
        bullets: [
          'Organized daily lead follow-up lists with status tags to avoid missed callbacks.',
          'Tracked conversion notes and common customer questions to improve responses.',
        ],
      },
      {
        arTitle: 'مبادرة خدمة عملاء جامعية',
        enTitle: 'Student Support Desk',
        name: 'Campus Registration Help Desk',
        stack: 'Communication, Google Sheets',
        dates: '2024',
        bullets: [
          'Assisted incoming students with inquiries and guided them through registration steps.',
          'Collected feedback to shorten waiting times and clarify common questions.',
        ],
      },
    ],
    skillGroups: [
      {
        category: 'Sales & Support',
        arCat: 'مهارات المبيعات والخدمة',
        items: ['Lead Follow-Up', 'Cold Calling', 'Negotiation', 'Complaint Resolution', 'Closing Deals', 'Customer Retention'],
      },
      {
        category: 'Tools',
        arCat: 'أدوات وبرامج',
        items: ['CRM Systems', 'WhatsApp Business', 'Microsoft Excel', 'Live Chat Support', 'Google Sheets'],
      },
      {
        category: 'Soft Skills',
        arCat: 'مهارات شخصية',
        items: ['Active Listening', 'Persuasion', 'Patience', 'Time Management', 'Working Under Pressure'],
      },
    ],
    certifications: [
      { en: 'HubSpot Inbound Sales Certificate', ar: 'شهادة مبيعات HubSpot المجانية' },
      { en: 'Customer Service Excellence Workshop', ar: 'ورشة التميز في خدمة العملاء' },
      { en: 'Negotiation & Communication Skills Course', ar: 'دورة التفاوض ومهارات التواصل' },
      { en: 'English Fluency for Call Center', ar: 'إنجليزي لمقابلات الكول سنتر' },
    ],
    starterCv: {
      title: 'Sales Representative',
      summary:
        'Customer-oriented Sales Representative skilled in lead follow-up, objection handling, and resolving customer complaints efficiently. Comfortable managing CRM pipelines and achieving monthly KPIs across phone and chat channels.',
      experience: [
        {
          role: 'Sales Representative',
          company: '',
          location: '',
          dates: '2024 - Present',
          bullets: [
            'Handled incoming customer inquiries via phone, WhatsApp, and email with a calm, professional tone.',
            'Followed up with prospective leads to explain product benefits and close sales deals.',
            'Updated customer records, call notes, and deal stages accurately inside the CRM system.',
          ],
        },
      ],
      projects: [],
      education: [{ degree: 'Bachelor of Business Administration (BBA)', school: '', location: '', dates: '', details: '' }],
      skills: [
        { category: 'Sales & Support', items: 'Lead Follow-Up, Negotiation, Complaint Resolution, Closing Deals' },
        { category: 'Tools', items: 'CRM Systems, WhatsApp Business, Microsoft Excel, Google Sheets' },
        { category: 'Soft Skills', items: 'Active Listening, Persuasion, Working Under Pressure' },
      ],
      certifications: [],
      languages: 'Arabic (Native), English (Very Good)',
    },
  },
  {
    id: 'marketing',
    arLabel: 'تسويق وسوشيال ميديا',
    enLabel: 'Marketing & Social Media',
    arDesc: 'سوشيال ميديا، محتوى، إعلانات، تصميم',
    enDesc: 'Social media, content, ads, branding',
    recommendedTemplate: 'modern',
    defaultRole: 'Digital Marketing Specialist',
    titles: [
      { en: 'Social Media Specialist', ar: 'سوشيال ميديا' },
      { en: 'Digital Marketing Specialist', ar: 'تسويق إلكتروني' },
      { en: 'Content Creator', ar: 'صانع محتوى' },
      { en: 'Media Buyer', ar: 'ميديا باير (إعلانات ممولة)' },
      { en: 'Copywriter', ar: 'كاتب محتوى إعلاني' },
      { en: 'Marketing Coordinator', ar: 'منسق تسويق' },
    ],
    summaries: [
      {
        id: 'mkt_fresh',
        arTitle: 'حديث تخرج تسويق ومحتوى',
        enTitle: 'Marketing Starter',
        arMeaning: 'مبدع وشغوف بالسوشيال ميديا وصناعة المحتوى، جاهز لتطوير حضور العلامات التجارية.',
        en: 'Creative {ROLE} passionate about social media storytelling, content calendars, and audience growth. Familiar with Canva, Meta platforms, and analytics basics to build engaging campaigns.',
      },
      {
        id: 'mkt_general',
        arTitle: 'إدارة صفحات ومحتوى',
        enTitle: 'Social & Content',
        arMeaning: 'ينشئ خطط محتوى جذابة ويدير التفاعل على منصات التواصل مع متابعة النتائج.',
        en: 'Results-focused {ROLE} experienced in planning monthly content calendars, writing clear ad copy, and coordinating visual assets. Tracks engagement and reach metrics to steadily improve page performance.',
      },
      {
        id: 'mkt_results',
        arTitle: 'إعلانات ممولة وأداء',
        enTitle: 'Performance-Driven',
        arMeaning: 'يركز على الحملات الإعلانية وتحليل النتائج لتقليل تكلفة الرسالة وزيادة المبيعات.',
        en: 'Analytical {ROLE} combining creative messaging with performance tracking across Meta Ads and Google Analytics. Dedicated to testing audiences, lowering acquisition costs, and driving measurable leads.',
      },
    ],
    experienceRoles: [
      { en: 'Social Media Specialist', ar: 'مسؤول سوشيال ميديا' },
      { en: 'Content Creator', ar: 'صانع محتوى' },
      { en: 'Marketing Intern', ar: 'تدريب تسويق' },
      { en: 'Freelance Media Buyer', ar: 'ميديا باير حر' },
    ],
    experienceBullets: [
      {
        en: 'Planned and scheduled monthly social media content calendars across Facebook, Instagram, and TikTok.',
        ar: 'خططت وجدولت محتوى شهري على فيسبوك وإنستجرام وتيك توك.',
      },
      {
        en: 'Wrote engaging captions, ad copies, and short video scripts aligned with brand voice.',
        ar: 'كتبت منشورات وإعلانات وسكريبتات فيديو متوافقة مع هوية البراند.',
      },
      {
        en: 'Designed clean social posts, carousels, and story templates using Canva.',
        ar: 'صممت بوستات وستوريز احترافية باستخدام Canva.',
      },
      {
        en: 'Launched and monitored paid ad campaigns on Meta Ads Manager to generate qualified leads.',
        ar: 'أطلقت وتابعت حملات إعلانية ممولة على Meta لجلب عملاء مهتمين.',
      },
      {
        en: 'Responded to comments and direct messages promptly to increase audience trust and conversions.',
        ar: 'تفاعلت مع التعليقات والرسائل بسرعة لرفع الثقة وزيادة الطلبات.',
      },
      {
        en: 'Prepared monthly performance reports covering reach, engagement rate, and top-performing posts.',
        ar: 'أعددت تقارير شهرية للوصول والتفاعل وأفضل المنشورات.',
      },
      {
        en: 'Researched competitors and trending topics to generate fresh, relevant campaign ideas.',
        ar: 'درست المنافسين والترندات لاقتراح أفكار حملات جديدة.',
      },
      {
        en: 'Coordinated with designers, photographers, and sales teams to align promotions with stock.',
        ar: 'نسقت مع المصممين وفريق المبيعات لربط الحملات بالعروض المتاحة.',
      },
    ],
    projectExamples: [
      {
        arTitle: 'خطة محتوى لعلامة تجارية',
        enTitle: 'Social Media Plan',
        name: '30-Day Brand Content Strategy',
        stack: 'Meta Suite, Canva, Excel',
        dates: '2025',
        bullets: [
          'Developed a 30-day content calendar with educational, promotional, and interactive posts.',
          'Defined target audience personas, posting schedule, and KPI tracking metrics.',
        ],
      },
      {
        arTitle: 'حملة إعلانية تجريبية',
        enTitle: 'Ad Campaign Case Study',
        name: 'Local Store Launch Campaign',
        stack: 'Meta Ads Manager, Copywriting',
        dates: '2024',
        bullets: [
          'Drafted 3 ad angles and tested creative variations to identify the highest click-through copy.',
          'Summarized cost-per-message findings and budget recommendations.',
        ],
      },
    ],
    skillGroups: [
      {
        category: 'Marketing',
        arCat: 'مهارات تسويق',
        items: ['Content Calendars', 'Copywriting', 'Social Media Management', 'Meta Ads', 'Audience Research', 'SEO Basics'],
      },
      {
        category: 'Tools',
        arCat: 'أدوات وبرامج',
        items: ['Meta Business Suite', 'Canva', 'CapCut', 'Google Analytics', 'Google Sheets', 'ChatGPT / AI Tools'],
      },
      {
        category: 'Soft Skills',
        arCat: 'مهارات شخصية',
        items: ['Creativity', 'Storytelling', 'Trend Awareness', 'Communication', 'Deadline Management'],
      },
    ],
    certifications: [
      { en: 'Google Digital Marketing & E-commerce Certificate', ar: 'شهادة التسويق الرقمي من جوجل' },
      { en: 'Meta Social Media Marketing Basics', ar: 'أساسيات تسويق السوشيال ميديا من ميتا' },
      { en: 'HubSpot Content Marketing Certificate', ar: 'شهادة تسويق المحتوى HubSpot' },
      { en: 'SEO Fundamentals Course', ar: 'كورس أساسيات تحسين محركات البحث' },
    ],
    starterCv: {
      title: 'Social Media Specialist',
      summary:
        'Results-focused Social Media Specialist experienced in planning monthly content calendars, writing clear ad copy, and coordinating visual assets. Tracks engagement and reach metrics to steadily improve page performance.',
      experience: [
        {
          role: 'Social Media Specialist',
          company: '',
          location: '',
          dates: '2024 - Present',
          bullets: [
            'Planned and scheduled monthly social media content calendars across Facebook, Instagram, and TikTok.',
            'Wrote engaging captions, ad copies, and short video scripts aligned with brand voice.',
            'Prepared monthly performance reports covering reach, engagement rate, and top-performing posts.',
          ],
        },
      ],
      projects: [],
      education: [{ degree: 'Bachelor of Arts (B.A.)', school: '', location: '', dates: '', details: '' }],
      skills: [
        { category: 'Marketing', items: 'Content Calendars, Copywriting, Social Media Management, Meta Ads' },
        { category: 'Tools', items: 'Meta Business Suite, Canva, CapCut, Google Sheets' },
        { category: 'Soft Skills', items: 'Creativity, Communication, Trend Awareness' },
      ],
      certifications: [],
      languages: 'Arabic (Native), English (Very Good)',
    },
  },
  {
    id: 'admin_hr',
    arLabel: 'إداري وموارد بشرية',
    enLabel: 'Admin, HR & Reception',
    arDesc: 'سكرتارية، HR، توظيف، مدخل بيانات',
    enDesc: 'Admin assistant, HR, recruiter, data entry',
    recommendedTemplate: 'swiss',
    defaultRole: 'Administrative Assistant',
    titles: [
      { en: 'Administrative Assistant', ar: 'مساعد إداري' },
      { en: 'HR Specialist', ar: 'أخصائي موارد بشرية' },
      { en: 'Recruiter / Talent Acquisition', ar: 'مسؤول توظيف' },
      { en: 'Receptionist / Front Desk', ar: 'موظف استقبال' },
      { en: 'Executive Secretary', ar: 'سكرتير تنفيذي' },
      { en: 'Data Entry Specialist', ar: 'مدخل بيانات' },
    ],
    summaries: [
      {
        id: 'hr_fresh',
        arTitle: 'حديث تخرج إداري وHR',
        enTitle: 'Admin / HR Starter',
        arMeaning: 'منظم ودقيق، يجيد العمل على Word وExcel والتعامل اللبق مع الموظفين والزوار.',
        en: 'Organized and dependable {ROLE} with strong coordination, documentation, and communication skills. Proficient in Microsoft Office and eager to support smooth office operations and employee needs.',
      },
      {
        id: 'hr_general',
        arTitle: 'مسؤول إداري وتنسيق يومي',
        enTitle: 'Office Operations',
        arMeaning: 'يدير المراسلات والمواعيد وملفات الموظفين بسرية وتنظيم كامل.',
        en: 'Detail-oriented {ROLE} experienced in scheduling meetings, maintaining confidential personnel records, and managing daily correspondence. Known for multitasking, discretion, and reliable follow-through.',
      },
      {
        id: 'hr_results',
        arTitle: 'توظيف وموارد بشرية',
        enTitle: 'Recruitment & People',
        arMeaning: 'يركز على فرز السير الذاتية وتنسيق المقابلات ومتابعة حضور الموظفين بدقة.',
        en: 'People-focused {ROLE} skilled in screening CVs, coordinating interviews, tracking attendance sheets, and supporting onboarding workflows. Dedicated to creating a welcoming and well-structured workplace.',
      },
    ],
    experienceRoles: [
      { en: 'Administrative Assistant', ar: 'مساعد إداري' },
      { en: 'HR Intern', ar: 'تدريب موارد بشرية' },
      { en: 'Receptionist', ar: 'موظف استقبال' },
      { en: 'Data Entry Clerk', ar: 'مدخل بيانات' },
    ],
    experienceBullets: [
      {
        en: 'Managed daily emails, phone calls, and meeting calendars for department managers.',
        ar: 'أدرت الإيميلات اليومية والمكالمات وجداول الاجتماعات للمديرين.',
      },
      {
        en: 'Maintained organized digital and physical employee records while protecting confidentiality.',
        ar: 'نظمت ملفات الموظفين الورقية والرقمية مع الحفاظ التام على السرية.',
      },
      {
        en: 'Screened candidate CVs, scheduled interviews, and communicated updates professionally.',
        ar: 'فرزت السير الذاتية وحددت مواعيد المقابلات وتابعت مع المرشحين.',
      },
      {
        en: 'Prepared attendance, leave, and overtime sheets monthly using Microsoft Excel.',
        ar: 'أعددت كشوف الحضور والانصراف والإجازات شهريًا على إكسيل.',
      },
      {
        en: 'Entered and audited large datasets accurately with zero missed mandatory fields.',
        ar: 'أدخلت وراجعت كميات كبيرة من البيانات بدقة عالية.',
      },
      {
        en: 'Welcomed visitors and directed inquiries swiftly to keep front-desk operations smooth.',
        ar: 'استقبلت الزوار ووجهت الاستفسارات بسرعة وتنظيم.',
      },
      {
        en: 'Ordered office supplies and coordinated maintenance requests with external vendors.',
        ar: 'تابعت مستلزمات المكتب وطلبات الصيانة مع الموردين.',
      },
      {
        en: 'Assisted with new-hire onboarding checklists, orientation packets, and badge requests.',
        ar: 'ساعدت في إجراءات تعيين الموظفين الجدد وتجهيز أوراقهم.',
      },
    ],
    projectExamples: [
      {
        arTitle: 'نظام تنظيم ملفات أو حضور',
        enTitle: 'Attendance Tracker Sheet',
        name: 'Digital Attendance & Leave Tracker',
        stack: 'Microsoft Excel, Google Sheets',
        dates: '2025',
        bullets: [
          'Built a structured Excel template to track employee attendance, late hours, and annual leave.',
          'Reduced manual counting errors by adding simple formulas and monthly summary rows.',
        ],
      },
      {
        arTitle: 'تنظيم حملة توظيف مصغرة',
        enTitle: 'Interview Pipeline Sheet',
        name: 'Candidate Interview Tracker',
        stack: 'Excel, Email Templates',
        dates: '2024',
        bullets: [
          'Created a candidate status board covering screening, interviews, offers, and feedback notes.',
          'Standardized email templates for faster interview scheduling.',
        ],
      },
    ],
    skillGroups: [
      {
        category: 'Admin & HR',
        arCat: 'مهارات إدارية وHR',
        items: ['Scheduling', 'Filing & Archiving', 'CV Screening', 'Attendance Tracking', 'Onboarding', 'Data Entry'],
      },
      {
        category: 'Software',
        arCat: 'برامج وأدوات',
        items: ['Microsoft Excel', 'Microsoft Word', 'PowerPoint', 'Outlook', 'Google Workspace', 'Fast Typing'],
      },
      {
        category: 'Soft Skills',
        arCat: 'مهارات شخصية',
        items: ['Organization', 'Confidentiality', 'Communication', 'Multitasking', 'Professional Etiquette'],
      },
    ],
    certifications: [
      { en: 'HR Generalist Fundamentals Diploma', ar: 'دبلومة أساسيات الموارد البشرية' },
      { en: 'Microsoft Office & Excel Skills Certificate', ar: 'شهادة مهارات مايكروسوفت أوفيس' },
      { en: 'Business Writing & Email Etiquette Course', ar: 'دورة كتابة الإيميلات الرسمية' },
      { en: 'Recruitment & Interviewing Basics', ar: 'أساسيات التوظيف وإجراء المقابلات' },
    ],
    starterCv: {
      title: 'Administrative Assistant',
      summary:
        'Detail-oriented Administrative Assistant experienced in scheduling meetings, maintaining confidential personnel records, and managing daily correspondence. Known for multitasking, discretion, and reliable follow-through.',
      experience: [
        {
          role: 'Administrative Assistant',
          company: '',
          location: '',
          dates: '2024 - Present',
          bullets: [
            'Managed daily emails, phone calls, and meeting calendars for department managers.',
            'Maintained organized digital and physical employee records while protecting confidentiality.',
            'Prepared attendance, leave, and overtime sheets monthly using Microsoft Excel.',
          ],
        },
      ],
      projects: [],
      education: [{ degree: 'Bachelor of Business Administration (BBA)', school: '', location: '', dates: '', details: '' }],
      skills: [
        { category: 'Admin & HR', items: 'Scheduling, Filing & Archiving, Attendance Tracking, Data Entry' },
        { category: 'Software', items: 'Microsoft Excel, Microsoft Word, PowerPoint, Outlook' },
        { category: 'Soft Skills', items: 'Organization, Confidentiality, Communication, Multitasking' },
      ],
      certifications: [],
      languages: 'Arabic (Native), English (Very Good)',
    },
  },
  {
    id: 'tech',
    arLabel: 'برمجة وتقنية (IT)',
    enLabel: 'Software & IT',
    arDesc: 'مطور ويب، تطبيقات، دعم فني، بيانات',
    enDesc: 'Developer, IT support, QA, data analyst',
    recommendedTemplate: 'tech',
    defaultRole: 'Junior Software Developer',
    titles: [
      { en: 'Frontend Developer', ar: 'مطور واجهات أمامية' },
      { en: 'Backend Developer', ar: 'مطور باك إند' },
      { en: 'Full-Stack Developer', ar: 'مطور فول ستاك' },
      { en: 'Junior Software Developer', ar: 'مطور برمجيات مبتدئ' },
      { en: 'IT Help Desk Specialist', ar: 'دعم فني IT' },
      { en: 'Data Analyst', ar: 'محلل بيانات' },
    ],
    summaries: [
      {
        id: 'tech_fresh',
        arTitle: 'حديث تخرج برمجة أو IT',
        enTitle: 'CS / Tech Starter',
        arMeaning: 'مطور مبتدئ لديه مشاريع عملية وإلمام بأساسيات الويب وحل المشكلات.',
        en: 'Motivated {ROLE} with hands-on experience building responsive web apps and academic software projects. Solid grasp of clean code, Git workflows, and debugging, eager to ship reliable features in a collaborative team.',
      },
      {
        id: 'tech_general',
        arTitle: 'مطور تطبيقات ومواقع',
        enTitle: 'Practical Builder',
        arMeaning: 'يصمم واجهات متجاوبة ويربطها بـ APIs وقواعد بيانات مع اهتمام بالأداء.',
        en: 'Practical {ROLE} focused on delivering fast, user-friendly applications using modern JavaScript/TypeScript frameworks and REST APIs. Experienced in translating requirements into clean, maintainable implementations.',
      },
      {
        id: 'tech_results',
        arTitle: 'دعم فني أو تحليل بيانات',
        enTitle: 'Support & Systems',
        arMeaning: 'يجيد تشخيص الأعطال وتحليل البيانات واستخدام SQL وExcel بكفاءة.',
        en: 'Analytical {ROLE} skilled in troubleshooting technical issues, organizing structured datasets, and documenting clear solutions. Focused on system reliability, quick response times, and continuous learning.',
      },
    ],
    experienceRoles: [
      { en: 'Frontend Developer Intern', ar: 'تدريب فرونت إند' },
      { en: 'Freelance Web Developer', ar: 'مطور ويب حر' },
      { en: 'IT Support Specialist', ar: 'دعم فني IT' },
      { en: 'Software Engineering Intern', ar: 'تدريب هندسة برمجيات' },
    ],
    experienceBullets: [
      {
        en: 'Built responsive, mobile-first interfaces using HTML, CSS, JavaScript, and modern frameworks.',
        ar: 'طورت واجهات متجاوبة للموبايل والكمبيوتر باستخدام تقنيات الويب الحديثة.',
      },
      {
        en: 'Integrated REST APIs cleanly with loading, error, and empty state handling.',
        ar: 'ربطت الواجهات بـ REST APIs مع معالجة حالات التحميل والأخطاء.',
      },
      {
        en: 'Fixed bugs, improved page loading speed, and maintained clean version history with Git and GitHub.',
        ar: 'أصلحت الأخطاء وحسّنت سرعة الصفحات باستخدام Git وGitHub.',
      },
      {
        en: 'Designed SQL queries and relational database tables to store and retrieve application records.',
        ar: 'كتبت استعلامات SQL وصممت جداول قواعد البيانات.',
      },
      {
        en: 'Diagnosed hardware, software, and network issues for end users and documented recurring fixes.',
        ar: 'شخّصت أعطال الأجهزة والبرامج والشبكات ووثّقت الحلول.',
      },
      {
        en: 'Collaborated with designers and developers during code reviews and weekly sprint planning.',
        ar: 'تعاونت مع المصممين والمطورين في مراجعة الكود وتخطيط المهام.',
      },
      {
        en: 'Automated repetitive reporting or data cleanup tasks using scripts and structured spreadsheets.',
        ar: 'أتمتّ مهام التقارير المتكررة وتنظيف البيانات باستخدام سكربتات.',
      },
      {
        en: 'Tested core user flows manually across browsers and devices before each deployment.',
        ar: 'اختبرت مسارات الاستخدام الأساسية على متصفحات وأجهزة متعددة قبل الإطلاق.',
      },
    ],
    projectExamples: [
      {
        arTitle: 'مشروع ويب كامل جاهز',
        enTitle: 'Full-Stack Web App',
        name: 'Task & Booking Web App',
        stack: 'React, TypeScript, REST API, SQL',
        dates: '2025',
        bullets: [
          'Built a responsive web app allowing users to create, filter, and track records seamlessly.',
          'Implemented client-side validation, clean mobile layout, and structured backend endpoints.',
        ],
      },
      {
        arTitle: 'متجر أو صفحة هبوط',
        enTitle: 'Landing Page / Store UI',
        name: 'Responsive Product Catalog Site',
        stack: 'HTML, CSS, JavaScript',
        dates: '2024',
        bullets: [
          'Developed a fast-loading Arabic/English catalog interface optimized for mobile shoppers.',
          'Deployed live via GitHub Pages with clean semantic markup.',
        ],
      },
    ],
    skillGroups: [
      {
        category: 'Languages & Frameworks',
        arCat: 'لغات وأطر عمل',
        items: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js', 'Python', 'SQL'],
      },
      {
        category: 'Tools & Platforms',
        arCat: 'أدوات ومنصات',
        items: ['Git & GitHub', 'VS Code', 'REST APIs', 'Postman', 'Linux Basics', 'Excel / Power BI'],
      },
      {
        category: 'Soft Skills',
        arCat: 'مهارات شخصية',
        items: ['Problem Solving', 'Debugging', 'Team Collaboration', 'Self-Learning', 'Clear Documentation'],
      },
    ],
    certifications: [
      { en: 'Meta Front-End Developer Certificate', ar: 'شهادة تطوير الواجهات من ميتا' },
      { en: 'Google IT Support Professional Certificate', ar: 'شهادة الدعم الفني من جوجل' },
      { en: 'CS50: Introduction to Computer Science', ar: 'دورة CS50 لعلوم الحاسب' },
      { en: 'Google Data Analytics Certificate', ar: 'شهادة تحليل البيانات من جوجل' },
    ],
    starterCv: {
      title: 'Junior Software Developer',
      summary:
        'Practical Junior Software Developer focused on delivering fast, user-friendly applications using modern JavaScript/TypeScript frameworks and REST APIs. Experienced in translating requirements into clean, maintainable implementations.',
      experience: [
        {
          role: 'Frontend Developer Intern',
          company: '',
          location: '',
          dates: 'Summer 2025',
          bullets: [
            'Built responsive, mobile-first interfaces using HTML, CSS, JavaScript, and modern frameworks.',
            'Integrated REST APIs cleanly with loading, error, and empty state handling.',
            'Fixed bugs, improved page loading speed, and maintained clean version history with Git and GitHub.',
          ],
        },
      ],
      projects: [
        {
          name: 'Task & Booking Web App',
          stack: 'React, TypeScript, REST API, SQL',
          dates: '2025',
          link: '',
          bullets: [
            'Built a responsive web app allowing users to create, filter, and track records seamlessly.',
            'Implemented client-side validation, clean mobile layout, and structured backend endpoints.',
          ],
        },
      ],
      education: [{ degree: 'B.Sc. in Computer Science', school: '', location: '', dates: '', details: '' }],
      skills: [
        { category: 'Languages & Frameworks', items: 'HTML, CSS, JavaScript, TypeScript, React, SQL' },
        { category: 'Tools & Platforms', items: 'Git & GitHub, VS Code, REST APIs, Postman' },
        { category: 'Soft Skills', items: 'Problem Solving, Debugging, Team Collaboration' },
      ],
      certifications: [],
      languages: 'Arabic (Native), English (Very Good)',
    },
  },
  {
    id: 'engineering',
    arLabel: 'هندسة (مدني/ميكانيكا/كهرباء)',
    enLabel: 'Engineering',
    arDesc: 'مهندس موقع، مكتب فني، صيانة، كهرباء',
    enDesc: 'Site, technical office, electrical, mechanical',
    recommendedTemplate: 'executive',
    defaultRole: 'Site Engineer',
    titles: [
      { en: 'Civil Site Engineer', ar: 'مهندس موقع مدني' },
      { en: 'Technical Office Engineer', ar: 'مهندس مكتب فني' },
      { en: 'Electrical Engineer', ar: 'مهندس كهرباء' },
      { en: 'Mechanical Maintenance Engineer', ar: 'مهندس صيانة ميكانيكية' },
      { en: 'Architect', ar: 'مهندس معماري' },
      { en: 'HSE / Safety Engineer', ar: 'مهندس سلامة وصحة مهنية' },
    ],
    summaries: [
      {
        id: 'eng_fresh',
        arTitle: 'مهندس حديث تخرج',
        enTitle: 'Graduate Engineer',
        arMeaning: 'مهندس منظم يجيد برامج الرسم الهندسي ومتابعة التنفيذ بالموقع وفق المواصفات.',
        en: 'Detail-oriented {ROLE} with strong fundamentals in engineering drawings, site supervision, and quantity estimation. Proficient in AutoCAD and Microsoft Excel, eager to contribute to safe and timely project delivery.',
      },
      {
        id: 'eng_general',
        arTitle: 'تنفيذ وإشراف موقع',
        enTitle: 'Site Execution',
        arMeaning: 'يشرف على أعمال الموقع والعمالة ويراجع جودة التنفيذ والالتزام بالجدول الزمني.',
        en: 'Hands-on {ROLE} experienced in supervising daily site activities, reviewing shop drawings, and coordinating subcontractors. Focused on quality standards, safety compliance, and reducing rework.',
      },
      {
        id: 'eng_results',
        arTitle: 'مكتب فني وصيانة',
        enTitle: 'Technical & Maintenance',
        arMeaning: 'يركز على حصر الكميات والمستخلصات أو الصيانة الوقائية وتقليل الأعطال.',
        en: 'Practical {ROLE} skilled in BOQ take-offs, technical documentation, preventive maintenance checklists, and troubleshooting. Committed to cost control, accurate progress reporting, and operational reliability.',
      },
    ],
    experienceRoles: [
      { en: 'Site Engineer', ar: 'مهندس موقع' },
      { en: 'Technical Office Engineer', ar: 'مهندس مكتب فني' },
      { en: 'Site Engineering Intern', ar: 'تدريب موقع هندسي' },
      { en: 'Maintenance Engineer', ar: 'مهندس صيانة' },
    ],
    experienceBullets: [
      {
        en: 'Supervised daily site execution and verified work compliance with drawings and project specifications.',
        ar: 'أشرفت على التنفيذ اليومي بالموقع وتأكدت من مطابقته للرسومات والمواصفات.',
      },
      {
        en: 'Prepared quantity take-offs (BOQ), daily progress logs, and material request sheets.',
        ar: 'أعددت حصر الكميات (BOQ) وتقارير الإنجاز اليومية وطلبات الخامات.',
      },
      {
        en: 'Reviewed and updated CAD drawings and shop drawings for field team execution.',
        ar: 'راجعت وعدّلت لوحات AutoCAD والـ Shop Drawings لفريق التنفيذ.',
      },
      {
        en: 'Coordinated with subcontractors and suppliers to avoid delays and keep schedules on track.',
        ar: 'نسقت مع المقاولين والموردين لتقليل التأخيرات والالتزام بالجدول الزمني.',
      },
      {
        en: 'Conducted routine equipment inspections and preventive maintenance checks to minimize downtime.',
        ar: 'نفّذت الفحوصات الدورية والصيانة الوقائية للمعدات لتقليل التوقفات.',
      },
      {
        en: 'Enforced HSE safety procedures and toolbox talks across active work zones.',
        ar: 'تابعت تطبيق إجراءات السلامة والصحة المهنية داخل الموقع.',
      },
      {
        en: 'Assisted in quality control inspections and snag-list closure before client handover.',
        ar: 'شاركت في فحص الجودة وإنهاء الملاحظات قبل التسليم للعميل.',
      },
      {
        en: 'Tracked weekly productivity, labor distribution, and cost updates in Microsoft Excel.',
        ar: 'تابعت الإنتاجية الأسبوعية وتوزيع العمالة والتكاليف على إكسيل.',
      },
    ],
    projectExamples: [
      {
        arTitle: 'مشروع تخرج هندسي',
        enTitle: 'Engineering Graduation Project',
        name: 'Structural / MEP Design Graduation Project',
        stack: 'AutoCAD, Revit, Excel',
        dates: '2025',
        bullets: [
          'Completed full design calculations, layout drawings, and bill of quantities as part of a team.',
          'Prepared clear technical report and final jury presentation summarizing design decisions.',
        ],
      },
      {
        arTitle: 'تدريب صيفي بموقع',
        enTitle: 'Site Training Report',
        name: 'Construction Site Supervision Training',
        stack: 'Quality Checks, BOQ, HSE',
        dates: '2024',
        bullets: [
          'Shadowed senior engineers during concrete pouring, finishing works, and inspection tests.',
          'Documented daily site checklists and safety observations.',
        ],
      },
    ],
    skillGroups: [
      {
        category: 'Engineering',
        arCat: 'مهارات هندسية',
        items: ['Site Supervision', 'Shop Drawings', 'BOQ & Estimation', 'Quality Control (QC)', 'Preventive Maintenance', 'HSE Safety'],
      },
      {
        category: 'Software',
        arCat: 'برامج هندسية',
        items: ['AutoCAD', 'Revit', 'SAP2000 / ETABS', 'Primavera P6', 'SolidWorks', 'Microsoft Excel'],
      },
      {
        category: 'Soft Skills',
        arCat: 'مهارات شخصية',
        items: ['Team Leadership', 'Problem Solving', 'Negotiation', 'Time Management', 'Reporting'],
      },
    ],
    certifications: [
      { en: 'AutoCAD 2D & 3D Practical Diploma', ar: 'دبلومة أوتوكاد عملي' },
      { en: 'OSHA 30-Hour General Industry / Construction', ar: 'شهادة أوشا للسلامة المهنية' },
      { en: 'Primavera P6 Project Scheduling Course', ar: 'دورة تخطيط المشاريع بريمافيرا' },
      { en: 'Revit Fundamentals Workshop', ar: 'ورشة أساسيات ريفيت' },
    ],
    starterCv: {
      title: 'Site Engineer',
      summary:
        'Detail-oriented Site Engineer with strong fundamentals in engineering drawings, site supervision, and quantity estimation. Proficient in AutoCAD and Microsoft Excel, eager to contribute to safe and timely project delivery.',
      experience: [
        {
          role: 'Site Engineering Intern',
          company: '',
          location: '',
          dates: 'Summer 2025',
          bullets: [
            'Supervised daily site execution and verified work compliance with drawings and project specifications.',
            'Prepared quantity take-offs (BOQ), daily progress logs, and material request sheets.',
            'Enforced HSE safety procedures and toolbox talks across active work zones.',
          ],
        },
      ],
      projects: [],
      education: [{ degree: 'B.Sc. in Engineering', school: '', location: '', dates: '', details: '' }],
      skills: [
        { category: 'Engineering', items: 'Site Supervision, Shop Drawings, BOQ & Estimation, Quality Control (QC)' },
        { category: 'Software', items: 'AutoCAD, Microsoft Excel, Primavera P6' },
        { category: 'Soft Skills', items: 'Team Leadership, Problem Solving, Time Management' },
      ],
      certifications: [],
      languages: 'Arabic (Native), English (Very Good)',
    },
  },
  {
    id: 'medical',
    arLabel: 'طبي وصيدلة',
    enLabel: 'Medical & Pharmacy',
    arDesc: 'صيدلي، تمريض، دعاية طبية، استقبال عيادة',
    enDesc: 'Pharmacist, nurse, medical rep, clinic',
    recommendedTemplate: 'harvard',
    defaultRole: 'Community Pharmacist',
    titles: [
      { en: 'Community Pharmacist', ar: 'صيدلي' },
      { en: 'Medical Representative', ar: 'مندوب دعاية طبية' },
      { en: 'Registered Nurse', ar: 'تمريض' },
      { en: 'Clinical Pharmacist', ar: 'صيدلي إكلينيكي' },
      { en: 'Clinic Coordinator', ar: 'منسق عيادة / استقبال طبي' },
      { en: 'Laboratory Technician', ar: 'أخصائي تحاليل' },
    ],
    summaries: [
      {
        id: 'med_fresh',
        arTitle: 'حديث تخرج طبي أو صيدلة',
        enTitle: 'Healthcare Graduate',
        arMeaning: 'مهتم بسلامة المريض وخدمته بدقة وتعاطف، وسريع في التعلم والعمل ضمن فريق طبي.',
        en: 'Compassionate and accurate {ROLE} dedicated to patient safety, clear communication, and ethical healthcare delivery. Eager to apply academic knowledge and training experience in a busy clinical or pharmacy setting.',
      },
      {
        id: 'med_general',
        arTitle: 'خدمة مرضى وصرف دواء',
        enTitle: 'Patient Care & Counseling',
        arMeaning: 'يجيد مراجعة الروشتات وتوجيه المرضى ومتابعة المخزون والسجلات الطبية.',
        en: 'Reliable {ROLE} skilled in prescription verification, patient counseling, vital monitoring, and maintaining organized medical records. Calm under pressure and committed to high standards of care.',
      },
      {
        id: 'med_results',
        arTitle: 'دعاية طبية وعلاقات أطباء',
        enTitle: 'Medical Sales & Outreach',
        arMeaning: 'للباحثين عن وظيفة Medical Rep: عرض المنتجات الطبية وبناء علاقات مهنية مع الأطباء.',
        en: 'Articulate {ROLE} with strong scientific knowledge and persuasive presentation skills. Focused on building trusted relationships with physicians, conducting regular clinic visits, and achieving territory targets.',
      },
    ],
    experienceRoles: [
      { en: 'Community Pharmacist', ar: 'صيدلي' },
      { en: 'Pharmacy Intern', ar: 'تدريب صيدلية' },
      { en: 'Medical Representative', ar: 'مندوب دعاية طبية' },
      { en: 'Clinic Nurse', ar: 'تمريض عيادة / مستشفى' },
    ],
    experienceBullets: [
      {
        en: 'Dispensed prescriptions accurately and counseled patients on dosage, usage, and side effects.',
        ar: 'صرفت الروشتات بدقة ووجّهت المرضى للجرعات وطريقة الاستخدام.',
      },
      {
        en: 'Checked drug interactions, expiry dates, and stock replenishment levels regularly.',
        ar: 'راجعت التداخلات الدوائية وتواريخ الصلاحية ونواقص المخزون.',
      },
      {
        en: 'Monitored patient vitals, prepared treatment areas, and assisted doctors during procedures.',
        ar: 'تابعت العلامات الحيوية وجهزت غرف الكشف وساعدت الأطباء.',
      },
      {
        en: 'Conducted daily clinic and pharmacy visits to present product benefits to physicians.',
        ar: 'نفّذت زيارات يومية للعيادات والصيدليات لعرض المنتجات الطبية.',
      },
      {
        en: 'Maintained accurate patient files, appointment logs, and insurance documentation.',
        ar: 'نظمت ملفات المرضى وجداول المواعيد وأوراق التأمين بدقة.',
      },
      {
        en: 'Handled patient questions with empathy and ensured confidentiality of health records.',
        ar: 'تعاملت مع استفسارات المرضى بلطف مع حفظ سرية البيانات الطبية.',
      },
      {
        en: 'Prepared daily inventory, sales, and doctor feedback reports in Excel or pharmacy systems.',
        ar: 'أعددت تقارير الجرد والمبيعات وملاحظات الأطباء يوميًا.',
      },
      {
        en: 'Followed strict hygiene, sterilization, and infection-control protocols.',
        ar: 'التزمت بقواعد النظافة والتعقيم ومكافحة العدوى.',
      },
    ],
    projectExamples: [
      {
        arTitle: 'حملة توعية صحية',
        enTitle: 'Health Awareness Campaign',
        name: 'Community Health Awareness Day',
        stack: 'Patient Education, Teamwork',
        dates: '2024',
        bullets: [
          'Educated visitors on medication adherence, blood pressure checks, and preventive care.',
          'Prepared simplified Arabic/English handouts to improve patient understanding.',
        ],
      },
      {
        arTitle: 'مشروع تخرج طبي',
        enTitle: 'Clinical Research Project',
        name: 'Graduation Case Study Review',
        stack: 'Clinical Research, PowerPoint',
        dates: '2025',
        bullets: [
          'Reviewed published clinical guidelines and summarized practical recommendations.',
          'Presented findings cleanly to faculty reviewers.',
        ],
      },
    ],
    skillGroups: [
      {
        category: 'Clinical & Healthcare',
        arCat: 'مهارات طبية',
        items: ['Patient Counseling', 'Prescription Review', 'Drug Interactions', 'Inventory Control', 'Vital Signs', 'Infection Control'],
      },
      {
        category: 'Systems & Tools',
        arCat: 'أنظمة وأدوات',
        items: ['Pharmacy Management Systems', 'Microsoft Excel', 'Medical Terminology', 'CRM Reporting', 'Insurance Claims'],
      },
      {
        category: 'Soft Skills',
        arCat: 'مهارات شخصية',
        items: ['Empathy', 'Attention to Detail', 'Calm Under Pressure', 'Communication', 'Ethics & Privacy'],
      },
    ],
    certifications: [
      { en: 'Basic Life Support (BLS) Certificate', ar: 'شهادة الإنعاش القلبي الأساسي BLS' },
      { en: 'Good Pharmacy Practice (GPP) Workshop', ar: 'ورشة الممارسة الصيدلانية الجيدة' },
      { en: 'Medical Detailing & Sales Skills Course', ar: 'كورس مهارات الدعاية الطبية' },
      { en: 'Infection Control Basics Certificate', ar: 'شهادة أساسيات مكافحة العدوى' },
    ],
    starterCv: {
      title: 'Community Pharmacist',
      summary:
        'Compassionate and accurate Community Pharmacist dedicated to patient safety, clear communication, and ethical healthcare delivery. Eager to apply academic knowledge and training experience in a busy clinical or pharmacy setting.',
      experience: [
        {
          role: 'Pharmacy Intern',
          company: '',
          location: '',
          dates: '2024 - Present',
          bullets: [
            'Dispensed prescriptions accurately and counseled patients on dosage, usage, and side effects.',
            'Checked drug interactions, expiry dates, and stock replenishment levels regularly.',
            'Handled patient questions with empathy and ensured confidentiality of health records.',
          ],
        },
      ],
      projects: [],
      education: [{ degree: 'Bachelor of Pharmacy (B.Pharm.)', school: '', location: '', dates: '', details: '' }],
      skills: [
        { category: 'Clinical & Healthcare', items: 'Patient Counseling, Prescription Review, Drug Interactions, Inventory Control' },
        { category: 'Systems & Tools', items: 'Pharmacy Management Systems, Microsoft Excel, Medical Terminology' },
        { category: 'Soft Skills', items: 'Empathy, Attention to Detail, Calm Under Pressure' },
      ],
      certifications: [],
      languages: 'Arabic (Native), English (Very Good)',
    },
  },
  {
    id: 'operations',
    arLabel: 'لوجستيات ومشتريات ومخازن',
    enLabel: 'Operations, Logistics & Supply Chain',
    arDesc: 'مخازن، مشتريات، شحن، تشغيل يومي',
    enDesc: 'Logistics, procurement, warehouse, supply chain',
    recommendedTemplate: 'executive',
    defaultRole: 'Operations Coordinator',
    titles: [
      { en: 'Operations Coordinator', ar: 'منسق عمليات' },
      { en: 'Procurement Specialist', ar: 'أخصائي مشتريات' },
      { en: 'Supply Chain Coordinator', ar: 'منسق سلاسل إمداد' },
      { en: 'Logistics Officer', ar: 'مسؤول لوجستيات وشحن' },
      { en: 'Warehouse Supervisor', ar: 'مشرف مخازن' },
      { en: 'Storekeeper', ar: 'أمين مخزن' },
    ],
    summaries: [
      {
        id: 'ops_fresh',
        arTitle: 'حديث تخرج عمليات ومخازن',
        enTitle: 'Operations Starter',
        arMeaning: 'منظم ودقيق في متابعة الطلبات والمخزون والموردين مع إجادة إكسيل.',
        en: 'Organized and proactive {ROLE} with strong coordination, inventory tracking, and Excel skills. Eager to support timely deliveries, accurate stock records, and reliable day-to-day operations.',
      },
      {
        id: 'ops_general',
        arTitle: 'مشتريات وتنسيق موردين',
        enTitle: 'Procurement & Vendors',
        arMeaning: 'يتابع عروض الأسعار وأوامر الشراء والتسليمات في مواعيدها وبأفضل تكلفة.',
        en: 'Dependable {ROLE} experienced in collecting vendor quotations, issuing purchase orders, and tracking shipments from warehouse to delivery. Focused on accuracy, cost efficiency, and smooth supplier communication.',
      },
      {
        id: 'ops_results',
        arTitle: 'تشغيل ومخازن وتقليل الهدر',
        enTitle: 'Inventory & Efficiency',
        arMeaning: 'يركز على الجرد الدوري وضبط المخزون وتقليل التأخيرات والأخطاء.',
        en: 'Results-oriented {ROLE} skilled in cycle counting, dispatch planning, and KPI reporting. Committed to eliminating stock discrepancies, optimizing order turnaround times, and maintaining safe warehouse procedures.',
      },
    ],
    experienceRoles: [
      { en: 'Operations Coordinator', ar: 'منسق عمليات' },
      { en: 'Procurement Assistant', ar: 'مساعد مشتريات' },
      { en: 'Storekeeper', ar: 'أمين مخزن' },
      { en: 'Logistics Intern', ar: 'تدريب لوجستيات' },
    ],
    experienceBullets: [
      {
        en: 'Tracked daily shipments, delivery schedules, and dispatch updates to keep orders on time.',
        ar: 'تابعت الشحنات اليومية ومواعيد التسليم لضمان وصول الطلبات في وقتها.',
      },
      {
        en: 'Collected supplier quotations, compared pricing, and prepared purchase order sheets.',
        ar: 'جمعت عروض الأسعار وقارنت التكاليف وجهزت أوامر الشراء.',
      },
      {
        en: 'Verified incoming deliveries against purchase orders and reported damaged or missing items.',
        ar: 'راجعت الشحنات الواردة وطابقتها مع أوامر الشراء وأبلغت عن أي نواقص.',
      },
      {
        en: 'Conducted regular inventory counts and updated stock movement logs accurately.',
        ar: 'نفّذت الجرد الدوري وحدّثت سجلات حركة المخزون بدقة.',
      },
      {
        en: 'Maintained Excel dashboards tracking stock levels, reorder points, and pending orders.',
        ar: 'تابعت مستويات المخزون والطلبات المعلقة باستخدام تقارير إكسيل.',
      },
      {
        en: 'Coordinated between sales, warehouse, and accounting teams to resolve delivery bottlenecks.',
        ar: 'نسقت بين المبيعات والمخزن والحسابات لحل مشاكل التأخير.',
      },
      {
        en: 'Organized warehouse shelves and labeling systems to speed up picking and packing.',
        ar: 'نظّمت المخزن والترقيم لتسريع تجهيز وتغليف الطلبات.',
      },
      {
        en: 'Prepared weekly vendor performance and delivery delay summaries for management.',
        ar: 'أعددت تقارير أسبوعية بأداء الموردين ومعدلات التأخير للإدارة.',
      },
    ],
    projectExamples: [
      {
        arTitle: 'شيت جرد ومتابعة مخزون',
        enTitle: 'Inventory Sheet Model',
        name: 'Stock & Reorder Alert Tracker',
        stack: 'Microsoft Excel, Formulas',
        dates: '2025',
        bullets: [
          'Built a clear stock sheet flagging low-quantity items automatically before stockouts.',
          'Tracked incoming POs and supplier lead times in one view.',
        ],
      },
      {
        arTitle: 'دراسة مقارنة موردين',
        enTitle: 'Vendor Comparison Sheet',
        name: 'Supplier Quotation Matrix',
        stack: 'Excel, Procurement Analysis',
        dates: '2024',
        bullets: [
          'Compared multiple vendors by unit price, payment terms, and delivery time.',
          'Presented recommended sourcing option to streamline purchasing decisions.',
        ],
      },
    ],
    skillGroups: [
      {
        category: 'Supply Chain & Ops',
        arCat: 'عمليات ولوجستيات',
        items: ['Inventory Management', 'Purchase Orders', 'Vendor Negotiation', 'Dispatch Planning', 'Cycle Counting', 'Shipment Tracking'],
      },
      {
        category: 'Tools',
        arCat: 'برامج وأدوات',
        items: ['Microsoft Excel', 'ERP Basics (Odoo/SAP)', 'Google Sheets', 'Outlook', 'Barcode Systems'],
      },
      {
        category: 'Soft Skills',
        arCat: 'مهارات شخصية',
        items: ['Attention to Detail', 'Problem Solving', 'Organization', 'Negotiation', 'Working Under Pressure'],
      },
    ],
    certifications: [
      { en: 'Supply Chain Management Basics Certificate', ar: 'شهادة أساسيات سلاسل الإمداد' },
      { en: 'Procurement & Negotiation Skills Course', ar: 'دورة المشتريات والتفاوض' },
      { en: 'Advanced Excel for Logistics & Stock', ar: 'إكسيل متقدم للمخازن والعمليات' },
      { en: 'Warehouse Safety & Operations Workshop', ar: 'ورشة إدارة وسلامة المخازن' },
    ],
    starterCv: {
      title: 'Operations Coordinator',
      summary:
        'Dependable Operations Coordinator experienced in collecting vendor quotations, issuing purchase orders, and tracking shipments from warehouse to delivery. Focused on accuracy, cost efficiency, and smooth supplier communication.',
      experience: [
        {
          role: 'Operations Coordinator',
          company: '',
          location: '',
          dates: '2024 - Present',
          bullets: [
            'Tracked daily shipments, delivery schedules, and dispatch updates to keep orders on time.',
            'Verified incoming deliveries against purchase orders and reported damaged or missing items.',
            'Conducted regular inventory counts and updated stock movement logs accurately.',
          ],
        },
      ],
      projects: [],
      education: [{ degree: 'Bachelor of Commerce (B.Com.)', school: '', location: '', dates: '', details: '' }],
      skills: [
        { category: 'Supply Chain & Ops', items: 'Inventory Management, Purchase Orders, Shipment Tracking, Cycle Counting' },
        { category: 'Tools', items: 'Microsoft Excel, Google Sheets, Outlook' },
        { category: 'Soft Skills', items: 'Attention to Detail, Organization, Working Under Pressure' },
      ],
      certifications: [],
      languages: 'Arabic (Native), English (Very Good)',
    },
  },
];

// Common Egyptian male, female, and family names for accurate Arabic -> English suggestions
export const ARABIC_NAME_MAP: Record<string, string> = {
  // Compound names (matched after stripping spaces inside client logic)
  عبدالله: 'Abdullah',
  عبدالرحمن: 'Abdelrahman',
  عبدالعزيز: 'Abdelaziz',
  عبدالمجيد: 'Abdelmaguid',
  عبدالفتاح: 'Abdelfattah',
  عبدالحميد: 'Abdelhamid',
  عبدالكريم: 'Abdelkarim',
  عبداللطيف: 'Abdellatif',
  عبدالسلام: 'Abdelsalam',
  عبدالعليم: 'Abdelalim',
  عبدالمولى: 'Abdelmawla',
  عبدالناصر: 'Abdelnasser',
  عبدالرازق: 'Abdelrazek',
  عبدالهادي: 'Abdelhadi',
  ابوالعلا: 'Aboulala',
  ابوبكر: 'Aboubakr',
  صلاحالدين: 'Salah El-Din',
  علاءالدين: 'Alaa El-Din',
  سيفالدين: 'Seif El-Din',
  // Male first names & surnames
  أحمد: 'Ahmed',
  احمد: 'Ahmed',
  محمد: 'Mohamed',
  محمود: 'Mahmoud',
  مصطفى: 'Mostafa',
  مصطفي: 'Mostafa',
  يوسف: 'Youssef',
  عمر: 'Omar',
  عمرو: 'Amr',
  علي: 'Ali',
  على: 'Ali',
  إبراهيم: 'Ibrahim',
  ابراهيم: 'Ibrahim',
  إسلام: 'Islam',
  اسلام: 'Islam',
  كريم: 'Karim',
  خالد: 'Khaled',
  طارق: 'Tarek',
  حسن: 'Hassan',
  حسين: 'Hussein',
  سعيد: 'Saeed',
  سعد: 'Saad',
  سيد: 'Sayed',
  السيد: 'El-Sayed',
  صلاح: 'Salah',
  عادل: 'Adel',
  علاء: 'Alaa',
  أيمن: 'Ayman',
  ايمن: 'Ayman',
  هشام: 'Hesham',
  وليد: 'Walid',
  ياسر: 'Yasser',
  رامي: 'Ramy',
  شادي: 'Shady',
  فادي: 'Fady',
  مينا: 'Mina',
  بيشوي: 'Bishoy',
  كيرلس: 'Kirollos',
  جرجس: 'Girgis',
  ميشيل: 'Michel',
  جورج: 'George',
  أبانوب: 'Abanoub',
  ابانوب: 'Abanoub',
  زياد: 'Ziad',
  إياد: 'Eyad',
  اياد: 'Eyad',
  آدم: 'Adam',
  ادم: 'Adam',
  مازن: 'Mazen',
  مروان: 'Marwan',
  أدهم: 'Adham',
  ادهم: 'Adham',
  باسم: 'Bassem',
  حازم: 'Hazem',
  شريف: 'Sherif',
  أشرف: 'Ashraf',
  اشرف: 'Ashraf',
  تامر: 'Tamer',
  هاني: 'Hany',
  عماد: 'Emad',
  عصام: 'Essam',
  جمال: 'Gamal',
  كمال: 'Kamal',
  نبيل: 'Nabil',
  منير: 'Mounir',
  سمير: 'Samir',
  عاطف: 'Atef',
  مجدي: 'Magdy',
  فتحي: 'Fathy',
  فوزي: 'Fawzy',
  حمدي: 'Hamdy',
  رضا: 'Reda',
  محسن: 'Mohsen',
  ممدوح: 'Mamdouh',
  أسامة: 'Osama',
  اسامة: 'Osama',
  اسامه: 'Osama',
  وائل: 'Wael',
  ماجد: 'Maged',
  مؤمن: 'Moamen',
  معاذ: 'Moaz',
  حمزة: 'Hamza',
  أنس: 'Anas',
  انس: 'Anas',
  بلال: 'Belal',
  مالك: 'Malek',
  سيف: 'Seif',
  فارس: 'Fares',
  معتز: 'Moataz',
  نادر: 'Nader',
  رامز: 'Ramez',
  توفيق: 'Tawfik',
  رفعت: 'Refaat',
  حلمي: 'Helmy',
  صابر: 'Saber',
  صالح: 'Saleh',
  ناصر: 'Nasser',
  منصور: 'Mansour',
  مسعد: 'Mosaad',
  فؤاد: 'Fouad',
  شعبان: 'Shaaban',
  رمضان: 'Ramadan',
  رجب: 'Ragab',
  عثمان: 'Osman',
  سليمان: 'Soliman',
  إسماعيل: 'Ismail',
  اسماعيل: 'Ismail',
  يحيى: 'Yehia',
  يحيي: 'Yehia',
  زكريا: 'Zakaria',
  مصعب: 'Musab',
  هيثم: 'Haitham',
  حاتم: 'Hatem',
  بهاء: 'Bahaa',
  ضياء: 'Diaa',
  حسام: 'Hossam',
  أكرم: 'Akram',
  اكرم: 'Akram',
  شوقي: 'Shawky',
  فريد: 'Farid',
  عزت: 'Ezzat',
  صفوت: 'Safwat',
  // Female first names
  سارة: 'Sara',
  ساره: 'Sara',
  مريم: 'Mariam',
  نور: 'Nour',
  نورهان: 'Nourhan',
  سلمى: 'Salma',
  آية: 'Aya',
  اية: 'Aya',
  إسراء: 'Esraa',
  اسراء: 'Esraa',
  منة: 'Menna',
  منه: 'Menna',
  منى: 'Mona',
  مني: 'Mona',
  ندى: 'Nada',
  ندي: 'Nada',
  ياسمين: 'Yasmine',
  هبة: 'Heba',
  هبه: 'Heba',
  فاطمة: 'Fatma',
  فاطمه: 'Fatma',
  زينب: 'Zeinab',
  أميرة: 'Amira',
  اميرة: 'Amira',
  اميره: 'Amira',
  هاجر: 'Hager',
  إيمان: 'Eman',
  ايمان: 'Eman',
  أسماء: 'Asmaa',
  اسماء: 'Asmaa',
  أمل: 'Amal',
  امل: 'Amal',
  رنا: 'Rana',
  ريم: 'Reem',
  دينا: 'Dina',
  دعاء: 'Doaa',
  شيماء: 'Shaimaa',
  نهى: 'Noha',
  نهي: 'Noha',
  غادة: 'Ghada',
  غاده: 'Ghada',
  مروة: 'Marwa',
  مروه: 'Marwa',
  رحاب: 'Rehab',
  رانيا: 'Rania',
  هند: 'Hend',
  مها: 'Maha',
  مي: 'Mai',
  ملك: 'Malak',
  جنى: 'Jana',
  جنا: 'Jana',
  لجين: 'Logain',
  روان: 'Rawan',
  حبيبة: 'Habiba',
  حبيبه: 'Habiba',
  يارا: 'Yara',
  فرح: 'Farah',
  حنين: 'Haneen',
  تقى: 'Toka',
  آلاء: 'Alaa',
  الاء: 'Alaa',
  نرمين: 'Nermine',
  مارينا: 'Marina',
  فيرونيكا: 'Veronica',
  كريستين: 'Christine',
  سمر: 'Samar',
  سهى: 'Soha',
  سهير: 'Soheir',
  عبير: 'Abeer',
  سحر: 'Sahar',
  حنان: 'Hanan',
  صفاء: 'Safaa',
  وفاء: 'Wafaa',
  نجلاء: 'Naglaa',
  سمية: 'Somaya',
  خديجة: 'Khadija',
  عائشة: 'Aisha',
  عائشه: 'Aisha',
  أروى: 'Arwa',
  اروى: 'Arwa',
  شروق: 'Shorouk',
  شهد: 'Shahd',
  ميار: 'Mayar',
  تسنيم: 'Tasneem',
  بسنت: 'Basant',
  // Common Egyptian surnames
  المصري: 'El-Masry',
  مصري: 'Masry',
  الشناوي: 'El-Shenawy',
  الشافعي: 'El-Shafei',
  النجار: 'El-Naggar',
  البنا: 'El-Banna',
  الدين: 'El-Din',
  عوض: 'Awad',
  بدوي: 'Badawy',
  سالم: 'Salem',
  سلامة: 'Salama',
  سلامه: 'Salama',
  يونس: 'Younes',
  شحاتة: 'Shehata',
  شحاته: 'Shehata',
  غريب: 'Gharib',
  قاسم: 'Kassem',
  كامل: 'Kamel',
  راشد: 'Rashed',
  زيدان: 'Zidan',
  عيسى: 'Eissa',
  موسى: 'Moussa',
  حامد: 'Hamed',
  صبري: 'Sabry',
  رشوان: 'Rashwan',
  جابر: 'Gaber',
  مرسي: 'Morsi',
  علام: 'Allam',
  حمدان: 'Hamdan',
  فرج: 'Farag',
  رزق: 'Rezk',
  جاد: 'Gad',
  خليل: 'Khalil',
  عزام: 'Azzam',
  بدير: 'Bedair',
  نجم: 'Negm',
  زكي: 'Zaki',
  ماهر: 'Maher',
  مختار: 'Mokhtar',
  بكر: 'Bakr',
  فهمي: 'Fahmy',
  عطية: 'Attia',
  عطيه: 'Attia',
  عبده: 'Abdou',
  جمعة: 'Gomaa',
  جمعه: 'Gomaa',
  فراج: 'Farag',
  عفيفي: 'Afify',
  دسوقي: 'Desouky',
  الدسوقي: 'El-Desouky',
  المنشاوي: 'El-Menshawy',
  الخطيب: 'El-Khatib',
  الشرقاوي: 'El-Sharkawy',
  الغزالي: 'El-Ghazaly',
  الهواري: 'El-Hawary',
  طنطاوي: 'Tantawy',
};
