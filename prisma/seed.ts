import {
  PrismaClient,
  Role,
  JobType,
  ExperienceLevel,
  JobStatus,
} from "@prisma/client";
import { hashPassword } from "@/lib/password";

const prisma = new PrismaClient();

// Demo data templates
const candidateProfiles = [
  {
    email: "john.doe@example.com",
    password: "Password123!",
    fullName: "John Doe",
    title: "Senior Software Engineer",
    location: "San Francisco, CA",
    yearsOfExperience: 8,
    bio: "Passionate full-stack developer with 8 years of experience building scalable web applications. Specialized in React, Node.js, and cloud architecture. Strong problem-solving skills and a track record of delivering high-quality products.",
    linkedInUrl: "https://linkedin.com/in/johndoe",
    githubUrl: "https://github.com/johndoe",
    portfolioUrl: "https://johndoe.dev",
    skills: [
      { name: "React", level: "EXPERT" },
      { name: "TypeScript", level: "EXPERT" },
      { name: "Node.js", level: "ADVANCED" },
      { name: "Python", level: "INTERMEDIATE" },
      { name: "AWS", level: "ADVANCED" },
      { name: "Docker", level: "ADVANCED" },
      { name: "PostgreSQL", level: "ADVANCED" },
      { name: "GraphQL", level: "INTERMEDIATE" },
    ],
    experiences: [
      {
        title: "Senior Software Engineer",
        company: "Tech Corp",
        location: "San Francisco, CA",
        startDate: new Date("2021-01-01"),
        endDate: null,
        current: true,
        description:
          "Led development of microservices architecture serving 10M+ users. Mentored junior developers and improved code quality through rigorous reviews. Reduced API response times by 40%.",
      },
      {
        title: "Software Engineer",
        company: "StartupXYZ",
        location: "San Francisco, CA",
        startDate: new Date("2018-06-01"),
        endDate: new Date("2020-12-31"),
        current: false,
        description:
          "Developed customer-facing features using React and Node.js. Implemented CI/CD pipelines and automated testing. Collaborated with design team on UX improvements.",
      },
      {
        title: "Junior Developer",
        company: "WebDev Inc",
        location: "San Francisco, CA",
        startDate: new Date("2016-08-01"),
        endDate: new Date("2018-05-31"),
        current: false,
        description:
          "Built responsive web applications using HTML, CSS, JavaScript, and jQuery. Worked on API integrations and database optimization.",
      },
    ],
    educations: [
      {
        institution: "Stanford University",
        degree: "Bachelor of Science",
        fieldOfStudy: "Computer Science",
        startDate: new Date("2012-09-01"),
        endDate: new Date("2016-06-01"),
        current: false,
        grade: "3.8 GPA",
        description:
          "Focus on algorithms, data structures, and software engineering. Member of ACM chapter.",
      },
    ],
    cvText: `JOHN DOE
Senior Software Engineer
San Francisco, CA | john.doe@example.com | (555) 123-4567
LinkedIn: linkedin.com/in/johndoe | GitHub: github.com/johndoe

PROFESSIONAL SUMMARY
Passionate full-stack developer with 8 years of experience building scalable web applications. Specialized in React, Node.js, and cloud architecture. Strong problem-solving skills and a track record of delivering high-quality products.

TECHNICAL SKILLS
- Frontend: React, TypeScript, Next.js, Redux, HTML5, CSS3
- Backend: Node.js, Python, Express, GraphQL, REST APIs
- Databases: PostgreSQL, MongoDB, Redis
- Cloud & DevOps: AWS (EC2, S3, Lambda), Docker, Kubernetes, CI/CD
- Tools: Git, Jest, Webpack, Linux

PROFESSIONAL EXPERIENCE

Senior Software Engineer | Tech Corp | San Francisco, CA | Jan 2021 - Present
- Led development of microservices architecture serving 10M+ users
- Mentored 5 junior developers and improved code quality through rigorous reviews
- Reduced API response times by 40% through optimization and caching strategies
- Implemented comprehensive testing suite increasing code coverage to 85%
- Collaborated with product team to deliver features ahead of schedule

Software Engineer | StartupXYZ | San Francisco, CA | Jun 2018 - Dec 2020
- Developed customer-facing features using React and Node.js
- Implemented CI/CD pipelines reducing deployment time by 60%
- Automated testing workflows saving 10 hours per week
- Collaborated with design team on UX improvements increasing user satisfaction by 25%
- Built real-time notification system using WebSockets

Junior Developer | WebDev Inc | San Francisco, CA | Aug 2016 - May 2018
- Built responsive web applications using HTML, CSS, JavaScript, and jQuery
- Worked on API integrations and database optimization
- Participated in agile development and sprint planning

EDUCATION
Bachelor of Science in Computer Science | Stanford University | 2012 - 2016
GPA: 3.8/4.0 | Focus on algorithms, data structures, and software engineering`,
  },
  {
    email: "sarah.johnson@example.com",
    password: "Password123!",
    fullName: "Sarah Johnson",
    title: "Product Designer",
    location: "New York, NY",
    yearsOfExperience: 5,
    bio: "Creative product designer with a passion for user-centered design. Experienced in leading design projects from concept to launch. Skilled in user research, prototyping, and design systems.",
    linkedInUrl: "https://linkedin.com/in/sarahjohnson",
    portfolioUrl: "https://sarahjohnson.design",
    skills: [
      { name: "Figma", level: "EXPERT" },
      { name: "User Research", level: "ADVANCED" },
      { name: "Prototyping", level: "ADVANCED" },
      { name: "UI Design", level: "EXPERT" },
      { name: "UX Design", level: "EXPERT" },
      { name: "Design Systems", level: "ADVANCED" },
      { name: "Adobe Creative Suite", level: "ADVANCED" },
    ],
    experiences: [
      {
        title: "Senior Product Designer",
        company: "DesignHub",
        location: "New York, NY",
        startDate: new Date("2020-03-01"),
        endDate: null,
        current: true,
        description:
          "Leading design for B2B SaaS platform. Conducting user research and creating design systems. Mentoring junior designers.",
      },
      {
        title: "Product Designer",
        company: "Creative Agency",
        location: "New York, NY",
        startDate: new Date("2018-01-01"),
        endDate: new Date("2020-02-28"),
        current: false,
        description:
          "Designed mobile and web applications for various clients. Created prototypes and conducted usability testing.",
      },
    ],
    educations: [
      {
        institution: "Parsons School of Design",
        degree: "Bachelor of Fine Arts",
        fieldOfStudy: "Communication Design",
        startDate: new Date("2014-09-01"),
        endDate: new Date("2018-06-01"),
        current: false,
        grade: "3.9 GPA",
      },
    ],
    cvText: `SARAH JOHNSON
Product Designer
New York, NY | sarah.johnson@example.com | (555) 234-5678
Portfolio: sarahjohnson.design | LinkedIn: linkedin.com/in/sarahjohnson

PROFESSIONAL SUMMARY
Creative product designer with 5 years of experience in user-centered design. Passionate about creating intuitive and beautiful digital experiences. Skilled in user research, prototyping, and design systems.

CORE COMPETENCIES
- Design Tools: Figma, Sketch, Adobe XD, Photoshop, Illustrator
- Skills: User Research, Wireframing, Prototyping, Usability Testing
- Methodologies: Design Thinking, Agile, User-Centered Design
- Technical: HTML/CSS basics, Design Systems, Accessibility (WCAG)

PROFESSIONAL EXPERIENCE

Senior Product Designer | DesignHub | New York, NY | Mar 2020 - Present
- Leading design for B2B SaaS platform serving 50K+ users
- Established comprehensive design system reducing design time by 30%
- Conducted user research sessions informing product roadmap
- Mentored 3 junior designers on best practices and workflows
- Collaborated with engineering team on design implementation

Product Designer | Creative Agency | New York, NY | Jan 2018 - Feb 2020
- Designed mobile and web applications for diverse clients
- Created high-fidelity prototypes and conducted usability testing
- Increased client satisfaction scores by 40% through iterative design
- Presented design concepts to stakeholders and incorporated feedback
- Worked in agile environment with 2-week sprint cycles

EDUCATION
Bachelor of Fine Arts in Communication Design | Parsons School of Design | 2014 - 2018
GPA: 3.9/4.0 | Dean's List all semesters`,
  },
  {
    email: "mike.chen@example.com",
    password: "Password123!",
    fullName: "Mike Chen",
    title: "Data Scientist",
    location: "Seattle, WA",
    yearsOfExperience: 6,
    bio: "Data scientist specializing in machine learning and predictive analytics. Experienced in building end-to-end ML pipelines and deploying models to production. Strong background in statistics and programming.",
    linkedInUrl: "https://linkedin.com/in/mikechen",
    githubUrl: "https://github.com/mikechen",
    skills: [
      { name: "Python", level: "EXPERT" },
      { name: "Machine Learning", level: "EXPERT" },
      { name: "TensorFlow", level: "ADVANCED" },
      { name: "PyTorch", level: "ADVANCED" },
      { name: "SQL", level: "EXPERT" },
      { name: "Data Visualization", level: "ADVANCED" },
      { name: "Statistics", level: "EXPERT" },
      { name: "AWS", level: "INTERMEDIATE" },
    ],
    experiences: [
      {
        title: "Senior Data Scientist",
        company: "DataTech Solutions",
        location: "Seattle, WA",
        startDate: new Date("2019-07-01"),
        endDate: null,
        current: true,
        description:
          "Building ML models for customer churn prediction. Deployed models serving 1M+ predictions daily. Leading data science team of 4.",
      },
      {
        title: "Data Scientist",
        company: "Analytics Corp",
        location: "Seattle, WA",
        startDate: new Date("2017-06-01"),
        endDate: new Date("2019-06-30"),
        current: false,
        description:
          "Developed predictive models and data pipelines. Created dashboards for business insights.",
      },
    ],
    educations: [
      {
        institution: "University of Washington",
        degree: "Master of Science",
        fieldOfStudy: "Data Science",
        startDate: new Date("2015-09-01"),
        endDate: new Date("2017-06-01"),
        current: false,
        grade: "3.9 GPA",
      },
      {
        institution: "UC Berkeley",
        degree: "Bachelor of Science",
        fieldOfStudy: "Statistics",
        startDate: new Date("2011-09-01"),
        endDate: new Date("2015-06-01"),
        current: false,
        grade: "3.7 GPA",
      },
    ],
    cvText: `MIKE CHEN
Data Scientist
Seattle, WA | mike.chen@example.com | (555) 345-6789
LinkedIn: linkedin.com/in/mikechen | GitHub: github.com/mikechen

PROFESSIONAL SUMMARY
Data scientist with 6 years of experience in machine learning and predictive analytics. Specialized in building end-to-end ML pipelines and deploying models to production. Strong foundation in statistics, programming, and business intelligence.

TECHNICAL SKILLS
- Programming: Python (NumPy, Pandas, Scikit-learn), R, SQL
- Machine Learning: TensorFlow, PyTorch, Keras, XGBoost
- Big Data: Spark, Hadoop, Hive
- Databases: PostgreSQL, MySQL, MongoDB
- Cloud: AWS (SageMaker, EC2, S3), Azure ML
- Visualization: Tableau, Power BI, Matplotlib, Seaborn

PROFESSIONAL EXPERIENCE

Senior Data Scientist | DataTech Solutions | Seattle, WA | Jul 2019 - Present
- Built ML models for customer churn prediction with 92% accuracy
- Deployed models serving 1M+ predictions daily with 99.9% uptime
- Led data science team of 4 members on multiple projects
- Reduced customer churn by 15% through targeted interventions
- Established MLOps practices for model monitoring and retraining

Data Scientist | Analytics Corp | Seattle, WA | Jun 2017 - Jun 2019
- Developed predictive models for sales forecasting and demand planning
- Created automated data pipelines processing 100GB+ data daily
- Built interactive dashboards providing real-time business insights
- Collaborated with product teams to integrate ML features
- Presented findings to C-level executives monthly

EDUCATION
Master of Science in Data Science | University of Washington | 2015 - 2017
GPA: 3.9/4.0 | Thesis on Deep Learning for NLP

Bachelor of Science in Statistics | UC Berkeley | 2011 - 2015
GPA: 3.7/4.0 | Minor in Computer Science`,
  },
  {
    email: "emily.rodriguez@example.com",
    password: "Password123!",
    fullName: "Emily Rodriguez",
    title: "Marketing Manager",
    location: "Austin, TX",
    yearsOfExperience: 7,
    bio: "Results-driven marketing manager with expertise in digital marketing, content strategy, and brand development. Proven track record of increasing engagement and driving growth.",
    linkedInUrl: "https://linkedin.com/in/emilyrodriguez",
    skills: [
      { name: "Digital Marketing", level: "EXPERT" },
      { name: "Content Strategy", level: "EXPERT" },
      { name: "SEO", level: "ADVANCED" },
      { name: "Social Media Marketing", level: "EXPERT" },
      { name: "Google Analytics", level: "ADVANCED" },
      { name: "Email Marketing", level: "ADVANCED" },
      { name: "Marketing Automation", level: "INTERMEDIATE" },
    ],
    experiences: [
      {
        title: "Marketing Manager",
        company: "Growth Marketing Inc",
        location: "Austin, TX",
        startDate: new Date("2020-01-01"),
        endDate: null,
        current: true,
        description:
          "Leading digital marketing strategy. Managed $500K annual budget. Increased organic traffic by 150%.",
      },
      {
        title: "Senior Marketing Specialist",
        company: "Brand Solutions",
        location: "Austin, TX",
        startDate: new Date("2017-05-01"),
        endDate: new Date("2019-12-31"),
        current: false,
        description:
          "Developed content strategy and managed social media channels. Grew follower base by 200%.",
      },
    ],
    educations: [
      {
        institution: "University of Texas at Austin",
        degree: "Bachelor of Business Administration",
        fieldOfStudy: "Marketing",
        startDate: new Date("2013-09-01"),
        endDate: new Date("2017-05-01"),
        current: false,
        grade: "3.8 GPA",
      },
    ],
    cvText: `EMILY RODRIGUEZ
Marketing Manager
Austin, TX | emily.rodriguez@example.com | (555) 456-7890
LinkedIn: linkedin.com/in/emilyrodriguez

PROFESSIONAL SUMMARY
Results-driven marketing manager with 7 years of experience in digital marketing and brand development. Expert in creating data-driven marketing strategies that drive growth and engagement. Proven track record of managing successful campaigns and teams.

CORE COMPETENCIES
- Digital Marketing: SEO, SEM, Content Marketing, Email Marketing
- Analytics: Google Analytics, HubSpot, Salesforce, Data Analysis
- Creative: Copywriting, Brand Development, Campaign Strategy
- Technical: Marketing Automation, CMS, CRM Systems
- Leadership: Team Management, Budget Management, Stakeholder Relations

PROFESSIONAL EXPERIENCE

Marketing Manager | Growth Marketing Inc | Austin, TX | Jan 2020 - Present
- Leading digital marketing strategy for B2B SaaS company
- Managed $500K annual marketing budget with 200% ROI
- Increased organic traffic by 150% through SEO optimization
- Grew MQL pipeline by 180% year-over-year
- Led team of 5 marketing specialists
- Implemented marketing automation reducing lead response time by 75%

Senior Marketing Specialist | Brand Solutions | Austin, TX | May 2017 - Dec 2019
- Developed comprehensive content strategy across all channels
- Managed social media presence growing followers by 200%
- Created email marketing campaigns with 35% open rate
- Coordinated with design team on brand materials
- Analyzed campaign performance and optimized for conversions

EDUCATION
Bachelor of Business Administration in Marketing | UT Austin | 2013 - 2017
GPA: 3.8/4.0 | President of Marketing Club`,
  },
  {
    email: "david.kim@example.com",
    password: "Password123!",
    fullName: "David Kim",
    title: "DevOps Engineer",
    location: "Remote",
    yearsOfExperience: 4,
    bio: "DevOps engineer passionate about automation and infrastructure as code. Experienced in cloud platforms, CI/CD, and container orchestration.",
    linkedInUrl: "https://linkedin.com/in/davidkim",
    githubUrl: "https://github.com/davidkim",
    skills: [
      { name: "Kubernetes", level: "ADVANCED" },
      { name: "Docker", level: "EXPERT" },
      { name: "AWS", level: "ADVANCED" },
      { name: "Terraform", level: "ADVANCED" },
      { name: "CI/CD", level: "EXPERT" },
      { name: "Linux", level: "EXPERT" },
      { name: "Python", level: "INTERMEDIATE" },
      { name: "Bash", level: "ADVANCED" },
    ],
    experiences: [
      {
        title: "DevOps Engineer",
        company: "CloudNative Co",
        location: "Remote",
        startDate: new Date("2020-08-01"),
        endDate: null,
        current: true,
        description:
          "Building and maintaining cloud infrastructure. Automated deployment processes reducing release time by 70%.",
      },
    ],
    educations: [
      {
        institution: "Georgia Tech",
        degree: "Bachelor of Science",
        fieldOfStudy: "Computer Science",
        startDate: new Date("2016-09-01"),
        endDate: new Date("2020-05-01"),
        current: false,
        grade: "3.6 GPA",
      },
    ],
    cvText: `DAVID KIM
DevOps Engineer
Remote | david.kim@example.com | (555) 567-8901
LinkedIn: linkedin.com/in/davidkim | GitHub: github.com/davidkim

PROFESSIONAL SUMMARY
DevOps engineer with 4 years of experience in cloud infrastructure and automation. Passionate about building reliable, scalable systems using modern DevOps practices. Expert in containerization and infrastructure as code.

TECHNICAL SKILLS
- Cloud Platforms: AWS (EC2, ECS, Lambda, RDS, S3), GCP, Azure
- Containers & Orchestration: Docker, Kubernetes, ECS, Helm
- Infrastructure as Code: Terraform, CloudFormation, Ansible
- CI/CD: Jenkins, GitLab CI, GitHub Actions, ArgoCD
- Monitoring: Prometheus, Grafana, ELK Stack, DataDog
- Scripting: Python, Bash, PowerShell
- Version Control: Git, GitOps

PROFESSIONAL EXPERIENCE

DevOps Engineer | CloudNative Co | Remote | Aug 2020 - Present
- Built and maintained cloud infrastructure serving 5M+ users
- Automated deployment processes reducing release time by 70%
- Implemented GitOps workflows using ArgoCD and Kubernetes
- Managed Kubernetes clusters across multiple environments
- Reduced infrastructure costs by 40% through optimization
- Established monitoring and alerting reducing MTTR by 60%
- Created comprehensive documentation and runbooks

EDUCATION
Bachelor of Science in Computer Science | Georgia Tech | 2016 - 2020
GPA: 3.6/4.0

CERTIFICATIONS
- AWS Certified Solutions Architect - Associate
- Certified Kubernetes Administrator (CKA)`,
  },
];

const companies = [
  {
    email: "hr@techcorp.com",
    password: "Password123!",
    fullName: "Jane Smith",
    companyName: "TechCorp",
    companyWebsite: "https://techcorp.example.com",
    companySize: "1000-5000",
    industry: "Technology",
    companyDescription:
      "TechCorp is a leading technology company specializing in enterprise software solutions. We help businesses transform digitally through innovative cloud-based platforms. Our mission is to empower organizations with cutting-edge technology.",
    foundedYear: 2010,
    headquarters: "San Francisco, CA",
    jobs: [
      {
        title: "Senior Full Stack Developer",
        description:
          "We are seeking an experienced Full Stack Developer to join our engineering team. You will be responsible for building scalable web applications using modern technologies. This is a great opportunity to work on challenging problems and make a significant impact.",
        requirements:
          "Must have: 5+ years of experience with React and Node.js, strong understanding of system design, experience with AWS. Nice to have: TypeScript, GraphQL, Docker experience.",
        responsibilities:
          "Design and implement new features, collaborate with product and design teams, mentor junior developers, participate in code reviews, contribute to technical documentation.",
        benefits:
          "Competitive salary, equity, health insurance, 401k matching, unlimited PTO, remote work options, professional development budget.",
        jobType: "FULL_TIME" as JobType,
        experienceLevel: "SENIOR_LEVEL" as ExperienceLevel,
        location: "San Francisco, CA",
        remote: true,
        salaryMin: 150000,
        salaryMax: 200000,
        salaryCurrency: "USD",
        skills: [
          "React",
          "Node.js",
          "TypeScript",
          "AWS",
          "PostgreSQL",
          "Docker",
          "GraphQL",
        ],
        status: "ACTIVE" as JobStatus,
      },
      {
        title: "Product Designer",
        description:
          "Join our design team to create beautiful, intuitive user experiences. We are looking for a talented designer who can work across the entire product lifecycle from research to implementation.",
        requirements:
          "3+ years of product design experience, strong portfolio demonstrating UX/UI skills, proficiency in Figma, experience with design systems.",
        responsibilities:
          "Conduct user research, create wireframes and prototypes, design user interfaces, collaborate with engineering team, maintain design system.",
        benefits:
          "Competitive salary, equity, health insurance, 401k matching, unlimited PTO, remote work options.",
        jobType: "FULL_TIME" as JobType,
        experienceLevel: "MID_LEVEL" as ExperienceLevel,
        location: "San Francisco, CA",
        remote: true,
        salaryMin: 120000,
        salaryMax: 160000,
        salaryCurrency: "USD",
        skills: [
          "Figma",
          "UI Design",
          "UX Design",
          "User Research",
          "Prototyping",
          "Design Systems",
        ],
        status: "ACTIVE" as JobStatus,
      },
    ],
  },
  {
    email: "careers@dataanalytics.com",
    password: "Password123!",
    fullName: "Robert Johnson",
    companyName: "DataAnalytics Pro",
    companyWebsite: "https://dataanalytics.example.com",
    companySize: "200-500",
    industry: "Data Analytics",
    companyDescription:
      "DataAnalytics Pro provides advanced analytics solutions for enterprises. We leverage machine learning and AI to help businesses make data-driven decisions. Our platform processes billions of data points daily.",
    foundedYear: 2015,
    headquarters: "Seattle, WA",
    jobs: [
      {
        title: "Senior Data Scientist",
        description:
          "We are looking for a Senior Data Scientist to lead ML initiatives. You will work on cutting-edge projects involving deep learning, NLP, and predictive analytics.",
        requirements:
          "PhD or Masters in Computer Science, Statistics, or related field. 5+ years of experience in machine learning. Strong Python skills. Experience with TensorFlow or PyTorch.",
        responsibilities:
          "Develop ML models, deploy models to production, mentor junior data scientists, collaborate with engineering team, present findings to stakeholders.",
        benefits:
          "Competitive salary, equity, comprehensive health benefits, flexible work arrangements, conference attendance, research time.",
        jobType: "FULL_TIME" as JobType,
        experienceLevel: "SENIOR_LEVEL" as ExperienceLevel,
        location: "Seattle, WA",
        remote: true,
        salaryMin: 160000,
        salaryMax: 220000,
        salaryCurrency: "USD",
        skills: [
          "Python",
          "Machine Learning",
          "TensorFlow",
          "PyTorch",
          "SQL",
          "Statistics",
          "AWS",
        ],
        status: "ACTIVE" as JobStatus,
      },
      {
        title: "DevOps Engineer",
        description:
          "Join our infrastructure team to build and maintain scalable cloud systems. You will work with Kubernetes, AWS, and modern DevOps tools.",
        requirements:
          "3+ years of DevOps experience, strong knowledge of AWS, experience with Kubernetes and Docker, proficiency in Infrastructure as Code.",
        responsibilities:
          "Manage cloud infrastructure, implement CI/CD pipelines, ensure system reliability, automate processes, monitor system performance.",
        benefits:
          "Competitive salary, equity, health insurance, remote work, professional development.",
        jobType: "FULL_TIME" as JobType,
        experienceLevel: "MID_LEVEL" as ExperienceLevel,
        location: "Seattle, WA",
        remote: true,
        salaryMin: 130000,
        salaryMax: 170000,
        salaryCurrency: "USD",
        skills: [
          "AWS",
          "Kubernetes",
          "Docker",
          "Terraform",
          "CI/CD",
          "Linux",
          "Python",
        ],
        status: "ACTIVE" as JobStatus,
      },
    ],
  },
  {
    email: "jobs@marketingpro.com",
    password: "Password123!",
    fullName: "Lisa Anderson",
    companyName: "Marketing Pro Agency",
    companyWebsite: "https://marketingpro.example.com",
    companySize: "50-200",
    industry: "Marketing",
    companyDescription:
      "Marketing Pro Agency is a full-service digital marketing agency helping brands grow online. We specialize in content marketing, SEO, and social media strategy.",
    foundedYear: 2018,
    headquarters: "Austin, TX",
    jobs: [
      {
        title: "Digital Marketing Manager",
        description:
          "Lead digital marketing initiatives for our clients. You will be responsible for strategy development, campaign execution, and team management.",
        requirements:
          "5+ years of digital marketing experience, proven track record of successful campaigns, expertise in SEO and content marketing, experience managing teams.",
        responsibilities:
          "Develop marketing strategies, manage campaigns, analyze performance metrics, lead team of specialists, communicate with clients.",
        benefits:
          "Competitive salary, health insurance, 401k, flexible schedule, remote work options, career growth opportunities.",
        jobType: "FULL_TIME" as JobType,
        experienceLevel: "SENIOR_LEVEL" as ExperienceLevel,
        location: "Austin, TX",
        remote: true,
        salaryMin: 90000,
        salaryMax: 130000,
        salaryCurrency: "USD",
        skills: [
          "Digital Marketing",
          "SEO",
          "Content Strategy",
          "Social Media Marketing",
          "Google Analytics",
          "Team Management",
        ],
        status: "ACTIVE" as JobStatus,
      },
    ],
  },
  {
    email: "hr@startupventures.com",
    password: "Password123!",
    fullName: "Michael Brown",
    companyName: "Startup Ventures",
    companyWebsite: "https://startupventures.example.com",
    companySize: "10-50",
    industry: "Technology",
    companyDescription:
      "Startup Ventures is an early-stage startup building the next generation of productivity tools. We are well-funded and growing rapidly. Join us to make an impact!",
    foundedYear: 2022,
    headquarters: "San Francisco, CA",
    jobs: [
      {
        title: "Full Stack Engineer",
        description:
          "Join our small but mighty engineering team. You will have the opportunity to work on all aspects of our product and make key technical decisions.",
        requirements:
          "2+ years of full stack development experience, proficiency in React and Node.js, startup experience preferred, self-motivated and able to work independently.",
        responsibilities:
          "Build new features end-to-end, make architectural decisions, collaborate with founders, participate in product discussions.",
        benefits:
          "Competitive salary, significant equity, health insurance, flexible hours, remote friendly.",
        jobType: "FULL_TIME" as JobType,
        experienceLevel: "MID_LEVEL" as ExperienceLevel,
        location: "San Francisco, CA",
        remote: true,
        salaryMin: 120000,
        salaryMax: 160000,
        salaryCurrency: "USD",
        skills: ["React", "Node.js", "TypeScript", "PostgreSQL", "AWS"],
        status: "ACTIVE" as JobStatus,
      },
      {
        title: "Junior Software Engineer",
        description:
          "Great opportunity for recent graduates or those early in their career. You will learn from experienced engineers and work on real-world projects.",
        requirements:
          "Bachelor degree in Computer Science or related field, knowledge of JavaScript and web technologies, passion for learning, strong problem-solving skills.",
        responsibilities:
          "Implement features under guidance, write tests, participate in code reviews, learn best practices.",
        benefits:
          "Competitive salary for junior level, equity, health insurance, mentorship, learning opportunities.",
        jobType: "FULL_TIME" as JobType,
        experienceLevel: "ENTRY_LEVEL" as ExperienceLevel,
        location: "San Francisco, CA",
        remote: false,
        salaryMin: 80000,
        salaryMax: 100000,
        salaryCurrency: "USD",
        skills: ["JavaScript", "React", "Node.js", "Git"],
        status: "ACTIVE" as JobStatus,
      },
    ],
  },
];

async function createCandidates() {
  console.log("Creating candidate users...");

  for (const candidate of candidateProfiles) {
    const hashedPassword = await hashPassword(candidate.password);

    const user = await prisma.user.create({
      data: {
        email: candidate.email,
        password: hashedPassword,
        role: "CANDIDATE" as Role,
        emailVerified: new Date(),
        termsAccepted: true,
        termsAcceptedAt: new Date(),
      },
    });

    const profile = await prisma.profile.create({
      data: {
        userId: user.id,
        fullName: candidate.fullName,
        title: candidate.title,
        location: candidate.location,
        yearsOfExperience: candidate.yearsOfExperience,
        bio: candidate.bio,
        linkedInUrl: candidate.linkedInUrl,
        githubUrl: candidate.githubUrl,
        portfolioUrl: candidate.portfolioUrl,
      },
    });

    // Create skills
    for (const skill of candidate.skills) {
      await prisma.skill.create({
        data: {
          profileId: profile.id,
          name: skill.name,
          level: skill.level,
        },
      });
    }

    // Create experiences
    for (const experience of candidate.experiences) {
      await prisma.experience.create({
        data: {
          profileId: profile.id,
          ...experience,
        },
      });
    }

    // Create educations
    for (const education of candidate.educations) {
      await prisma.education.create({
        data: {
          profileId: profile.id,
          ...education,
        },
      });
    }

    // Create CV with extracted text
    await prisma.cV.create({
      data: {
        profileId: profile.id,
        fileName: `${candidate.fullName.replace(" ", "_")}_CV.pdf`,
        fileUrl: `https://example.com/cvs/${user.id}.pdf`,
        fileSize: 1024 * 150, // 150KB
        mimeType: "application/pdf",
        isPrimary: true,
        extractedText: candidate.cvText,
      },
    });

    console.log(`✓ Created candidate: ${candidate.email}`);
  }
}

async function createCompanies() {
  console.log("\nCreating company users...");

  for (const company of companies) {
    const hashedPassword = await hashPassword(company.password);

    const user = await prisma.user.create({
      data: {
        email: company.email,
        password: hashedPassword,
        role: "COMPANY" as Role,
        emailVerified: new Date(),
        termsAccepted: true,
        termsAcceptedAt: new Date(),
      },
    });

    const profile = await prisma.profile.create({
      data: {
        userId: user.id,
        fullName: company.fullName,
        companyName: company.companyName,
        companyWebsite: company.companyWebsite,
        companySize: company.companySize,
        industry: company.industry,
        companyDescription: company.companyDescription,
        foundedYear: company.foundedYear,
        headquarters: company.headquarters,
      },
    });

    // Create jobs
    for (const job of company.jobs) {
      await prisma.job.create({
        data: {
          companyProfileId: profile.id,
          ...job,
          postedAt: new Date(),
        },
      });
    }

    console.log(`✓ Created company: ${company.email}`);
  }
}

async function createAdminUser() {
  console.log("\nCreating admin user...");

  const hashedPassword = await hashPassword("Admin123!");

  await prisma.user.create({
    data: {
      email: "admin@aijobportal.com",
      password: hashedPassword,
      role: "ADMIN" as Role,
      emailVerified: new Date(),
      termsAccepted: true,
      termsAcceptedAt: new Date(),
      profile: {
        create: {
          fullName: "Admin User",
        },
      },
    },
  });

  console.log("✓ Created admin: admin@aijobportal.com");
}

async function main() {
  console.log("🌱 Starting seed...\n");

  try {
    // Clear existing data (optional - comment out if you want to keep existing data)
    console.log("Cleaning database...");
    await prisma.match.deleteMany();
    await prisma.cVEmbedding.deleteMany();
    await prisma.profileEmbedding.deleteMany();
    await prisma.jobEmbedding.deleteMany();
    await prisma.cV.deleteMany();
    await prisma.skill.deleteMany();
    await prisma.experience.deleteMany();
    await prisma.education.deleteMany();
    await prisma.job.deleteMany();
    await prisma.profile.deleteMany();
    await prisma.auditLog.deleteMany();
    await prisma.verificationToken.deleteMany();
    await prisma.passwordResetToken.deleteMany();
    await prisma.session.deleteMany();
    await prisma.user.deleteMany();
    console.log("✓ Database cleaned\n");

    await createCandidates();
    await createCompanies();
    await createAdminUser();

    console.log("\n✅ Seed completed successfully!");
    console.log("\n📝 Demo Accounts:");
    console.log("\nCandidates:");
    candidateProfiles.forEach((c) => {
      console.log(`  - ${c.email} / Password123!`);
    });
    console.log("\nCompanies:");
    companies.forEach((c) => {
      console.log(`  - ${c.email} / Password123!`);
    });
    console.log("\nAdmin:");
    console.log("  - admin@aijobportal.com / Admin123!");
    console.log("\n⚠️  Next steps:");
    console.log("  1. Start the workers: npm run workers");
    console.log("  2. Run: npm run trigger-embeddings");
    console.log("  3. Wait for embeddings and matches to generate");
    console.log("  4. Sign in and view matches!");
  } catch (error) {
    console.error("Error during seed:", error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
