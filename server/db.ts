import fs from 'fs';
import path from 'path';
import { 
  User, 
  CommunityReport, 
  ScamArticle, 
  QuizQuestion, 
  ScamAnalysis, 
  LinkAnalysis 
} from '../src/types';

interface DatabaseSchema {
  users: (User & { passwordHash: string })[];
  reports: CommunityReport[];
  analyses: ScamAnalysis[];
  linkAnalyses: LinkAnalysis[];
  articles: ScamArticle[];
  quizQuestions: QuizQuestion[];
  newsletterEmails: string[];
}

const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

// Ensure data directory exists
if (!fs.existsSync(path.dirname(DB_FILE))) {
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
}

const DEFAULT_ARTICLES: ScamArticle[] = [
  {
    id: 'banking-fraud',
    category: 'Banking',
    title: 'Account Suspension & Security Alert Phishing',
    howItWorks: 'Scammers send urgent emails or SMS alerts claiming your bank account is compromised, locked, or suspended due to suspicious activity. They provide a Link to a replica login page to capture your credentials, OTP, or PIN.',
    warningSigns: [
      'Extremely high urgency (e.g. "Locked in 24 hours")',
      'Suspicious, non-official sender address or SMS ID (e.g. generic mobile number)',
      'Links that don\'t match your bank\'s actual domain',
      'Requests for full PIN, OTP, or passwords'
    ],
    exampleMessages: [
      'BANK-ALERT: Your banking access has been blocked due to safety reasons. Please login immediately to reactivate: https://secure-bank-login-update.com/update',
      'Dear Customer, we detected a transaction of $1,499.00 on your account. If you did not authorize this, immediately call support or verify here: http://support-banking-portal-auth.net'
    ],
    realStory: 'Marcus received an SMS claiming to be from Chase Bank stating his card was suspended. Panicking, he clicked the link and entered his login details and the subsequent OTP he received. Within minutes, $4,000 was transferred out of his account.',
    staySafe: [
      'Never click banking links in unsolicited messages.',
      'Always type your bank\'s URL manually in a browser or use the official mobile app.',
      'Remember that banks will never ask you to disclose your OTP, PIN, or login password over the phone or SMS.'
    ],
    icon: 'Landmark'
  },
  {
    id: 'upi-scams',
    category: 'UPI',
    title: 'UPI "Request Money" & PIN Fraud',
    howItWorks: 'Scammers exploit UPI payment requests by sending a "Receive Money" request to users (often selling items on OLX, eBay, etc.). They trick the victim into entering their UPI PIN under the guise that it is required to "receive" the payment.',
    warningSigns: [
      'Entering your UPI PIN to "receive" or "credit" money (PIN is ONLY used to send money)',
      'Aggressive buyers who want to pay immediately via UPI without seeing the item',
      'Requests to scan QR codes to receive refunds or cashback'
    ],
    exampleMessages: [
      'Congratulations! You received a cash prize of ₹5,000 in your bank account. Scan this QR code and enter your PIN to claim: https://upi-cashback-reward.org/claim-cash',
      'I am sending you ₹2,000 for the bicycle. I have initiated a request, please click "Pay" and enter PIN to accept deposit.'
    ],
    realStory: 'Priya listed an old sofa on a local marketplace. A buyer offered full price instantly via UPI. He sent her a QR code to scan, saying it would deposit the money. Priya scanned it and entered her UPI PIN. Instantly, ₹15,000 was debited from her account.',
    staySafe: [
      'Never scan QR codes or enter your UPI PIN to receive money.',
      'Verify the transaction details on your UPI app before confirming any action.',
      'Keep payment notifications turned on and check the transaction status directly.'
    ],
    icon: 'Zap'
  },
  {
    id: 'crypto-scams',
    category: 'Crypto',
    title: 'High-Yield Investment & Token Scams',
    howItWorks: 'Scammers promise guaranteed 100x or 10x returns on cryptocurrency investments. They set up fake trading dashboards showing massive fictitious profits to entice victims to deposit more funds. When the victim tries to withdraw, the scammers demand heavy "taxes" or simply disappear.',
    warningSigns: [
      'Guaranteed high-yield returns with zero risk',
      'Websites that show your balance multiplying but do not let you withdraw',
      'Direct message offers on Telegram, Discord, or Instagram from beautiful profiles or "finance mentors"',
      'No registration with official financial regulators'
    ],
    exampleMessages: [
      'Hey bro, I made over $15,000 this week trading crypto with the advice of @CryptoExpertSarah. Check out her platform, minimum deposit is only $200! http://alpha-trade-returns.co',
      'SCAMSHIELD EXCLUSIVE: Earn 15% daily interest on USDT. No locked-up period. Smart contract audited. Join the future now: https://usdt-yield-farm-guarantee.io'
    ],
    realStory: 'Jonathan was added to a Telegram group promising "safe crypto mining returns". He started with $200, and the dashboard showed it grew to $800 in 3 days. Excited, he deposited his life savings of $12,000. When he tried to withdraw, he was told to deposit another $3,000 for "liquidity validation". The group then blocked him.',
    staySafe: [
      'Guaranteed returns in financial markets are a 100% guarantee of a scam.',
      'Do not trust strangers offering investment advice on social media apps.',
      'Conduct independent research and stick to reputable, fully regulated cryptocurrency exchanges.'
    ],
    icon: 'Coins'
  },
  {
    id: 'jobs-fraud',
    category: 'Jobs',
    title: 'Work-from-Home & Task-Based Job Scams',
    howItWorks: 'Scammers offer high-paying, flexible online work-from-home jobs (e.g., rating hotels, liking YouTube videos, or typing documents). Victims are paid small amounts initially to build trust, then coerced into "pre-funding" or upgrading their VIP levels with their own money to unlock higher-paying tasks.',
    warningSigns: [
      'Incredibly high pay for simple, unskilled tasks (e.g. "$300/day for liking videos")',
      'The hiring process is conducted entirely over Telegram or WhatsApp',
      'Requirement to pay money to buy starter kits, software, or "VIP levels"',
      'Unsolicited offers on WhatsApp from random country codes'
    ],
    exampleMessages: [
      'Hello, I am a recruiter from Amazon. We are hiring part-time workers to rate products from home. You can earn $100-$350 daily. Contact us on Telegram: @amazonjobs_recruit_78',
      'Earn $10 for every 3 videos you watch and like! Flexible hours. Direct daily payouts to your bank. Click here to join our WhatsApp task team: https://wa.me/job-portal-tasks'
    ],
    realStory: 'Sophia accepted an offer to review hotels on a specialized platform. She got $25 on her first day. The next day, she was told she had to deposit $100 to unlock high-yield hotel bookings. She did, and it showed she made $200. She kept depositing larger sums to "unlock" bookings, eventually losing $5,500.',
    staySafe: [
      'Legitimate employers will never ask you to pay money to get a job or perform tasks.',
      'Verify the job listing on the company\'s official careers page.',
      'Be skeptical of unsolicited job offers sent via personal messaging apps.'
    ],
    icon: 'Briefcase'
  },
  {
    id: 'courier-scams',
    category: 'Courier',
    title: 'Customs & Customs Fee Fraud (FedEx/DHL/IPS)',
    howItWorks: 'Scammers send alerts claiming a package addressed to you is held at customs due to illegal items (e.g. drugs, passports found in it) or due to outstanding customs fees. They pressure you to pay a fine or verification fee immediately via an online link to avoid arrest.',
    warningSigns: [
      'Threats of immediate legal action, arrest, or police involvement',
      'SMS alerts about delivery problems for a package you did not order',
      'Payments requested via UPI, cryptocurrency, or gift cards'
    ],
    exampleMessages: [
      'Your package with tracking #US9482937-CN has been intercepted by Customs due to unauthorized materials. To avoid a warrant of arrest, clarify immediately with the officer: http://customs-legal-clarification.gov-alert.co',
      'USPS NOTICE: Your package cannot be delivered due to an incorrect address. Please update your address and pay a $1.50 redelivery fee here: https://usps-redelivery-address-update.com'
    ],
    realStory: 'David received a call from someone claiming to be a DHL customs agent, saying a parcel sent in his name to Cambodia contained illegal drugs. They transferred the call to a "fake police inspector" on Skype who showed a fake badge and threatened arrest unless David paid a $5,000 "clearance deposit". Terrified, David transferred the money.',
    staySafe: [
      'Official delivery services and law enforcement will never contact you via Skype/WhatsApp or threaten immediate arrest for outstanding package fees.',
      'Track package status directly on the courier\'s official website using your original tracking ID.',
      'Never transfer money to personal bank accounts under the name of legal clearance.'
    ],
    icon: 'Package'
  },
  {
    id: 'dating-fraud',
    category: 'Dating',
    title: 'Romance & Catfishing Scams',
    howItWorks: 'Scammers create highly attractive fake profiles on dating apps or social media. Over weeks or months, they build deep emotional connections with victims. They eventually invent emergencies (e.g., medical crises, travel expenses, investment opportunities) and beg the victim to send money.',
    warningSigns: [
      'They profess deep love very quickly, before ever meeting in person',
      'They always make excuses to avoid video calls or face-to-face meetings',
      'They ask for money or crypto investments, or ask you to receive packages/money for them',
      'Their profile pictures look like professional models or stock photography'
    ],
    exampleMessages: [
      'My love, my father was just rushed to the hospital for emergency heart surgery. The hospital won\'t admit him without a $1,500 deposit. I am so scared and have no one else to ask. Can you wire it to me? I\'ll repay you as soon as I return to the US.',
      'I\'m setting up our future house, honey. My uncle gave me a tip on a gold-mining crypto platform where we can double our savings together. Send your savings to this wallet address so we can build our dream life.'
    ],
    realStory: 'Linda met "Arthur", an engineer working on an offshore oil rig, on a dating site. They chatted for 6 months. Arthur sent gorgeous photos but his camera was "always broken" during calls. Arthur claimed his bank cards were locked because of maritime security, and begged Linda for $8,000 to purchase helicopter transport for an injured crewman. She sent her savings and never heard from him again.',
    staySafe: [
      'Never send money, bank credentials, or intimate photos to anyone you have only met online.',
      'Reverse-image search their profile photos to see if they are stolen from others.',
      'Be highly suspicious of emotional stories that culminate in financial requests.'
    ],
    icon: 'Heart'
  }
];

const DEFAULT_REPORTS: CommunityReport[] = [
  {
    id: 'rep-1',
    message: 'Received a text message claiming to be from Netflix. "Your Netflix subscription has expired. Please update your payment information today to avoid interruption: http://netflix-billing-renew-portal.com". It looked very convincing!',
    category: 'Phishing',
    country: 'United States',
    platform: 'SMS',
    createdAt: '2026-07-18T14:30:00Z',
    upvotes: 42,
    downvotes: 1,
    votedUserIds: [],
    isFeatured: true,
    reportedBy: 'cyber_guardian'
  },
  {
    id: 'rep-2',
    message: 'Someone on WhatsApp offered me ₹450 per day just for clicking "Like" on 10 YouTube links. They paid me ₹100 on Google Pay at first, but then asked me to invest ₹2000 to "unlock high-paying task level 2". Classic task scam!',
    category: 'Job Scam',
    country: 'India',
    platform: 'WhatsApp',
    createdAt: '2026-07-18T16:15:00Z',
    upvotes: 89,
    downvotes: 2,
    votedUserIds: [],
    isFeatured: true,
    reportedBy: 'rahul_99'
  },
  {
    id: 'rep-3',
    message: 'A beautiful profile on Instagram added me and started chatting about cryptocurrency. After a few days, she recommended a trading site "http://gold-coin-mining-trade.com" where she is earning 20% weekly. This is a pig butchering / romance investment scam, do not trust!',
    category: 'Crypto Scam',
    country: 'Canada',
    platform: 'Instagram',
    createdAt: '2026-07-17T09:22:00Z',
    upvotes: 61,
    downvotes: 0,
    votedUserIds: [],
    isFeatured: false,
    reportedBy: 'm_smith'
  },
  {
    id: 'rep-4',
    message: 'Got an automated call claiming to be from Customs and Customs Duty officer. They said my courier contains contraband and illegal documents, and transferred my call to a Skype "officer" who demanded money to close the case. Please stay safe!',
    category: 'Courier Scam',
    country: 'United Kingdom',
    platform: 'Phone Call',
    createdAt: '2026-07-17T11:45:00Z',
    upvotes: 55,
    downvotes: 3,
    votedUserIds: [],
    isFeatured: false,
    reportedBy: 'Anonymous'
  },
  {
    id: 'rep-5',
    message: 'Received a high urgency email stating: "Your MetaMask wallet is flagged for compliance violation. You must verify your recovery phrase within 48 hours or face asset liquidation: http://metamask-security-vault-node.io". NEVER share your seed phrase!',
    category: 'Phishing',
    country: 'Germany',
    platform: 'Email',
    createdAt: '2026-07-16T18:02:00Z',
    upvotes: 112,
    downvotes: 1,
    votedUserIds: [],
    isFeatured: true,
    reportedBy: 'eth_dev_karl'
  }
];

const DEFAULT_QUIZ: QuizQuestion[] = [
  {
    id: 'q-1',
    scenario: 'You receive an SMS from an unknown number stating: "Your Amazon delivery package is delayed due to an incorrect postal address. Please pay a minor $1.50 processing fee to verify your address at https://us-amazon-package-update.com". What is your safest course of action?',
    options: [
      'Click the link and pay the $1.50 immediately to get your package.',
      'Ignore the message, and check your active orders directly in your official Amazon app or website.',
      'Reply to the message asking for their employee ID and credentials to verify them.',
      'Click the link just to see if the website looks authentic.'
    ],
    correctIndex: 1,
    explanation: 'Legitimate courier and e-commerce companies do not send SMS links to request payment for delayed orders. This is a common smishing (SMS phishing) tactic designed to harvest credit card information. Always verify deliveries directly on the official app or website.',
    points: 10
  },
  {
    id: 'q-2',
    scenario: 'A buyer on a marketplace offers to buy your old camera. They send you a UPI QR code on WhatsApp and say: "I have transferred the amount, please scan this code and enter your UPI PIN to claim and credit the amount to your account." What should you do?',
    options: [
      'Scan the QR code and enter your PIN, as it is a safe cashless transaction.',
      'Scan the QR code, but don\'t enter your PIN.',
      'Do not scan. UPI PIN is ONLY used to send or authorize money leaving your account, never to receive money.',
      'Report the QR code to your bank first, then scan it.'
    ],
    correctIndex: 2,
    explanation: 'Entering your UPI PIN always authorizes money to leave your account. Scammers send fake "receive money" QR codes or UPI requests to trick sellers into approving debits. No PIN is ever required to receive a payment or transfer.',
    points: 15
  },
  {
    id: 'q-3',
    scenario: 'An Instagram acquaintance introduces you to a "guaranteed" trading dashboard that promises 10% daily yield on USDT with zero risk. You invest $100 and see it grow to $300 on the screen. To withdraw, the platform asks for a $200 "tax fee". What is happening?',
    options: [
      'This is a legitimate platform, and you must pay the tax to unlock your earnings.',
      'This is an investment scam. The trading is completely simulated, the $300 is fake, and the tax is a second attempt to steal your money.',
      'It is a temporary glitch. You should wait a week and try to withdraw again without paying anything.',
      'You should contact Instagram support to process the tax transaction safely.'
    ],
    correctIndex: 1,
    explanation: 'This is a typical "Pig Butchering" or high-yield investment fraud. Scammers create simulated trading platforms to show artificial balances. Any requests to pay "taxes", "gas fees", or "validation deposits" to withdraw are follow-up scams. You will never get your money back.',
    points: 10
  },
  {
    id: 'q-4',
    scenario: 'You get a call from someone claiming to be from Customs or Federal Police. They state a courier sent in your name containing illegal materials (drugs, passport) was seized, and you face immediate arrest unless you join a Skype call to verify your assets. How do you respond?',
    options: [
      'Cooperatively join the Skype call, show your ID, and transfer funds to their "security escrow bank account".',
      'Hang up immediately. Law enforcement and official logistics departments never conduct investigations via Skype or ask for direct money transfers to clear cases.',
      'Call the number back and threaten them with a lawyer.',
      'Give them fake details to waste their time on Skype.'
    ],
    correctIndex: 1,
    explanation: 'This is a courier customs scam (often involving "FedEx/DHL/Skype police"). Government agencies and actual police officers never call to threaten immediate arrest, conduct interrogations on Skype, or demand wire transfers for clearances. Hang up immediately.',
    points: 15
  },
  {
    id: 'q-5',
    scenario: 'You receive an urgent security email from "Meta Security" with a link saying your Facebook Page is scheduled for permanent deletion due to copyright infringement. The sender email is "security-team@meta-support-alert.net". What is the giveaway that this is fake?',
    options: [
      'The subject line is written in red text.',
      'The sender domain "meta-support-alert.net" is not official (official Meta communications come from domains ending in @facebookmail.com, @meta.com or @support.facebook.com).',
      'Facebook never deletes pages.',
      'The email contains images of the Meta logo.'
    ],
    correctIndex: 1,
    explanation: 'Scammers buy domains that look similar to official brands (typosquatting or spoofing) to trick you. Always look at the sender email address domain closely. Official correspondence only originates from official branded domains, and never utilizes threat tactics to bypass standard security portals.',
    points: 10
  }
];

class Database {
  private data: DatabaseSchema;

  constructor() {
    this.data = {
      users: [],
      reports: [],
      analyses: [],
      linkAnalyses: [],
      articles: [],
      quizQuestions: [],
      newsletterEmails: []
    };
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const fileContent = fs.readFileSync(DB_FILE, 'utf8');
        this.data = JSON.parse(fileContent);
      } else {
        this.seed();
      }
    } catch (e) {
      console.error('Error loading database, seeding defaults:', e);
      this.seed();
    }
  }

  private save() {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (e) {
      console.error('Error saving database:', e);
    }
  }

  private seed() {
    this.data.articles = DEFAULT_ARTICLES;
    this.data.reports = DEFAULT_REPORTS;
    this.data.quizQuestions = DEFAULT_QUIZ;
    // Pre-create an admin user
    // Password hash for 'admin123'
    this.data.users = [
      {
        id: 'admin-user',
        username: 'admin',
        email: 'admin@scamshield.com',
        isAdmin: true,
        isVerified: true,
        createdAt: new Date().toISOString(),
        passwordHash: '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918', // SHA256 of 'admin123'
        savedAnalyses: [],
        bookmarks: []
      },
      {
        id: 'user-demo',
        username: 'yuvraj_singh',
        email: 'singhyuvraj6277@gmail.com',
        isAdmin: false,
        isVerified: true,
        createdAt: new Date().toISOString(),
        passwordHash: '8d969ee56701d2253bc3ba7a27b02f8d9753e196b7e126a8ea8d8fc06a14d59a', // SHA256 of 'secret123'
        savedAnalyses: [],
        bookmarks: []
      }
    ];
    this.save();
  }

  // Getters
  getUsers() { return this.data.users; }
  getReports() { return this.data.reports; }
  getAnalyses() { return this.data.analyses; }
  getLinkAnalyses() { return this.data.linkAnalyses; }
  getArticles() { return this.data.articles; }
  getQuizQuestions() { return this.data.quizQuestions; }
  getNewsletterEmails() { return this.data.newsletterEmails; }

  // Actions
  addUser(user: User & { passwordHash: string }) {
    this.data.users.push(user);
    this.save();
  }

  updateUser(id: string, updates: Partial<User>) {
    const idx = this.data.users.findIndex(u => u.id === id);
    if (idx !== -1) {
      this.data.users[idx] = { ...this.data.users[idx], ...updates };
      this.save();
      return this.data.users[idx];
    }
    return null;
  }

  addReport(report: CommunityReport) {
    this.data.reports.unshift(report);
    this.save();
    return report;
  }

  updateReport(id: string, updates: Partial<CommunityReport>) {
    const idx = this.data.reports.findIndex(r => r.id === id);
    if (idx !== -1) {
      this.data.reports[idx] = { ...this.data.reports[idx], ...updates };
      this.save();
      return this.data.reports[idx];
    }
    return null;
  }

  deleteReport(id: string) {
    this.data.reports = this.data.reports.filter(r => r.id !== id);
    this.save();
  }

  addAnalysis(analysis: ScamAnalysis) {
    this.data.analyses.unshift(analysis);
    this.save();
    return analysis;
  }

  addLinkAnalysis(linkAnalysis: LinkAnalysis) {
    this.data.linkAnalyses.unshift(linkAnalysis);
    this.save();
    return linkAnalysis;
  }

  addNewsletterEmail(email: string) {
    if (!this.data.newsletterEmails.includes(email)) {
      this.data.newsletterEmails.push(email);
      this.save();
    }
  }

  // Admin Actions to edit articles/database
  addArticle(article: ScamArticle) {
    this.data.articles.push(article);
    this.save();
    return article;
  }

  deleteArticle(id: string) {
    this.data.articles = this.data.articles.filter(a => a.id !== id);
    this.save();
  }
}

export const db = new Database();
