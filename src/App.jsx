import { getStudyMaterials } from "./studyMaterials";

import React, { useEffect, useMemo, useState } from "react";
import "./App.css";

import Auth from "./Auth";
import AdminPortal from "./AdminPortal";
import { getProfile, requireSupabase, supabase } from "./lib/supabase";

/* =========================================================
   HACKATHONS
========================================================= */

const defaultHackathons = [
  {
    id: 1,
    name: "Smart India Hackathon",
    organizer: "Government of India",
    date: "15 Sep 2026",
    deadline: "05 Sep 2026",
    mode: "Online",
    prize: "₹1,00,000",
    tags: ["AI", "Web", "Innovation"],
  },
  {
    id: 2,
    name: "Google Solution Challenge",
    organizer: "Google",
    date: "22 Sep 2026",
    deadline: "12 Sep 2026",
    mode: "Online",
    prize: "₹75,000",
    tags: ["AI", "Cloud", "Android"],
  },
  {
    id: 3,
    name: "Microsoft Imagine Cup",
    organizer: "Microsoft",
    date: "01 Oct 2026",
    deadline: "20 Sep 2026",
    mode: "Online",
    prize: "₹2,00,000",
    tags: ["Azure", "AI", "Startup"],
  },
  {
    id: 4,
    name: "TechFest Hackathon",
    organizer: "IIT Bombay",
    date: "10 Oct 2026",
    deadline: "30 Sep 2026",
    mode: "Offline",
    prize: "₹1,50,000",
    tags: ["Coding", "Robotics", "Web"],
  },
];

/* =========================================================
   HACKATHON - PAST WINNERS DATA
========================================================= */

const hackathonWinners = {
  1: [
    {
      year: "2017",
      teamName: "NAVPRAVARTAK",
      organization:
        "Airport Authority of India, Ministry of Civil Aviation",
      problemStatementId: "CA40",
      title:
        "Providing Geo-Fencing Box (GFB) for Regulation of Geo-Fencing in drones",
      problemStatement:
        "Geo-fencing of airport boundary map covering prohibited and restricted areas for preventing drone operations close to airport.",
      solutionSummary:
        "The team proposed a Geo-Fencing Box (GFB) to prevent drones from entering restricted airport areas. The system uses GPS and RF-based detection to identify the drone position and restricted zones. If a drone approaches or enters a prohibited zone, the system can trigger an override and precautionary mechanism.",
      github: "",
      linkedin: "",
    },
    {
      year: "2018",
      teamName: "Cyber_Cena",
      college: "AMRITA VISWA VIDYAPEETHAM #7109",
      city: "Coimbatore",
      state: "Tamil Nadu",
      title: "Secure USB File Transaction System",
      problemStatement:
        "Develop a software solution for secure USB file transactions in and around intranet or internet environments.",
      solutionSummary:
        "The solution focuses on secure USB transactions using USB whitelisting, cryptographic primitives and access-control policies. It also includes recovery mechanisms for faulty or interrupted situations, helping organizations reduce the risk of unauthorized USB-based data transfer.",
      github: "",
      linkedin: "",
    },
    {
      year: "2020",
      teamName: "AwesomeCase",
      leaderName: "Pranav Kushwaha",
      organization: "Airports Authority of India",
      problemStatementId: "AK10",
      title: "Rating an Airport Mapping Database",
      problemStatement:
        "Build a solution around rating and improving the quality of an airport mapping database.",
      solutionSummary:
        "The winning solution focused on evaluating airport mapping information in a structured way so that mapping data can be assessed for accuracy, usefulness and consistency. More detailed public solution information can be added here when available.",
      github: "",
      linkedin: "",
    },
  ],

  2: [
    {
      year: "2024",
      teamName: "Quadruple",
      title:
        "Accelerated Emergency Response and Crisis Coordination in Hospitality",
      problemStatement:
        "Accelerated Emergency Response and Crisis Coordination in Hospitality.",
      solutionSummary:
        "Developed a Rapid Crisis Response system utilizing Google's technologies to streamline emergency coordination and response times.",
      github: "https://github.com/Neel7780/Solution-Challenge",
      linkedin: "",
    },
    {
      year: "2023",
      teamName:
        "Wonder Reader (South Korea) / Buzzline (India/Nigeria)",
      title:
        "Sustainability, Dementia Support, Food Waste Reduction and Vision Accessibility",
      problemStatement:
        "Addressing UN Sustainable Development Goals such as dementia support, food waste reduction, and vision accessibility.",
      solutionSummary:
        "Created innovative applications utilizing Google tech stack such as Flutter, Firebase and Google Cloud Platform to solve global sustainability and health-related challenges.",
      github: "",
      linkedin: "",
    },
  ],

  3: [
    {
      year: "2025",
      teamName: "Team Argus",
      title: "Enterprise AI Integration & Accessibility",
      problemStatement:
        "Enterprise-scale AI integration and accessibility challenges.",
      solutionSummary:
        "Developed an AI-driven solution recognized as the World Champion at the 2025 Microsoft Imagine Cup.",
      github: "",
      linkedin: "",
    },
    {
      year: "2024",
      teamName: "FROM YOUR EYES",
      title: "AI-Powered Visual Assistant",
      problemStatement:
        "Visual accessibility challenges for visually impaired individuals navigating daily environments.",
      solutionSummary:
        "Built an AI-powered visual assistant technology to help visually impaired individuals better understand their physical surroundings.",
      github: "",
      linkedin: "",
    },
    {
      year: "2023",
      teamName: "TAWI",
      title: "Auditory Processing Learning Support",
      problemStatement:
        "Auditory processing challenges in children affecting early childhood education.",
      solutionSummary:
        "Created an application designed to help children with Auditory Processing Disorder (APD) improve their speech recognition and listening skills.",
      github: "",
      linkedin: "",
    },
  ],

  4: [
    {
      year: "2024-2025",
      teamName: "Team SIMON",
      title: "Automated Email Intelligence",
      problemStatement:
        "High volume of unstructured email data requiring manual analysis and sorting.",
      solutionSummary:
        "Utilized Datamatics' advanced automation tools TruBot and TruCap+ to intelligently summarize large volumes of email content and extract key details.",
      github: "",
      linkedin: "",
    },
    {
      year: "2024-2025",
      teamName: "Team SOPPY MAIL",
      title: "Automated Customer Email Feedback Analysis",
      problemStatement:
        "Inefficient processing of customer email feedback.",
      solutionSummary:
        "Developed a cutting-edge solution for automating customer email feedback analysis by leveraging TruBot Designer for faster and smarter customer insights.",
      github: "",
      linkedin: "",
    },
    {
      year: "2022-2023",
      teamName: "techfeast-fleet-risk-ml",
      title: "Privacy-Preserving Fleet Risk Scoring",
      problemStatement:
        "Lack of privacy-preserving fleet risk scoring in the telematics and logistics space.",
      solutionSummary:
        "Created a privacy-preserving fleet risk scoring model using TensorFlow Federated across driver, route, and vehicle dimensions with a Tableau analytics dashboard.",
      github: "https://github.com/vrajdesai17/techfeast-fleet-risk-ml",
      linkedin: "",
    },
  ],
};

/* =========================================================
   JOBS
========================================================= */

const jobs = [
  {
    title: "Frontend Developer Intern",
    company: "Google",
    location: "Bangalore",
    type: "Internship",
    skills: ["React", "JavaScript", "CSS"],
  },
  {
    title: "Software Engineer",
    company: "Microsoft",
    location: "Hyderabad",
    type: "Full Time",
    skills: ["DSA", "C++", "Azure"],
  },
  {
    title: "Data Analyst Intern",
    company: "Amazon",
    location: "Bangalore",
    type: "Internship",
    skills: ["Python", "SQL", "Excel"],
  },
  {
    title: "AI Engineer",
    company: "Infosys",
    location: "Pune",
    type: "Full Time",
    skills: ["Python", "ML", "TensorFlow"],
  },
];

/* =========================================================
   FREELANCING
========================================================= */

const freelancing = [
  {
    title: "Build React Landing Page",
    client: "Startup XYZ",
    budget: "₹8,000",
    skills: ["React", "CSS"],
  },
  {
    title: "Python Automation Script",
    client: "Tech Client",
    budget: "₹12,000",
    skills: ["Python", "Automation"],
  },
  {
    title: "AI Chatbot Development",
    client: "AI Startup",
    budget: "₹25,000",
    skills: ["Python", "AI", "API"],
  },
];

/* =========================================================
   COMPANY QUESTIONS
========================================================= */

const companyQuestions = {
  TCS: [
    {
      q: "What is the time complexity of binary search?",
      options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
      answer: 1,
      topic: "Binary Search",
    },
    {
      q: "Which data structure follows FIFO?",
      options: ["Stack", "Queue", "Tree", "Graph"],
      answer: 1,
      topic: "Queue",
    },
    {
      q: "Which keyword is used to inherit a class in Java?",
      options: ["implements", "extends", "inherits", "super"],
      answer: 1,
      topic: "OOP",
    },
    {
      q: "Which sorting algorithm has average O(n log n)?",
      options: [
        "Bubble Sort",
        "Selection Sort",
        "Merge Sort",
        "Linear Sort",
      ],
      answer: 2,
      topic: "Sorting",
    },
    {
      q: "Which SQL command is used to retrieve data?",
      options: ["GET", "SELECT", "FETCH", "READ"],
      answer: 1,
      topic: "SQL",
    },
    {
      q: "Which is not an OOP concept?",
      options: [
        "Inheritance",
        "Polymorphism",
        "Encapsulation",
        "Compilation",
      ],
      answer: 3,
      topic: "OOP",
    },
    {
      q: "What is the root node of a tree?",
      options: ["Leaf", "Parent", "Root", "Child"],
      answer: 2,
      topic: "Trees",
    },
    {
      q: "Which language is mainly used for web styling?",
      options: ["HTML", "CSS", "SQL", "Python"],
      answer: 1,
      topic: "Web Development",
    },
    {
      q: "Which protocol is used for secure HTTP?",
      options: ["FTP", "HTTP", "HTTPS", "SMTP"],
      answer: 2,
      topic: "Computer Networks",
    },
    {
      q: "Which structure is used in BFS?",
      options: ["Stack", "Queue", "Heap", "Array"],
      answer: 1,
      topic: "Graphs",
    },
  ],

  Infosys: [
    {
      q: "What is the worst-case complexity of Quick Sort?",
      options: ["O(n)", "O(log n)", "O(n²)", "O(1)"],
      answer: 2,
      topic: "Sorting",
    },
    {
      q: "Which data structure is LIFO?",
      options: ["Queue", "Stack", "Graph", "Tree"],
      answer: 1,
      topic: "Stack",
    },
    {
      q: "What does DBMS stand for?",
      options: [
        "Database Management System",
        "Data Basic Management System",
        "Database Machine System",
        "Data Management Software",
      ],
      answer: 0,
      topic: "DBMS",
    },
    {
      q: "Which SQL clause filters rows?",
      options: ["GROUP BY", "WHERE", "ORDER BY", "SELECT"],
      answer: 1,
      topic: "SQL",
    },
    {
      q: "Which traversal uses Root-Left-Right?",
      options: ["Inorder", "Preorder", "Postorder", "Level Order"],
      answer: 1,
      topic: "Trees",
    },
    {
      q: "What is an API?",
      options: [
        "Application Programming Interface",
        "Application Program Internet",
        "Advanced Programming Input",
        "None",
      ],
      answer: 0,
      topic: "Programming",
    },
    {
      q: "Which memory is fastest?",
      options: ["RAM", "Cache", "Hard Disk", "SSD"],
      answer: 1,
      topic: "Computer Architecture",
    },
    {
      q: "Which is a NoSQL database?",
      options: ["MySQL", "PostgreSQL", "MongoDB", "Oracle"],
      answer: 2,
      topic: "Database",
    },
    {
      q: "Which algorithm finds shortest path in weighted graphs?",
      options: ["DFS", "BFS", "Dijkstra", "Binary Search"],
      answer: 2,
      topic: "Graphs",
    },
    {
      q: "Which language is commonly used for AI?",
      options: ["Python", "HTML", "CSS", "SQL"],
      answer: 0,
      topic: "AI",
    },
  ],

  Amazon: [
    {
      q: "Which data structure is best for priority operations?",
      options: ["Heap", "Array", "Stack", "Queue"],
      answer: 0,
      topic: "Heap",
    },
    {
      q: "Average lookup in HashMap is?",
      options: ["O(n)", "O(log n)", "O(1)", "O(n²)"],
      answer: 2,
      topic: "Hashing",
    },
    {
      q: "Which traversal gives sorted BST output?",
      options: ["Preorder", "Postorder", "Inorder", "Level Order"],
      answer: 2,
      topic: "Trees",
    },
    {
      q: "Which algorithm is used for minimum spanning tree?",
      options: ["Kruskal", "BFS", "Binary Search", "KMP"],
      answer: 0,
      topic: "Graphs",
    },
    {
      q: "Which technique solves overlapping subproblems?",
      options: [
        "Greedy",
        "Dynamic Programming",
        "Binary Search",
        "Sorting",
      ],
      answer: 1,
      topic: "Dynamic Programming",
    },
    {
      q: "Which is a linear data structure?",
      options: ["Graph", "Tree", "Stack", "Heap"],
      answer: 2,
      topic: "Data Structures",
    },
    {
      q: "What does REST stand for?",
      options: [
        "Representational State Transfer",
        "Remote State Transfer",
        "Represent State Technology",
        "None",
      ],
      answer: 0,
      topic: "Web Development",
    },
    {
      q: "Which protocol is connection-oriented?",
      options: ["UDP", "TCP", "IP", "DNS"],
      answer: 1,
      topic: "Networking",
    },
    {
      q: "What is memoization?",
      options: [
        "Sorting data",
        "Caching computed results",
        "Deleting memory",
        "Compressing data",
      ],
      answer: 1,
      topic: "Dynamic Programming",
    },
    {
      q: "Which principle hides implementation details?",
      options: [
        "Inheritance",
        "Abstraction",
        "Polymorphism",
        "Overloading",
      ],
      answer: 1,
      topic: "OOP",
    },
  ],

  Microsoft: [
    {
      q: "Which algorithm is used for topological sorting?",
      options: ["DFS", "Binary Search", "Bubble Sort", "KMP"],
      answer: 0,
      topic: "Graphs",
    },
    {
      q: "What is the complexity of accessing an array element?",
      options: ["O(1)", "O(n)", "O(log n)", "O(n²)"],
      answer: 0,
      topic: "Arrays",
    },
    {
      q: "Which is a balanced BST?",
      options: ["AVL Tree", "Linked List", "Stack", "Queue"],
      answer: 0,
      topic: "Trees",
    },
    {
      q: "Which keyword creates an object in Java?",
      options: ["create", "object", "new", "make"],
      answer: 2,
      topic: "Java",
    },
    {
      q: "Which SQL function counts rows?",
      options: ["SUM()", "COUNT()", "TOTAL()", "ROWS()"],
      answer: 1,
      topic: "SQL",
    },
    {
      q: "Which algorithm uses divide and conquer?",
      options: ["Merge Sort", "BFS", "Linear Search", "Hashing"],
      answer: 0,
      topic: "Algorithms",
    },
    {
      q: "What is polymorphism?",
      options: [
        "One interface, multiple forms",
        "Data hiding",
        "Memory allocation",
        "Database indexing",
      ],
      answer: 0,
      topic: "OOP",
    },
    {
      q: "Which cloud platform belongs to Microsoft?",
      options: ["AWS", "Azure", "GCP", "Oracle Cloud"],
      answer: 1,
      topic: "Cloud",
    },
    {
      q: "Which data structure is used for recursion internally?",
      options: ["Queue", "Stack", "Heap", "Graph"],
      answer: 1,
      topic: "Stack",
    },
    {
      q: "Which is used to store key-value pairs?",
      options: ["HashMap", "Stack", "Queue", "Array"],
      answer: 0,
      topic: "Hashing",
    },
  ],
};

/* =========================================================
   ROADMAP
========================================================= */

const roadmapData = {
  "data analyst": {
    role: "Data Analyst",
    skills: [
      "Excel / Google Sheets",
      "SQL",
      "Python",
      "Pandas & NumPy",
      "Statistics",
      "Power BI / Tableau",
      "Data Visualization",
      "Business Analytics",
      "Portfolio Projects",
    ],
  },

  "web developer": {
    role: "Web Developer",
    skills: [
      "HTML",
      "CSS",
      "JavaScript",
      "React.js",
      "Git & GitHub",
      "REST APIs",
      "Node.js",
      "Express.js",
      "MongoDB / PostgreSQL",
      "Deployment",
    ],
  },

  "software engineer": {
    role: "Software Engineer",
    skills: [
      "Programming Fundamentals",
      "C++ / Java / Python",
      "Data Structures",
      "Algorithms",
      "OOP",
      "DBMS",
      "Operating Systems",
      "Computer Networks",
      "System Design",
      "Git & GitHub",
    ],
  },

  "ai engineer": {
    role: "AI Engineer",
    skills: [
      "Python",
      "NumPy & Pandas",
      "Machine Learning",
      "Statistics",
      "Scikit-learn",
      "Deep Learning",
      "PyTorch / TensorFlow",
      "NLP",
      "Generative AI",
      "LLM APIs",
    ],
  },
};

/* =========================================================
   HACKATHON FORM
========================================================= */

const initialForm = {
  name: "",
  email: "",
  phone: "",
  college: "",
  branch: "",
  year: "",
  teamName: "",
  teamSize: "",
  role: "",
  skills: "",
  github: "",
  linkedin: "",
};

/* =========================================================
   APP
========================================================= */

function App() {
  const [user, setUser] = useState(null);
  const [hackathonsList, setHackathonsList] = useState(defaultHackathons);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const setSessionUser = async (session) => {
      if (!session?.user) return active && setUser(null);
      try { if (active) setUser(await getProfile(session.user)); } catch (error) { console.error("Profile load error:", error); }
    };
    supabase.auth.getSession().then(({ data: { session } }) => setSessionUser(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setSessionUser(session));
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  const loadHackathons = async () => {
    try {
      const { data, error } = await requireSupabase().from("hackathons").select("*").order("deadline", { ascending: true });
      if (error) throw error;
      setHackathonsList((data || []).map((item) => ({ ...item, date: item.event_date, deadline: item.deadline })));
    } catch (error) { console.error("Hackathon load error:", error); }
  };

  const logout = async () => {
    try { await requireSupabase().auth.signOut(); } catch (error) { console.error("Logout error:", error); }
    setUser(null);
  };

  useEffect(() => { if (user) loadHackathons(); }, [user]);

  const [active, setActive] = useState("dashboard");

  /* ROADMAP */
  const [roadmapCompany, setRoadmapCompany] = useState("");
  const [roadmapResult, setRoadmapResult] = useState(null);

  /* TEST */
  const [selectedCompany, setSelectedCompany] = useState("");
  const [testStarted, setTestStarted] = useState(false);
  const [testIndex, setTestIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [testFinished, setTestFinished] = useState(false);

  /* HACKATHON */
  const [joinedHackathons, setJoinedHackathons] = useState([]);
  const [registeredHackathons, setRegisteredHackathons] = useState([]);

  /* PAST WINNERS */
  const [winnerHackathon, setWinnerHackathon] = useState(null);
  const [expandedWinner, setExpandedWinner] = useState(null);

  /* FORM MODAL */
  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState("join");
  const [selectedHackathon, setSelectedHackathon] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [formErrors, setFormErrors] = useState({});
  const [formSuccess, setFormSuccess] = useState(false);

  /* NEW STATES FOR PROFILE, ISSUES, ANNOUNCEMENTS */
  const [userProfile, setUserProfile] = useState({ name: "", email: "", age: "", college: "", year: "" });
  const [showProfile, setShowProfile] = useState(false);
  
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [issueHackathon, setIssueHackathon] = useState(null);
  const [issueForm, setIssueForm] = useState({ issueType: "Extension board not working", description: "" });

  useEffect(() => {
    if (user && user.role === "student") {
      setUserProfile({ name: user.name, email: user.email, age: user.age, college: user.college, year: user.year });
      setForm(prev => ({...prev, name: user.name, email: user.email, age: user.age, college: user.college, year: user.year}));
    }
  }, [user]);

  useEffect(() => {
    if (user && user.role === "student") {
      const loadStudentData = async () => {
        try {
          const client = requireSupabase();
          const [{ data: registrations, error: registrationError }, { data: news, error: newsError }] = await Promise.all([
            client.from("hackathon_registrations").select("*, hackathons(name, organizer)").eq("student_id", user.id).order("created_at", { ascending: false }),
            client.from("announcements").select("*").order("created_at", { ascending: false }),
          ]);
          if (registrationError) throw registrationError;
          if (newsError) throw newsError;
          setMyRegistrations((registrations || []).map((r) => ({ ...r, hackathon: r.hackathons?.name, organizer: r.hackathons?.organizer, registeredAt: r.created_at })));
          setAnnouncements(news || []);
        } catch (error) { console.error("Student data load error:", error); }
      };
      loadStudentData();
    }
  }, [active, user, showForm, showIssueModal]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const client = requireSupabase();
      const nextName = userProfile.name.trim();
      const nextEmail = userProfile.email.trim().toLowerCase();
      if (!nextName) throw new Error("Please enter your profile name.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) throw new Error("Please enter a valid email address.");

      if (nextEmail !== user.email.toLowerCase() || nextName !== user.name) {
        const updates = { data: { full_name: nextName } };
        if (nextEmail !== user.email.toLowerCase()) updates.email = nextEmail;
        const { error: authError } = await client.auth.updateUser(updates);
        if (authError) throw authError;
      }

      const { error } = await client.from("profiles").update({ full_name: nextName, email: nextEmail, age: userProfile.age || null, college: userProfile.college, year: userProfile.year }).eq("id", user.id);
      if (error) throw error;
      setUser((current) => ({ ...current, ...userProfile, name: nextName, email: nextEmail }));
      setShowProfile(false);
    } catch (error) { alert(error.message || "Profile update nahi ho paya."); }
  };

  const handleReportIssue = async (e) => {
    e.preventDefault();
    try {
      const { error } = await requireSupabase().from("support_tickets").insert({ reporter_id: user.id, hackathon_id: issueHackathon.id, issue_type: issueForm.issueType, description: issueForm.description });
      if (error) throw error;
      setShowIssueModal(false);
      setIssueForm({ issueType: "Extension board not working", description: "" });
    } catch (error) { alert(error.message || "Issue report nahi ho paya."); }
  };

  /* JOB */
  const [searchJob, setSearchJob] = useState("");

  /* GENERIC MODALS */
  const [activeModal, setActiveModal] = useState(null);

  /* AI CAREER LAB */
  const [materialSearch, setMaterialSearch] = useState("");
  const [materialCategory, setMaterialCategory] = useState("All");
  const [studyMaterials, setStudyMaterials] = useState([]);
  const [materialsLoading, setMaterialsLoading] = useState(true);
  const [materialsError, setMaterialsError] = useState("");

  const materialCategories = [
    "All",
    "Programming",
    "CS Fundamentals",
    "Development",
    "AI & Data",
    "Placement",
    "Other",
  ];

  useEffect(() => {
    let cancelled = false;

    async function loadStudyMaterials() {
      try {
        setMaterialsLoading(true);
        setMaterialsError("");

        const data = await getStudyMaterials();

        if (!cancelled) {
          setStudyMaterials(Array.isArray(data) ? data : []);
        }
      } catch (error) {
        console.error("Study material load error:", error);

        if (!cancelled) {
          setMaterialsError(
            error?.message ||
              "Google Drive se study material load nahi ho paya."
          );
        }
      } finally {
        if (!cancelled) {
          setMaterialsLoading(false);
        }
      }
    }

    loadStudyMaterials();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredMaterials = useMemo(() => {
    const query = materialSearch.trim().toLowerCase();

    return studyMaterials.filter((material) => {
      const searchable = `
        ${material.title || ""}
        ${material.name || ""}
        ${material.subject || ""}
        ${material.category || ""}
        ${material.folderPath || ""}
      `.toLowerCase();

      const searchMatch =
        !query || searchable.includes(query);

      const categoryMatch =
        materialCategory === "All" ||
        material.category === materialCategory;

      return searchMatch && categoryMatch;
    });
  }, [studyMaterials, materialSearch, materialCategory]);

  const companies = Object.keys(companyQuestions);

  const currentQuestions = selectedCompany
    ? companyQuestions[selectedCompany]
    : [];

  /* =========================================================
     TEST SCORE
  ========================================================= */

  const score = useMemo(() => {
    return answers.reduce(
      (total, answer, index) =>
        total + (answer === currentQuestions[index]?.answer ? 1 : 0),
      0
    );
  }, [answers, currentQuestions]);

  /* =========================================================
     ROADMAP
  ========================================================= */

  function getRoadmap() {
    const company = roadmapCompany.trim().toLowerCase();

    if (!company) {
      alert("Please enter a company or role.");
      return;
    }

    let result = roadmapData[company];

    if (!result) {
      if (
        company.includes("google") ||
        company.includes("microsoft") ||
        company.includes("amazon") ||
        company.includes("meta")
      ) {
        result = roadmapData["software engineer"];
      } else if (
        company.includes("accenture") ||
        company.includes("tcs") ||
        company.includes("infosys") ||
        company.includes("wipro")
      ) {
        result = roadmapData["software engineer"];
      } else if (
        company.includes("data") ||
        company.includes("analyst")
      ) {
        result = roadmapData["data analyst"];
      } else if (
        company.includes("ai") ||
        company.includes("machine learning") ||
        company.includes("ml")
      ) {
        result = roadmapData["ai engineer"];
      } else {
        result = roadmapData["web developer"];
      }
    }

    setRoadmapResult(result);
  }

  /* =========================================================
     COMPANY TEST
  ========================================================= */

  function startTest() {
    if (!selectedCompany) {
      alert("Please select a company first.");
      return;
    }

    setTestStarted(true);
    setTestFinished(false);
    setTestIndex(0);
    setAnswers([]);
  }

  function selectAnswer(optionIndex) {
    const newAnswers = [...answers];
    newAnswers[testIndex] = optionIndex;
    setAnswers(newAnswers);
  }

  function nextQuestion() {
    if (answers[testIndex] === undefined) {
      alert("Please select an answer.");
      return;
    }

    if (testIndex === currentQuestions.length - 1) {
      setTestFinished(true);
      return;
    }

    setTestIndex((prev) => prev + 1);
  }

  function restartTest() {
    setTestStarted(false);
    setTestFinished(false);
    setTestIndex(0);
    setAnswers([]);
  }

  /* =========================================================
     HACKATHON FORM
  ========================================================= */

  function openForm(hackathon, type = "join") {
    setSelectedHackathon(hackathon);
    setFormType(type);
    
    setForm({
      ...initialForm,
      name: user?.name || "",
      email: user?.email || "",
      age: user?.age || "",
      college: user?.college || "",
      year: user?.year || ""
    });
    
    setFormErrors({});
    setFormSuccess(false);
    setShowForm(true);

    document.body.style.overflow = "hidden";
  }

  function closeForm() {
    setShowForm(false);
    setSelectedHackathon(null);
    setFormErrors({});
    setFormSuccess(false);
    document.body.style.overflow = "auto";
  }

  function handleFormChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFormErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  }

  function validateForm() {
    const errors = {};

    if (!form.name.trim()) {
      errors.name = "Name is required";
    }

    if (!form.email.trim()) {
      errors.email = "Email is required";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ) {
      errors.email = "Enter a valid email";
    }

    if (!form.phone.trim()) {
      errors.phone = "Phone number is required";
    } else if (!/^[0-9]{10}$/.test(form.phone)) {
      errors.phone = "Enter valid 10 digit phone number";
    }

    if (!form.college.trim()) {
      errors.college = "College is required";
    }

    if (!form.branch) {
      errors.branch = "Select branch";
    }

    if (!form.year) {
      errors.year = "Select current year";
    }

    if (!form.teamName.trim()) {
      errors.teamName = "Team name is required";
    }

    if (!form.teamSize) {
      errors.teamSize = "Select team size";
    }

    if (!form.role) {
      errors.role = "Select your role";
    }

    if (!form.skills.trim()) {
      errors.skills = "Enter your skills";
    }

    if (!form.github.trim()) {
      errors.github = "GitHub profile is required";
    }

    if (!form.linkedin.trim()) {
      errors.linkedin = "LinkedIn profile is required";
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  }

  async function submitHackathonForm(e) {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const { error } = await requireSupabase().from("hackathon_registrations").insert({ hackathon_id: selectedHackathon.id, student_id: user.id, registration_type: formType, phone: form.phone, branch: form.branch, team_name: form.teamName, team_size: form.teamSize, team_role: form.role, skills: form.skills, github_url: form.github, linkedin_url: form.linkedin });
      if (error) throw error;
      setMyRegistrations((current) => [...current, { ...form, hackathon: selectedHackathon?.name, organizer: selectedHackathon?.organizer, registeredAt: new Date().toISOString() }]);
    } catch (error) { alert(error.message || "Registration submit nahi ho paayi."); return; }

    /* Mark hackathon as joined */
    if (selectedHackathon) {
      setJoinedHackathons((prev) =>
        prev.includes(selectedHackathon.id)
          ? prev
          : [...prev, selectedHackathon.id]
      );
    }

    setFormSuccess(true);
  }

  /* =========================================================
     HACKATHON WINNERS
  ========================================================= */

  function openHackathonWinners(hackathon) {
    setWinnerHackathon(hackathon);
    setExpandedWinner(null);
    document.body.style.overflow = "hidden";
  }

  function closeHackathonWinners() {
    setWinnerHackathon(null);
    setExpandedWinner(null);
    document.body.style.overflow = "auto";
  }

  function toggleWinner(key) {
    setExpandedWinner((prev) =>
      prev === key ? null : key
    );
  }

  /* =========================================================
     NAVIGATION
  ========================================================= */

  function navItem(id, icon, label) {
    return (
      <button
        className={`nav-item ${
          active === id ? "active" : ""
        }`}
        onClick={() => setActive(id)}
      >
        <span>{icon}</span>
        <span>{label}</span>
      </button>
    );
  }

  return (
    <>
      {!user && <Auth onLogin={setUser} />}
      
      {user && user.role === 'admin' && (
        <AdminPortal hackathons={hackathonsList} setHackathons={setHackathonsList} refreshHackathons={loadHackathons} onLogout={logout} />
      )}

      {user && user.role === 'student' && (
        <div className="app">
      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">🎓</div>

          <div>
            <h2>StudentOneStop</h2>
            <p>Career & Hackathon Hub</p>
          </div>
        </div>

        <div className="nav-title">NAVIGATE</div>

        {navItem("dashboard", "🏠", "Dashboard")}
        {navItem("hackathons", "🏆", "Hackathon Hub")}
        {navItem("roadmap", "🤖", "AI Career Roadmap")}
        {navItem("career", "📚", "AI Career Lab")}
        {navItem("test", "🧪", "Company Test")}
        {navItem("jobs", "💼", "Jobs & Applications")}
        {navItem("freelance", "🤝", "Freelancing")}
        {navItem("recruiter", "🧑‍💼", "Recruiter Portal")}

        <div className="sidebar-bottom">
          <div className="profile-mini" onClick={() => setShowProfile(true)} style={{ cursor: 'pointer', transition: '0.2s', background: '#1c2838' }}>
            <div className="avatar">{user.name ? user.name[0].toUpperCase() : 'S'}</div>

            <div>
              <strong>{user.name}</strong>
              <small>View & Edit Profile</small>
            </div>
          </div>
        </div>
      </aside>

      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="main">
        <header className="topbar">
          <div>
            <span className="topbar-small">
              WELCOME BACK 👋
            </span>

            <h1>
              {active === "dashboard" && "Dashboard"}
              {active === "hackathons" && "Hackathon Hub"}
              {active === "roadmap" && "AI Career Roadmap"}
              {active === "career" && "AI Career Lab"}
              {active === "test" && "Company Test"}
              {active === "jobs" && "Jobs & Applications"}
              {active === "freelance" && "Freelancing"}
              {active === "recruiter" && "Recruiter Portal"}
            </h1>
          </div>

          <button className="notification" onClick={() => setActiveModal("notifications")}>🔔</button>
        </header>

        {/* ===================================================
            DASHBOARD
        =================================================== */}

        {active === "dashboard" && (
          <section>
            <div className="hero">
              <div>
                <div className="hero-label">
                  🚀 STUDENT CAREER PLATFORM
                </div>

                <h2>
                  Everything a student needs, in one place.
                </h2>

                <p>
                  Find hackathons, prepare for company tests,
                  build your career roadmap, discover jobs and
                  start freelancing.
                </p>

                <div className="hero-buttons">
                  <button
                    className="primary-btn"
                    onClick={() =>
                      setActive("hackathons")
                    }
                  >
                    Explore Hackathons →
                  </button>

                  <button
                    className="secondary-btn"
                    onClick={() =>
                      setActive("roadmap")
                    }
                  >
                    Build My Roadmap
                  </button>
                </div>
              </div>

              <div className="hero-art">🎓</div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <span>🏆</span>
                <div>
                  <small>Hackathons</small>
                  <strong>{hackathonsList.length}</strong>
                </div>
              </div>

              <div className="stat-card">
                <span>💼</span>
                <div>
                  <small>Open Jobs</small>
                  <strong>{jobs.length}</strong>
                </div>
              </div>

              <div className="stat-card">
                <span>🤝</span>
                <div>
                  <small>Freelance Gigs</small>
                  <strong>{freelancing.length}</strong>
                </div>
              </div>

              <div className="stat-card">
                <span>🧠</span>
                <div>
                  <small>Practice Questions</small>
                  <strong>{Object.values(companyQuestions).reduce((acc, qs) => acc + qs.length, 0)}</strong>
                </div>
              </div>
            </div>

            {announcements.length > 0 && (
              <>
                <h2 className="section-title" style={{ marginTop: '2.5rem' }}>📢 Recent Announcements</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                  {announcements.map(ann => (
                    <div key={ann.id} style={{ padding: '1.5rem', background: '#0d1825', border: '1px solid #213448', borderRadius: '12px', borderLeft: '4px solid #4F46E5' }}>
                      <h3 style={{ margin: '0 0 0.5rem 0', color: '#eef5fb' }}>{ann.title}</h3>
                      <p style={{ margin: '0 0 0.5rem 0', color: '#8fa2b8' }}>{ann.content}</p>
                      <small style={{ color: '#60748b' }}>{ann.date}</small>
                    </div>
                  ))}
                </div>
              </>
            )}

            <h2 className="section-title">
              Core Modules
            </h2>

            <div className="module-grid">
              <ModuleCard
                icon="🏆"
                title="Hackathon Hub"
                text="Discover hackathons, create teams and register."
                onClick={() => setActive("hackathons")}
              />

              <ModuleCard
                icon="🤖"
                title="AI Career Roadmap"
                text="Enter a company or role and get required skills."
                onClick={() => setActive("roadmap")}
              />

              <ModuleCard
                icon="📚"
                title="AI Career Lab"
                text="Search study material and open PDFs from your Google Drive library."
                onClick={() => setActive("career")}
              />

              <ModuleCard
                icon="🧪"
                title="Company Test"
                text="Attempt company-wise practice tests."
                onClick={() => setActive("test")}
              />

              <ModuleCard
                icon="💼"
                title="Jobs"
                text="Discover internships and full-time opportunities."
                onClick={() => setActive("jobs")}
              />

              <ModuleCard
                icon="🤝"
                title="Freelancing"
                text="Find freelance projects and clients."
                onClick={() => setActive("freelance")}
              />

              <ModuleCard
                icon="🧑‍💼"
                title="Recruiter"
                text="Companies can shortlist and interview students."
                onClick={() => setActive("recruiter")}
              />
            </div>
          </section>
        )}

        {/* ===================================================
            HACKATHON HUB
        =================================================== */}

        {active === "hackathons" && (
          <section>
            <div className="page-intro">
              <div>
                <h2>🏆 Hackathon Hub</h2>

                <p>
                  Find upcoming hackathons, create your
                  team and register.
                </p>
              </div>

              <button
                className="primary-btn"
                onClick={() => {
                  if (hackathonsList.length > 0) {
                    openForm(hackathonsList[0], "create");
                  }
                }}
              >
                + Create Team
              </button>
            </div>

            <div className="hackathon-grid">
              {hackathonsList.map((hack) => {
                const joined = joinedHackathons.includes(hack.id);
                const userReg = myRegistrations.find(r => r.hackathon === hack.name);
                const registered = !!userReg;

                return (
                  <div
                    className="hack-card"
                    key={hack.id}
                  >
                    <div className="hack-top">
                      <span className="hack-icon">
                        🏆
                      </span>

                      <span className="online-badge">
                        {hack.mode}
                      </span>
                    </div>

                    <h3>{hack.name}</h3>

                    <p className="organizer">
                      {hack.organizer}
                    </p>

                    <div className="hack-info">
                      <div>
                        <small>DATE</small>

                        <strong>
                          📅 {hack.date}
                        </strong>
                      </div>

                      <div>
                        <small>DEADLINE</small>

                        <strong>
                          ⏰ {hack.deadline}
                        </strong>
                      </div>
                    </div>

                    <div className="tags">
                      {hack.tags.map((tag) => (
                        <span key={tag}>
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="prize">
                      <span>🏅 Prize Pool</span>
                      <strong>{hack.prize}</strong>
                    </div>

                    <div className="hack-actions" style={{ gridTemplateColumns: '1fr' }}>
                      {registered ? (
                        <div style={{ background: '#0d1825', padding: '1rem', borderRadius: '8px', border: '1px solid #1c8eec' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <span style={{ color: '#52dbac', fontWeight: 'bold' }}>✓ Registered</span>
                            <button onClick={() => { setIssueHackathon(hack); setShowIssueModal(true); }} style={{ background: '#374151', color: 'white', padding: '0.25rem 0.75rem', borderRadius: '4px', border: 'none', fontSize: '0.8rem', cursor: 'pointer' }}>Report Issue</button>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.75rem' }}>
                            <div style={{ background: '#111f2f', padding: '0.5rem', borderRadius: '6px' }}>
                              <small style={{ color: '#8497ae', display: 'block', fontSize: '0.75rem' }}>Table No.</small>
                              <strong style={{ color: 'white', fontSize: '1rem' }}>{myRegistrations.find(r => r.hackathon === hack.name)?.tableNumber || 'Pending'}</strong>
                            </div>
                            <div style={{ background: '#111f2f', padding: '0.5rem', borderRadius: '6px' }}>
                              <small style={{ color: '#8497ae', display: 'block', fontSize: '0.75rem' }}>Food Coupon</small>
                              <strong style={{ color: 'white', fontSize: '1rem' }}>{myRegistrations.find(r => r.hackathon === hack.name)?.couponStatus || 'Pending'}</strong>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                          <button className="secondary-btn" onClick={() => openForm(hack, "join")}>
                            {joined ? "✓ Team Joined" : "👥 Join Team"}
                          </button>
                          <button className="primary-btn" onClick={() => openForm(hack, "create")}>
                            ➕ Create Team
                          </button>
                        </div>
                      )}
                    </div>

                    {!registered && (
                      <button
                        className="register-full-btn"
                        onClick={() => {
                          setRegisteredHackathons((prev) => prev.includes(hack.id) ? prev : [...prev, hack.id]);
                        }}
                      >
                        Register for Hackathon
                      </button>
                    )}

                    {hackathonWinners[hack.id]?.length > 0 && (
                      <button
                        type="button"
                        className="past-winners-btn"
                        onClick={() =>
                          openHackathonWinners(hack)
                        }
                      >
                        🏆 Explore Past Winners
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ===================================================
            AI ROADMAP
        =================================================== */}

        {active === "roadmap" && (
          <section>
            <div className="roadmap-banner">
              <div className="big-emoji">🤖</div>

              <div>
                <h2>AI Career Roadmap</h2>

                <p>
                  Enter a company or role and
                  StudentOneStop will generate the skills
                  you should learn.
                </p>
              </div>
            </div>

            <div className="search-box">
              <label>Company / Role</label>

              <div className="search-row">
                <input
                  value={roadmapCompany}
                  onChange={(e) =>
                    setRoadmapCompany(e.target.value)
                  }
                  placeholder="e.g. Google, Amazon, Data Analyst"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      getRoadmap();
                    }
                  }}
                />

                <button
                  className="primary-btn"
                  onClick={getRoadmap}
                >
                  Generate Roadmap 🚀
                </button>
              </div>

              <div className="quick-tags">
                <button
                  onClick={() =>
                    setRoadmapCompany("Data Analyst")
                  }
                >
                  Data Analyst
                </button>

                <button
                  onClick={() =>
                    setRoadmapCompany("Web Developer")
                  }
                >
                  Web Developer
                </button>

                <button
                  onClick={() =>
                    setRoadmapCompany(
                      "Software Engineer"
                    )
                  }
                >
                  Software Engineer
                </button>

                <button
                  onClick={() =>
                    setRoadmapCompany("AI Engineer")
                  }
                >
                  AI Engineer
                </button>
              </div>
            </div>

            {roadmapResult && (
              <div className="roadmap-result">
                <div className="result-heading">
                  <div>
                    <span className="result-label">
                      RECOMMENDED ROADMAP
                    </span>

                    <h2>{roadmapResult.role}</h2>
                  </div>

                  <div className="ai-badge">
                    ✨ AI Generated
                  </div>
                </div>

                <div className="roadmap-list">
                  {roadmapResult.skills.map(
                    (skill, index) => (
                      <div
                        className="roadmap-step"
                        key={skill}
                      >
                        <div className="step-number">
                          {index + 1}
                        </div>

                        <div className="step-line"></div>

                        <div className="skill-content">
                          <h3>{skill}</h3>

                          <p>
                            Learn the fundamentals and
                            build at least one project
                            using this skill.
                          </p>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ===================================================
            AI CAREER LAB
        =================================================== */}

        {active === "career" && (
          <section className="career-lab-page">
            <div className="career-lab-header">
              <div className="career-ai-badge">
                📚 STUDY MATERIAL LIBRARY
              </div>

              <h2>
                Search. Learn.{" "}
                <span>Get Placement Ready.</span>
              </h2>

              <p>
                Search DSA, DBMS, React, SQL, Machine Learning,
                Aptitude and other study material directly from your
                Google Drive library.
              </p>
            </div>

            <div className="material-search-box">
              <span className="material-search-icon">🔍</span>

              <input
                value={materialSearch}
                onChange={(e) =>
                  setMaterialSearch(e.target.value)
                }
                placeholder="Search DSA, DBMS, React, Machine Learning, Aptitude..."
              />

              {materialSearch && (
                <button
                  type="button"
                  className="clear-search"
                  onClick={() => setMaterialSearch("")}
                >
                  ✕
                </button>
              )}
            </div>

            <div className="career-quick-search">
              <span>Popular:</span>

              {[
                "DSA",
                "DBMS",
                "React",
                "Machine Learning",
                "SQL",
                "Aptitude",
                "Java",
              ].map((topic) => (
                <button
                  type="button"
                  key={topic}
                  onClick={() => {
                    setMaterialSearch(topic);
                    setMaterialCategory("All");
                  }}
                >
                  {topic}
                </button>
              ))}
            </div>

            <div className="study-categories">
              {materialCategories.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={
                    materialCategory === item
                      ? "study-category active"
                      : "study-category"
                  }
                  onClick={() =>
                    setMaterialCategory(item)
                  }
                >
                  {item}
                </button>
              ))}
            </div>

            {materialsLoading && (
              <div className="material-status">
                <div className="material-status-icon">
                  📚
                </div>

                <h3>
                  Loading Study Material...
                </h3>

                <p>
                  Google Drive se PDFs load ho rahi hain.
                </p>
              </div>
            )}

            {!materialsLoading && materialsError && (
              <div className="material-error">
                <h3>
                  ❌ Study Material Load Error
                </h3>

                <p>{materialsError}</p>

                <small>
                  Drive API key, folder ID aur public sharing
                  check karo.
                </small>
              </div>
            )}

            {!materialsLoading && !materialsError && (
              <>
                <div className="material-section-heading">
                  <div>
                    <span>
                      📖 RESOURCE LIBRARY
                    </span>

                    <h2>
                      {materialSearch
                        ? `Results for "${materialSearch}"`
                        : materialCategory === "All"
                        ? "All Study Material"
                        : materialCategory}
                    </h2>
                  </div>

                  <div className="material-count">
                    {filteredMaterials.length} Resources
                  </div>
                </div>

                {filteredMaterials.length === 0 ? (
                  <div className="no-material">
                    <div>🔍</div>

                    <h3>
                      No study material found
                    </h3>

                    <p>
                      PDF ya folder ke actual naam se search
                      karke dekho.
                    </p>

                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={() => {
                        setMaterialSearch("");
                        setMaterialCategory("All");
                      }}
                    >
                      Show All Material
                    </button>
                  </div>
                ) : (
                  <div className="study-material-grid">
                    {filteredMaterials.map((material) => (
                      <article
                        className="study-material-card"
                        key={material.id}
                      >
                        <div className="material-card-top">
                          <div className="material-icon">
                            {material.icon || "📚"}
                          </div>

                          <span className="pdf-badge">
                            PDF
                          </span>
                        </div>

                        <div className="material-category-label">
                          {material.category || "Other"}
                        </div>

                        <h3>
                          {material.title ||
                            material.name ||
                            "Study Material"}
                        </h3>

                        <p className="material-subject">
                          📁{" "}
                          {material.subject ||
                            material.folderPath ||
                            "Study Material"}
                        </p>

                        <button
                          type="button"
                          className="open-material-btn"
                          onClick={() => {
                            const link =
                              material.pdf ||
                              material.webViewLink;

                            if (!link) {
                              alert(
                                "PDF link available nahi hai."
                              );
                              return;
                            }

                            window.open(
                              link,
                              "_blank",
                              "noopener,noreferrer"
                            );
                          }}
                        >
                          Open PDF ↗
                        </button>
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {/* ===================================================
            COMPANY TEST
        =================================================== */}

        {active === "test" && (
          <section>
            {!testStarted && !testFinished && (
              <>
                <div className="test-header">
                  <div>
                    <span className="result-label">
                      PLACEMENT PREPARATION
                    </span>

                    <h2>
                      🧪 Company Coding Test
                    </h2>

                    <p>
                      Select a company and attempt a
                      10-question company-wise practice
                      test.
                    </p>
                  </div>

                  <div className="test-icon">
                    💻
                  </div>
                </div>

                <div className="company-selector">
                  <label>Select Company</label>

                  <select
                    value={selectedCompany}
                    onChange={(e) =>
                      setSelectedCompany(
                        e.target.value
                      )
                    }
                  >
                    <option value="">
                      Choose company...
                    </option>

                    {companies.map((company) => (
                      <option
                        key={company}
                        value={company}
                      >
                        {company}
                      </option>
                    ))}
                  </select>

                  <div className="company-cards">
                    {companies.map((company) => (
                      <button
                        key={company}
                        className={
                          selectedCompany === company
                            ? "company-card selected"
                            : "company-card"
                        }
                        onClick={() =>
                          setSelectedCompany(company)
                        }
                      >
                        <span>
                          {company === "Amazon"
                            ? "📦"
                            : company === "Microsoft"
                            ? "🪟"
                            : company === "TCS"
                            ? "🔵"
                            : "🟠"}
                        </span>

                        <strong>{company}</strong>

                        <small>
                          10 Questions
                        </small>
                      </button>
                    ))}
                  </div>

                  <button
                    className="primary-btn start-test-btn"
                    onClick={startTest}
                  >
                    Start Test →
                  </button>
                </div>
              </>
            )}

            {testStarted && !testFinished && (
              <div className="coding-test">
                <div className="test-top">
                  <div>
                    <span>
                      {selectedCompany} Placement Test
                    </span>

                    <h2>
                      Question {testIndex + 1} /{" "}
                      {currentQuestions.length}
                    </h2>
                  </div>

                  <div className="progress-box">
                    <div
                      className="progress-bar"
                      style={{
                        width: `${
                          ((testIndex + 1) /
                            currentQuestions.length) *
                          100
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>

                <div className="question-card">
                  <div className="question-number">
                    QUESTION {testIndex + 1}
                  </div>

                  <h2>
                    {currentQuestions[testIndex].q}
                  </h2>

                  <div className="options">
                    {currentQuestions[
                      testIndex
                    ].options.map((option, index) => (
                      <button
                        key={option}
                        className={
                          answers[testIndex] === index
                            ? "option selected"
                            : "option"
                        }
                        onClick={() =>
                          selectAnswer(index)
                        }
                      >
                        <span className="option-letter">
                          {String.fromCharCode(
                            65 + index
                          )}
                        </span>

                        {option}
                      </button>
                    ))}
                  </div>

                  <div className="question-footer">
                    <span>
                      Topic:{" "}
                      <strong>
                        {
                          currentQuestions[testIndex]
                            .topic
                        }
                      </strong>
                    </span>

                    <button
                      className="primary-btn"
                      onClick={nextQuestion}
                    >
                      {testIndex ===
                      currentQuestions.length - 1
                        ? "Submit Test"
                        : "Next Question →"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {testFinished && (
              <div className="result-card">
                <div className="score-circle">
                  {score}
                  <small>/10</small>
                </div>

                <h2>
                  Test Completed 🎉
                </h2>

                <p>
                  You scored{" "}
                  <strong>
                    {score}/10
                  </strong>{" "}
                  in the {selectedCompany} test.
                </p>

                <div className="score-message">
                  {score >= 8
                    ? "🔥 Excellent! You are placement ready."
                    : score >= 5
                    ? "👍 Good attempt. Improve the recommended topics."
                    : "📚 Keep practicing. Focus on your weak topics."}
                </div>

                <div className="recommendation">
                  <h3>
                    🎯 Recommended Topics
                  </h3>

                  <p>
                    Based on the questions you got
                    wrong, revise these topics:
                  </p>

                  <div className="recommendation-tags">
                    {[
                      ...new Set(
                        currentQuestions
                          .map((q, index) =>
                            answers[index] !==
                            q.answer
                              ? q.topic
                              : null
                          )
                          .filter(Boolean)
                      ),
                    ].map((topic) => (
                      <span key={topic}>
                        {topic}
                      </span>
                    ))}

                    {score === 10 && (
                      <span className="perfect">
                        Perfect Score! 🚀
                      </span>
                    )}
                  </div>
                </div>

                <button
                  className="primary-btn"
                  onClick={restartTest}
                >
                  Take Test Again
                </button>
              </div>
            )}
          </section>
        )}

        {/* ===================================================
            JOBS
        =================================================== */}

        {active === "jobs" && (
          <section>
            <div className="page-intro">
              <div>
                <h2>
                  💼 Jobs & Internships
                </h2>

                <p>
                  Discover opportunities matching your
                  skills.
                </p>
              </div>

              <div className="small-search">
                <input
                  value={searchJob}
                  onChange={(e) =>
                    setSearchJob(e.target.value)
                  }
                  placeholder="Search jobs..."
                />
              </div>
            </div>

            <div className="job-list">
              {jobs
                .filter(
                  (job) =>
                    job.title
                      .toLowerCase()
                      .includes(
                        searchJob.toLowerCase()
                      ) ||
                    job.company
                      .toLowerCase()
                      .includes(
                        searchJob.toLowerCase()
                      )
                )
                .map((job) => (
                  <div
                    className="job-card"
                    key={job.title}
                  >
                    <div className="company-logo">
                      {job.company.charAt(0)}
                    </div>

                    <div className="job-main">
                      <h3>{job.title}</h3>

                      <p>
                        {job.company} •{" "}
                        {job.location}
                      </p>

                      <div className="tags">
                        {job.skills.map((skill) => (
                          <span key={skill}>
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="job-right">
                      <span className="job-type">
                        {job.type}
                      </span>

                      <button
                        className="primary-btn"
                        onClick={() => setActiveModal(`Job Application: ${job.title}`)}
                      >
                        Apply Now
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </section>
        )}

        {/* ===================================================
            FREELANCING
        =================================================== */}

        {active === "freelance" && (
          <section>
            <div className="page-intro">
              <div>
                <h2>🤝 Freelancing</h2>

                <p>
                  Find projects and start earning with
                  your skills.
                </p>
              </div>

              <button
                className="primary-btn"
                onClick={() => setActiveModal("Create Freelancer Profile")}
              >
                Create Profile
              </button>
            </div>

            <div className="freelance-grid">
              {freelancing.map((gig) => (
                <div
                  className="gig-card"
                  key={gig.title}
                >
                  <div className="gig-icon">
                    💻
                  </div>

                  <h3>{gig.title}</h3>

                  <p>
                    Client: {gig.client}
                  </p>

                  <div className="tags">
                    {gig.skills.map((skill) => (
                      <span key={skill}>
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="gig-bottom">
                    <strong>
                      {gig.budget}
                    </strong>

                    <button
                      className="primary-btn"
                      onClick={() => setActiveModal(`Gig Details: ${gig.title}`)}
                    >
                      View Gig
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ===================================================
            RECRUITER
        =================================================== */}

        {active === "recruiter" && (
          <section>
            <div className="recruiter-hero">
              <div>
                <span className="result-label">
                  FOR COMPANIES
                </span>

                <h2>
                  🧑‍💼 Recruiter Portal
                </h2>

                <p>
                  Find skilled students, shortlist
                  candidates and conduct interviews from
                  one platform.
                </p>

                <button
                  className="primary-btn"
                  onClick={() => setActiveModal("Create Recruiter Account")}
                >
                  Create Recruiter Account
                </button>
              </div>

              <div className="recruiter-art">
                👨‍💻
              </div>
            </div>

            <div className="recruiter-grid">
              <div className="recruiter-card">
                <span>👥</span>
                <h3>Student Pool</h3>
                <strong>12,540+</strong>
                <p>Students registered</p>
              </div>

              <div className="recruiter-card">
                <span>📄</span>
                <h3>Applications</h3>
                <strong>1,240</strong>
                <p>Applications received</p>
              </div>

              <div className="recruiter-card">
                <span>🎯</span>
                <h3>Shortlisted</h3>
                <strong>324</strong>
                <p>Students shortlisted</p>
              </div>

              <div className="recruiter-card">
                <span>🎤</span>
                <h3>Interviews</h3>
                <strong>86</strong>
                <p>Interviews scheduled</p>
              </div>
            </div>
          </section>
        )}

        <footer>
          <span>
            StudentOneStop © 2026
          </span>

          <span>
            One platform. Every opportunity.
          </span>
        </footer>
      </main>

      {/* =====================================================
          HACKATHON - PAST WINNERS MODAL
      ===================================================== */}

      {winnerHackathon && (
        <div
          className="winners-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeHackathonWinners();
            }
          }}
        >
          <div className="winners-modal">
            <div className="winners-modal-header">
              <div>
                <span className="winners-label">
                  🏆 {winnerHackathon.name.toUpperCase()}
                </span>

                <h2>Past Winning Teams</h2>

                <p>
                  Study previous winners, their problem statements
                  and how they approached their solutions.
                </p>
              </div>

              <button
                type="button"
                className="winners-close-btn"
                onClick={closeHackathonWinners}
              >
                ✕
              </button>
            </div>

            <div className="winners-list">
              {(hackathonWinners[winnerHackathon.id] || []).map(
                (winner, index) => {
                  const winnerKey =
                    `${winner.year}-${winner.teamName}-${index}`;

                  const isOpen =
                    expandedWinner === winnerKey;

                  return (
                    <article
                      className="winner-row"
                      key={winnerKey}
                    >
                      <div className="winner-row-top">
                        <div className="winner-year-badge">
                          {winner.year}
                        </div>

                        <div className="winner-main-info">
                          <span className="winner-tag">
                            🥇 WINNING TEAM
                          </span>

                          <h3>{winner.teamName}</h3>

                          {winner.leaderName && (
                            <p className="winner-meta">
                              Team Leader: {winner.leaderName}
                            </p>
                          )}

                          {winner.college && (
                            <p className="winner-meta">
                              {winner.college}
                              {winner.city
                                ? ` • ${winner.city}`
                                : ""}
                              {winner.state
                                ? ` • ${winner.state}`
                                : ""}
                            </p>
                          )}

                          {winner.organization && (
                            <p className="winner-meta">
                              {winner.organization}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="winner-section">
                        <small>PROBLEM STATEMENT</small>

                        <h4>{winner.title}</h4>

                        {winner.problemStatementId && (
                          <span className="ps-id">
                            PS ID: {winner.problemStatementId}
                          </span>
                        )}

                        <p>{winner.problemStatement}</p>
                      </div>

                      <div className="winner-profile-actions">
                        {winner.linkedin ? (
                          <a
                            className="winner-link-btn"
                            href={winner.linkedin}
                            target="_blank"
                            rel="noreferrer"
                          >
                            🔗 LinkedIn
                          </a>
                        ) : (
                          <button
                            type="button"
                            className="winner-link-btn"
                            disabled
                          >
                            🔗 LinkedIn — Not Available
                          </button>
                        )}

                        {winner.github ? (
                          <a
                            className="winner-link-btn"
                            href={winner.github}
                            target="_blank"
                            rel="noreferrer"
                          >
                            💻 GitHub
                          </a>
                        ) : (
                          <button
                            type="button"
                            className="winner-link-btn"
                            disabled
                          >
                            💻 GitHub — Not Available
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        className="view-solution-btn"
                        onClick={() =>
                          toggleWinner(winnerKey)
                        }
                      >
                        {isOpen
                          ? "Hide Solution Details ▲"
                          : "View Solution Details ▼"}
                      </button>

                      {isOpen && (
                        <div className="winner-solution-panel">
                          <span>
                            💡 SOLUTION OVERVIEW
                          </span>

                          <p>
                            {winner.solutionSummary}
                          </p>
                        </div>
                      )}
                    </article>
                  );
                }
              )}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================
          HACKATHON REGISTRATION MODAL
      ===================================================== */}

      {showForm && (
        <div
          className="modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              closeForm();
            }
          }}
        >
          <div className="registration-modal">
            {!formSuccess ? (
              <>
                {/* MODAL HEADER */}

                <div className="modal-header">
                  <div>
                    <small>
                      {formType === "join"
                        ? "JOIN TEAM"
                        : "CREATE TEAM"}
                    </small>

                    <h2>
                      {formType === "join"
                        ? "Join Hackathon Team"
                        : "Create Your Team"}
                    </h2>

                    <p>
                      {selectedHackathon?.name}
                    </p>

                    <span className="modal-organizer">
                      {selectedHackathon?.organizer}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="close-btn"
                    onClick={closeForm}
                  >
                    ✕
                  </button>
                </div>

                {/* FORM */}

                <form
                  className="registration-form"
                  onSubmit={submitHackathonForm}
                  noValidate
                >
                  <h3>
                    👤 Personal Information
                  </h3>

                  <div className="form-grid">
                    <FormInput
                      label="Full Name"
                      name="name"
                      value={form.name}
                      onChange={handleFormChange}
                      error={formErrors.name}
                      placeholder="Enter your full name"
                    />

                    <FormInput
                      label="Email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleFormChange}
                      error={formErrors.email}
                      placeholder="example@gmail.com"
                    />

                    <FormInput
                      label="Phone Number"
                      name="phone"
                      value={form.phone}
                      onChange={handleFormChange}
                      error={formErrors.phone}
                      placeholder="10 digit mobile number"
                      maxLength={10}
                    />

                    <FormInput
                      label="College / University"
                      name="college"
                      value={form.college}
                      onChange={handleFormChange}
                      error={formErrors.college}
                      placeholder="Enter college name"
                    />

                    <FormSelect
                      label="Branch"
                      name="branch"
                      value={form.branch}
                      onChange={handleFormChange}
                      error={formErrors.branch}
                      options={[
                        "Computer Science",
                        "Information Technology",
                        "Electronics",
                        "Electrical",
                        "Mechanical",
                        "Civil",
                        "AI & Data Science",
                        "Other",
                      ]}
                    />

                    <FormSelect
                      label="Current Year"
                      name="year"
                      value={form.year}
                      onChange={handleFormChange}
                      error={formErrors.year}
                      options={[
                        "1st Year",
                        "2nd Year",
                        "3rd Year",
                        "4th Year",
                        "Graduate",
                      ]}
                    />
                  </div>

                  <h3>
                    👥 Team Information
                  </h3>

                  <div className="form-grid">
                    <FormInput
                      label={
                        formType === "create"
                          ? "Team Name"
                          : "Team Name to Join"
                      }
                      name="teamName"
                      value={form.teamName}
                      onChange={handleFormChange}
                      error={formErrors.teamName}
                      placeholder="Enter team name"
                    />

                    <FormSelect
                      label="Team Size"
                      name="teamSize"
                      value={form.teamSize}
                      onChange={handleFormChange}
                      error={formErrors.teamSize}
                      options={[
                        "1 Member",
                        "2 Members",
                        "3 Members",
                        "4 Members",
                        "5 Members",
                        "6 Members",
                      ]}
                    />

                    <FormSelect
                      label="Your Role"
                      name="role"
                      value={form.role}
                      onChange={handleFormChange}
                      error={formErrors.role}
                      options={[
                        "Team Leader",
                        "Frontend Developer",
                        "Backend Developer",
                        "Full Stack Developer",
                        "AI / ML Engineer",
                        "Data Analyst",
                        "UI / UX Designer",
                        "DevOps Engineer",
                        "Other",
                      ]}
                    />

                    <FormInput
                      label="Skills"
                      name="skills"
                      value={form.skills}
                      onChange={handleFormChange}
                      error={formErrors.skills}
                      placeholder="React, Python, ML..."
                    />
                  </div>

                  <h3>
                    🔗 Developer Profiles
                  </h3>

                  <div className="form-grid">
                    <FormInput
                      label="GitHub Profile"
                      name="github"
                      value={form.github}
                      onChange={handleFormChange}
                      error={formErrors.github}
                      placeholder="https://github.com/username"
                    />

                    <FormInput
                      label="LinkedIn Profile"
                      name="linkedin"
                      value={form.linkedin}
                      onChange={handleFormChange}
                      error={formErrors.linkedin}
                      placeholder="https://linkedin.com/in/username"
                    />
                  </div>

                  {/* FORM FOOTER */}

                  <div className="form-footer">
                    <button
                      type="button"
                      className="cancel-btn"
                      onClick={closeForm}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="submit-btn"
                    >
                      {formType === "join"
                        ? "✓ Confirm & Join Team"
                        : "🚀 Create Team"}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              /* SUCCESS SCREEN */

              <div className="success-screen">
                <div className="success-icon">
                  ✓
                </div>

                <h2>
                  Registration Successful!
                </h2>

                <p>
                  Your request for{" "}
                  <strong>
                    {selectedHackathon?.name}
                  </strong>{" "}
                  has been submitted successfully.
                </p>

                <div className="success-details">
                  <div>
                    <small>Name</small>
                    <strong>
                      {form.name}
                    </strong>
                  </div>

                  <div>
                    <small>Email</small>
                    <strong>
                      {form.email}
                    </strong>
                  </div>

                  <div>
                    <small>Team</small>
                    <strong>
                      {form.teamName}
                    </strong>
                  </div>

                  <div>
                    <small>Role</small>
                    <strong>
                      {form.role}
                    </strong>
                  </div>
                </div>

                <div className="success-message">
                  🎉 Your hackathon registration has
                  been saved successfully.
                </div>

                <button
                  className="success-close"
                  onClick={closeForm}
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================
          DYNAMIC MODALS
      ===================================================== */}
      {/* PROFILE MODAL */}
      {showProfile && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowProfile(false); }}>
          <div className="registration-modal" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>User Profile</h2>
              <button className="close-btn" onClick={() => setShowProfile(false)}>×</button>
            </div>
            <div className="modal-body" style={{ color: '#111827', padding: '1.5rem' }}>
              <form onSubmit={handleProfileSave}>
                <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                  <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#4F46E5', color: 'white', fontSize: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                    {user.name ? user.name[0].toUpperCase() : 'U'}
                  </div>
                  <h3 style={{ margin: 0, color: '#111827' }}>{user.name}</h3>
                  <p style={{ margin: '0.25rem 0 0 0', color: '#6B7280' }}>ID: {user.email}</p>
                </div>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label>Profile Name</label>
                  <input type="text" value={userProfile.name} onChange={e => setUserProfile({...userProfile, name: e.target.value})} style={{ width: '100%', padding: '0.8rem', border: '1px solid #ddd', borderRadius: '8px', color: '#111827', backgroundColor: '#FFFFFF', boxSizing: 'border-box' }} placeholder="Your full name" />
                </div>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label>Email Address</label>
                  <input type="email" value={userProfile.email} onChange={e => setUserProfile({...userProfile, email: e.target.value})} style={{ width: '100%', padding: '0.8rem', border: '1px solid #ddd', borderRadius: '8px', color: '#111827', backgroundColor: '#FFFFFF', boxSizing: 'border-box' }} placeholder="you@example.com" />
                  <small style={{ display: 'block', marginTop: '0.4rem', color: '#6B7280' }}>This updates the email used to sign in.</small>
                </div>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label>Age</label>
                  <input type="number" value={userProfile.age} onChange={e => setUserProfile({...userProfile, age: e.target.value})} style={{ width: '100%', padding: '0.8rem', border: '1px solid #ddd', borderRadius: '8px', color: '#111827', backgroundColor: '#FFFFFF' }} placeholder="e.g. 21" />
                </div>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label>College Name</label>
                  <input type="text" value={userProfile.college} onChange={e => setUserProfile({...userProfile, college: e.target.value})} style={{ width: '100%', padding: '0.8rem', border: '1px solid #ddd', borderRadius: '8px', color: '#111827', backgroundColor: '#FFFFFF' }} placeholder="e.g. IIT Bombay" />
                </div>
                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label>Year of Study</label>
                  <select value={userProfile.year} onChange={e => setUserProfile({...userProfile, year: e.target.value})} style={{ width: '100%', padding: '0.8rem', border: '1px solid #ddd', borderRadius: '8px', color: '#111827', backgroundColor: '#FFFFFF' }}>
                    <option value="">Select Year</option>
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>

                {myRegistrations.length > 0 && (
                  <div style={{ marginBottom: '1.5rem', background: '#F3F4F6', padding: '1rem', borderRadius: '8px' }}>
                    <h4 style={{ margin: '0 0 1rem 0', color: '#374151', fontSize: '0.9rem' }}>My Registrations</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {myRegistrations.map((reg, idx) => (
                        <div key={idx} style={{ background: '#FFFFFF', padding: '0.75rem', borderRadius: '6px', border: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <strong style={{ display: 'block', color: '#111827', fontSize: '0.9rem' }}>{reg.hackathon}</strong>
                            <small style={{ color: '#6B7280' }}>Team: {reg.teamName}</small>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <span style={{ display: 'inline-block', background: '#E0E7FF', color: '#4F46E5', padding: '0.1rem 0.5rem', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold' }}>T: {reg.tableNumber || 'Pending'}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="form-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button type="button" onClick={logout} style={{ background: 'transparent', color: '#EF4444', border: '1px solid #EF4444', padding: '0.6rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Logout</button>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button type="button" className="cancel-btn" onClick={() => setShowProfile(false)}>Cancel</button>
                    <button type="submit" className="submit-btn" style={{ background: '#4F46E5', color: 'white', border: 'none', padding: '0.6rem 1.5rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Save Profile</button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ISSUE REPORT MODAL */}
      {showIssueModal && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowIssueModal(false); }}>
          <div className="registration-modal" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>Report an Issue</h2>
              <button className="close-btn" onClick={() => setShowIssueModal(false)}>×</button>
            </div>
            <div className="modal-body" style={{ color: '#111827', padding: '1.5rem' }}>
              <form onSubmit={handleReportIssue}>
                <div style={{ marginBottom: '1rem', padding: '1rem', background: '#F3F4F6', borderRadius: '8px' }}>
                  <strong>Hackathon:</strong> {issueHackathon?.name}
                </div>
                
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label>Type of Issue</label>
                  <select required value={issueForm.issueType} onChange={e => setIssueForm({...issueForm, issueType: e.target.value})} style={{ width: '100%', padding: '0.8rem', border: '1px solid #ddd', borderRadius: '8px', color: '#111827', backgroundColor: '#FFFFFF' }}>
                    <option value="Extension board not working">Extension board not working</option>
                    <option value="Internet not working">Internet not working</option>
                    <option value="Food Coupon Issue">Food Coupon Issue</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label>Description</label>
                  <textarea required value={issueForm.description} onChange={e => setIssueForm({...issueForm, description: e.target.value})} rows="4" style={{ width: '100%', padding: '0.8rem', border: '1px solid #ddd', borderRadius: '8px', fontFamily: 'inherit', color: '#111827', backgroundColor: '#FFFFFF' }} placeholder="Please describe the issue in detail..."></textarea>
                </div>
                
                <div className="form-footer">
                  <button type="button" className="cancel-btn" onClick={() => setShowIssueModal(false)}>Cancel</button>
                  <button type="submit" className="submit-btn" style={{ background: '#EF4444', color: 'white', border: 'none', padding: '0.8rem 1.5rem', borderRadius: '8px', cursor: 'pointer' }}>Submit Report</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {activeModal && (
        <div
          className="modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setActiveModal(null);
            }
          }}
        >
          <div className="registration-modal">
            {activeModal === "notifications" && (
              <>
                <div className="modal-header">
                  <div>
                    <small>UPDATES</small>
                    <h2>Notifications</h2>
                  </div>
                  <button type="button" className="close-btn" onClick={() => setActiveModal(null)}>✕</button>
                </div>
                <div style={{ padding: "1.5rem" }}>
                  <div style={{ padding: "1rem", borderBottom: "1px solid #eee" }}>
                    <strong>🚀 Welcome to StudentOneStop!</strong>
                    <p style={{ margin: "0.5rem 0 0", color: "#666", fontSize: "0.9rem" }}>Complete your profile to get personalized job recommendations.</p>
                  </div>
                  <div style={{ padding: "1rem", borderBottom: "1px solid #eee" }}>
                    <strong>🏆 New Hackathon Added</strong>
                    <p style={{ margin: "0.5rem 0 0", color: "#666", fontSize: "0.9rem" }}>Smart India Hackathon registrations are now open.</p>
                  </div>
                  <div style={{ padding: "1rem" }}>
                    <strong>💼 Application Viewed</strong>
                    <p style={{ margin: "0.5rem 0 0", color: "#666", fontSize: "0.9rem" }}>Your application for Frontend Developer at Google was viewed.</p>
                  </div>
                </div>
              </>
            )}

            {activeModal.startsWith("Job Application") && (
              <>
                <div className="modal-header">
                  <div>
                    <small>JOB APPLICATION</small>
                    <h2>{activeModal.split(": ")[1]}</h2>
                  </div>
                  <button type="button" className="close-btn" onClick={() => setActiveModal(null)}>✕</button>
                </div>
                <form className="registration-form" onSubmit={(e) => { e.preventDefault(); setActiveModal(null); }}>
                  <div className="form-grid">
                    <FormInput label="Full Name" name="name" placeholder="John Doe" />
                    <FormInput label="Email Address" name="email" type="email" placeholder="john@example.com" />
                    <FormInput label="Resume Link" name="resume" placeholder="Google Drive or Portfolio Link" />
                    <FormInput label="LinkedIn Profile" name="linkedin" placeholder="https://linkedin.com/in/username" />
                  </div>
                  <div className="form-group" style={{ marginTop: "1rem" }}>
                    <label>Cover Letter</label>
                    <textarea placeholder="Why are you a good fit for this role?" rows="4" style={{ width: "100%", padding: "0.8rem", border: "1px solid #ddd", borderRadius: "8px", fontFamily: "inherit", color: "#111827", backgroundColor: "#FFFFFF" }}></textarea>
                  </div>
                  <div className="form-footer">
                    <button type="button" className="cancel-btn" onClick={() => setActiveModal(null)}>Cancel</button>
                    <button type="submit" className="submit-btn">Submit Application</button>
                  </div>
                </form>
              </>
            )}

            {activeModal === "Create Freelancer Profile" && (
              <>
                <div className="modal-header">
                  <div>
                    <small>FREELANCING</small>
                    <h2>Create Freelancer Profile</h2>
                  </div>
                  <button type="button" className="close-btn" onClick={() => setActiveModal(null)}>✕</button>
                </div>
                <form className="registration-form" onSubmit={(e) => { e.preventDefault(); setActiveModal(null); }}>
                  <div className="form-grid">
                    <FormInput label="Professional Title" name="title" placeholder="e.g. Full Stack Developer" />
                    <FormInput label="Hourly Rate (₹)" name="rate" placeholder="e.g. 500" />
                    <FormInput label="Primary Skill" name="skill1" placeholder="e.g. React" />
                    <FormInput label="Secondary Skill" name="skill2" placeholder="e.g. Node.js" />
                  </div>
                  <div className="form-group" style={{ marginTop: "1rem" }}>
                    <label>Bio</label>
                    <textarea placeholder="Tell clients about your expertise..." rows="3" style={{ width: "100%", padding: "0.8rem", border: "1px solid #ddd", borderRadius: "8px", fontFamily: "inherit", color: "#111827", backgroundColor: "#FFFFFF" }}></textarea>
                  </div>
                  <div className="form-footer">
                    <button type="button" className="cancel-btn" onClick={() => setActiveModal(null)}>Cancel</button>
                    <button type="submit" className="submit-btn">Create Profile</button>
                  </div>
                </form>
              </>
            )}

            {activeModal === "Create Recruiter Account" && (
              <>
                <div className="modal-header">
                  <div>
                    <small>FOR COMPANIES</small>
                    <h2>Create Recruiter Account</h2>
                  </div>
                  <button type="button" className="close-btn" onClick={() => setActiveModal(null)}>✕</button>
                </div>
                <form className="registration-form" onSubmit={(e) => { e.preventDefault(); setActiveModal(null); }}>
                  <div className="form-grid">
                    <FormInput label="Company Name" name="company" placeholder="e.g. TechCorp" />
                    <FormInput label="Company Website" name="website" placeholder="https://techcorp.com" />
                    <FormInput label="HR Name" name="hrName" placeholder="John Doe" />
                    <FormInput label="Official Email" name="email" type="email" placeholder="hr@techcorp.com" />
                  </div>
                  <div className="form-footer">
                    <button type="button" className="cancel-btn" onClick={() => setActiveModal(null)}>Cancel</button>
                    <button type="submit" className="submit-btn">Register Company</button>
                  </div>
                </form>
              </>
            )}

            {activeModal.startsWith("Gig Details") && (
              <>
                <div className="modal-header">
                  <div>
                    <small>FREELANCE GIG</small>
                    <h2>{activeModal.split(": ")[1]}</h2>
                  </div>
                  <button type="button" className="close-btn" onClick={() => setActiveModal(null)}>✕</button>
                </div>
                <div style={{ padding: "2rem" }}>
                  <p><strong>Description:</strong> We are looking for a talented freelancer to help us build this project. Must have strong communication skills and deliver within the deadline.</p>
                  <p style={{ marginTop: "1rem" }}><strong>Requirements:</strong> Experience with required tech stack, previous portfolio, and daily updates.</p>
                  
                  <form onSubmit={(e) => { e.preventDefault(); setActiveModal(null); }} style={{ marginTop: "2rem" }}>
                    <div className="form-group">
                      <label>Your Proposal</label>
                      <textarea placeholder="Why should the client hire you for this gig?" rows="4" style={{ width: "100%", padding: "0.8rem", border: "1px solid #ddd", borderRadius: "8px", fontFamily: "inherit", color: "#111827", backgroundColor: "#FFFFFF" }}></textarea>
                    </div>
                    <div className="form-footer" style={{ marginTop: "1rem" }}>
                      <button type="button" className="cancel-btn" onClick={() => setActiveModal(null)}>Cancel</button>
                      <button type="submit" className="submit-btn">Send Proposal</button>
                    </div>
                  </form>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
    )}
    </>
  );
}

/* =========================================================
   MODULE CARD
========================================================= */

function ModuleCard({
  icon,
  title,
  text,
  onClick,
}) {
  return (
    <button
      className="module-card"
      onClick={onClick}
    >
      <div className="module-icon">
        {icon}
      </div>

      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>

      <span className="arrow">→</span>
    </button>
  );
}

/* =========================================================
   FORM INPUT
========================================================= */

function FormInput({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  placeholder,
  maxLength,
}) {
  return (
    <div className="form-group">
      <label>
        {label}
        <span>*</span>
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        maxLength={maxLength}
        className={error ? "error" : ""}
      />

      {error && (
        <small className="error-text">
          ⚠ {error}
        </small>
      )}
    </div>
  );
}

/* =========================================================
   FORM SELECT
========================================================= */

function FormSelect({
  label,
  name,
  value,
  onChange,
  error,
  options,
}) {
  return (
    <div className="form-group">
      <label>
        {label}
        <span>*</span>
      </label>

      <select
        name={name}
        value={value}
        onChange={onChange}
        className={error ? "error" : ""}
      >
        <option value="">
          Select {label}
        </option>

        {options.map((option) => (
          <option
            key={option}
            value={option}
          >
            {option}
          </option>
        ))}
      </select>

      {error && (
        <small className="error-text">
          ⚠ {error}
        </small>
      )}
    </div>
  );
}

export default App;
