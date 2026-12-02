import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const demoPassword = process.env.DEMO_PASSWORD ?? "OddJobsDemo2026!";

if (!url || !serviceKey) {
  throw new Error(
    "NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.",
  );
}

const admin = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const ago = (hours) =>
  new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
const inDays = (days) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

const j = (n) => `10000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const a = (n) => `20000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const g = (n) => `30000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const c = (n) => `40000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const m = (n) => `50000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const r = (n) => `60000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const v = (n) => `70000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const d = (n) => `80000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const p = (n) => `90000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

const avatars = {
  mika: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80",
  paolo: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80",
  kape: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=200&auto=format&fit=crop&q=80",
  maria: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80",
  admin: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&auto=format&fit=crop&q=80",
  andrea: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80",
  josh: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80",
  cafe: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=200&auto=format&fit=crop&q=80",
};

const demoUsers = [
  {
    key: "student",
    email: "demo.student@oddjobs.test",
    display_name: "Mika Santos",
    handle: "demo-student",
    role: "student",
    avatar_url: avatars.mika,
    bio: "BS Computer Applications student at MSU-IIT. Available for tutoring, tech support, and design work around Tibanga.",
    university: "MSU-IIT",
    course: "BS Computer Applications",
    year_level: "3rd Year",
    barangay: "Tibanga",
    skills: ["Tutoring", "Calculus", "Tech Support", "Figma"],
    is_admin: false,
    verification_status: "verified",
    verification_kind: "student_id",
    rating_avg: 5,
    rating_count: 1,
    completed_jobs: 1,
  },
  {
    key: "student2",
    email: "demo.student2@oddjobs.test",
    display_name: "Andrea Mae",
    handle: "demo-andrea",
    role: "student",
    avatar_url: avatars.andrea,
    bio: "Information Technology student who takes on pubmat, layout, and event support gigs.",
    university: "MSU-IIT",
    course: "BS Information Technology",
    year_level: "2nd Year",
    barangay: "Santiago",
    skills: ["Canva", "Figma", "Events", "Ushering"],
    is_admin: false,
    verification_status: "pending",
    verification_kind: "student_id",
    rating_avg: 0,
    rating_count: 0,
    completed_jobs: 0,
  },
  {
    key: "freelancer",
    email: "demo.freelancer@oddjobs.test",
    display_name: "Paolo Reyes",
    handle: "demo-paolo",
    role: "freelancer",
    avatar_url: avatars.paolo,
    bio: "Iligan-based cleaner and handyman. Deep cleaning, move-out help, and small repairs.",
    barangay: "Hinaplanon",
    skills: ["Cleaning", "Home Help", "Repairs", "Errands"],
    is_admin: false,
    verification_status: "unverified",
    verification_kind: "none",
    rating_avg: 0,
    rating_count: 0,
    completed_jobs: 1,
  },
  {
    key: "household",
    email: "demo.household@oddjobs.test",
    display_name: "Maria Dela Cruz",
    handle: "demo-maria",
    role: "household",
    avatar_url: avatars.maria,
    bio: "Working parent in Hinaplanon. Posts cleaning, errands, and tutoring jobs for the family.",
    barangay: "Hinaplanon",
    skills: [],
    is_admin: false,
    verification_status: "unverified",
    verification_kind: "none",
    rating_avg: 5,
    rating_count: 1,
    completed_jobs: 0,
  },
  {
    key: "business",
    email: "demo.business@oddjobs.test",
    display_name: "Kape sa Tibanga",
    handle: "kape-sa-tibanga",
    role: "business",
    avatar_url: avatars.kape,
    bio: "Neighborhood coffee shop in Tibanga. Hires students for weekend counter help, design, and small tech jobs.",
    barangay: "Tibanga",
    skills: [],
    is_admin: false,
    verification_status: "pending",
    verification_kind: "business_permit",
    rating_avg: 0,
    rating_count: 0,
    completed_jobs: 0,
  },
  {
    key: "cafe",
    email: "demo.cafe@oddjobs.test",
    display_name: "Cafe Iligan",
    handle: "cafe-iligan",
    role: "business",
    avatar_url: avatars.cafe,
    bio: "A small cafe in Poblacion looking for reliable event and creative help.",
    barangay: "Poblacion",
    skills: [],
    is_admin: false,
    verification_status: "verified",
    verification_kind: "business_permit",
    rating_avg: 0,
    rating_count: 0,
    completed_jobs: 0,
  },
  {
    key: "artisan",
    email: "demo.artisan@oddjobs.test",
    display_name: "Joshua Alcantara",
    handle: "demo-joshua",
    role: "freelancer",
    avatar_url: avatars.josh,
    bio: "Freelance designer and video editor. Posters, pubmats, and short social videos.",
    barangay: "Poblacion",
    skills: ["Graphic Design", "Video Editing", "Figma", "Premiere"],
    is_admin: false,
    verification_status: "unverified",
    verification_kind: "none",
    rating_avg: 0,
    rating_count: 0,
    completed_jobs: 0,
  },
  {
    key: "admin",
    email: "demo.admin@oddjobs.test",
    display_name: "OddJobs Moderator",
    handle: "demo-moderator",
    role: "student",
    avatar_url: avatars.admin,
    bio: "OddJobs demo moderator. Reviews verification requests, disputes, and reports.",
    university: "MSU-IIT",
    barangay: "Tibanga",
    skills: ["Moderation"],
    is_admin: true,
    verification_status: "verified",
    verification_kind: "none",
    rating_avg: 0,
    rating_count: 0,
    completed_jobs: 0,
  },
];

async function ensureUser(user) {
  const metadata = {
    display_name: user.display_name,
    role: user.role,
  };

  const { data, error } = await admin.auth.admin.createUser({
    email: user.email,
    password: demoPassword,
    email_confirm: true,
    user_metadata: metadata,
  });

  if (!error) {
    return data.user;
  }

  const { data: list, error: listError } = await admin.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });

  if (listError) {
    throw listError;
  }

  const existing = list.users.find(
    (candidate) => candidate.email?.toLowerCase() === user.email.toLowerCase(),
  );

  if (!existing) {
    throw error;
  }

  await admin.auth.admin.updateUserById(existing.id, {
    password: demoPassword,
    email_confirm: true,
    user_metadata: metadata,
  });

  return existing;
}

async function upsert(table, rows, onConflict) {
  const { error } = await admin.from(table).upsert(rows, { onConflict });
  if (error) {
    throw new Error(`${table}: ${error.message}`);
  }
  console.log(`seeded ${table} (${Array.isArray(rows) ? rows.length : 1})`);
}

async function main() {
  console.log("Seeding OddJobs demo data. All content is synthetic.");

  const users = {};
  for (const user of demoUsers) {
    const authUser = await ensureUser(user);
    users[user.key] = { ...user, id: authUser.id };
  }

  await upsert(
    "profiles",
    Object.values(users).map((user) => ({
      id: user.id,
      handle: user.handle,
      display_name: user.display_name,
      role: user.role,
      avatar_url: user.avatar_url,
      bio: user.bio,
      university: user.university ?? null,
      course: user.course ?? null,
      year_level: user.year_level ?? null,
      barangay: user.barangay,
      city: "Iligan City",
      skills: user.skills,
      is_admin: user.is_admin,
      verification_status: user.verification_status,
      verification_kind: user.verification_kind,
      rating_avg: user.rating_avg,
      rating_count: user.rating_count,
      completed_jobs: user.completed_jobs,
    })),
    "id",
  );

  const jobs = [
    {
      id: j(1),
      requester_id: users.household.id,
      title: "Math Tutor (Calculus 1)",
      description:
        "Looking for an engineering or math student to tutor differential calculus for midterm exam prep. Two to three sessions a week at the MSU-IIT library.",
      category: "tutoring",
      job_type: "part_time",
      budget: 300,
      budget_unit: "session",
      barangay: "Tibanga",
      location_text: "MSU-IIT Library",
      schedule: "2 hrs / session",
      deadline: inDays(10),
      skills: ["Calculus", "Math", "Tutoring"],
      image_url:
        "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80",
      status: "open",
      created_at: ago(4),
    },
    {
      id: j(2),
      requester_id: users.household.id,
      title: "Deep Cleaning for Two-Bedroom Apartment",
      description:
        "Move-out cleaning for a two-bedroom unit: kitchen, bathroom, floors, windows, and balcony. Cleaning supplies are provided.",
      category: "cleaning",
      job_type: "gig",
      budget: 500,
      budget_unit: "day",
      barangay: "Hinaplanon",
      location_text: "Hinaplanon, near the barangay hall",
      schedule: "One day, 8 AM onwards",
      deadline: inDays(2),
      skills: ["Cleaning", "Home Help"],
      image_url:
        "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800&auto=format&fit=crop&q=80",
      status: "in_progress",
      created_at: ago(20),
    },
    {
      id: j(3),
      requester_id: users.cafe.id,
      title: "Event Assistant for Weekend Market",
      description:
        "Help with registration, crowd flow, and stall support at a weekend community market. Lunch and drinks included.",
      category: "events",
      job_type: "gig",
      budget: 350,
      budget_unit: "day",
      barangay: "Poblacion",
      location_text: "Poblacion plaza",
      schedule: "Saturday, 7 AM to 2 PM",
      deadline: inDays(6),
      skills: ["Events", "Ushering", "Customer Service"],
      image_url:
        "https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&auto=format&fit=crop&q=80",
      status: "open",
      created_at: ago(8),
    },
    {
      id: j(4),
      requester_id: users.business.id,
      title: "Laptop Setup and Data Transfer",
      description:
        "Set up two new laptops for the shop, move files from an old machine, and connect the receipt printer. Windows only.",
      category: "tech_support",
      job_type: "gig",
      budget: 400,
      budget_unit: "job",
      barangay: "Tibanga",
      location_text: "Kape sa Tibanga",
      schedule: "Flexible, before Friday",
      deadline: inDays(4),
      skills: ["Tech Support", "Windows", "Data Transfer"],
      image_url:
        "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&auto=format&fit=crop&q=80",
      status: "open",
      created_at: ago(5),
    },
    {
      id: j(5),
      requester_id: users.business.id,
      title: "Poster and Pubmat Design for Coffee Week",
      description:
        "Design one poster and three social media pubmats for Coffee Week. Brand colors and logo will be provided.",
      category: "creative",
      job_type: "gig",
      budget: 750,
      budget_unit: "job",
      barangay: "Tibanga",
      location_text: "Remote or Kape sa Tibanga",
      is_remote: true,
      schedule: "Flexible, 5 days",
      deadline: inDays(8),
      skills: ["Figma", "Canva", "Graphic Design"],
      image_url:
        "https://images.unsplash.com/photo-1542744094-3a31f272c490?w=800&auto=format&fit=crop&q=80",
      status: "open",
      created_at: ago(9),
    },
    {
      id: j(6),
      requester_id: users.cafe.id,
      title: "Small Website Landing Page",
      description:
        "Build a one-page website for the cafe with menu, hours, location, and a contact form. Next.js or plain HTML is fine.",
      category: "web_software",
      job_type: "gig",
      budget: 2500,
      budget_unit: "job",
      barangay: "Poblacion",
      location_text: "Remote",
      is_remote: true,
      schedule: "Two weeks",
      deadline: inDays(14),
      skills: ["Next.js", "Tailwind", "HTML"],
      image_url:
        "https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=800&auto=format&fit=crop&q=80",
      status: "open",
      created_at: ago(12),
    },
    {
      id: j(7),
      requester_id: users.household.id,
      title: "Aircon Cleaning Assist",
      description:
        "Assist a licensed technician with cleaning three split-type aircon units. Ladder work and lifting involved.",
      category: "repairs",
      job_type: "gig",
      budget: 600,
      budget_unit: "day",
      barangay: "Santiago",
      location_text: "Santiago, near the elementary school",
      schedule: "Sunday, 9 AM",
      deadline: inDays(3),
      skills: ["Repairs", "Cleaning", "Handyman"],
      image_url:
        "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80",
      status: "in_progress",
      created_at: ago(30),
    },
    {
      id: j(8),
      requester_id: users.household.id,
      title: "Grocery and Medicine Errand",
      description:
        "Pick up a grocery list and a prescription from the pharmacy. Reimbursement for purchases is separate from the fee.",
      category: "errands",
      job_type: "gig",
      budget: 250,
      budget_unit: "job",
      barangay: "Del Carmen",
      location_text: "Del Carmen market and pharmacy",
      schedule: "Tomorrow morning",
      deadline: inDays(1),
      skills: ["Errands", "Delivery"],
      image_url:
        "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop&q=80",
      status: "open",
      created_at: ago(2),
    },
    {
      id: j(9),
      requester_id: users.household.id,
      title: "Algebra Tutor for Grade 9",
      description:
        "Weekly algebra tutoring for a Grade 9 student. Patient explainer preferred; sessions can be at home or online.",
      category: "tutoring",
      job_type: "recurring",
      budget: 250,
      budget_unit: "hour",
      barangay: "Suarez",
      location_text: "Suarez or online",
      schedule: "Weekends, 1 hour",
      deadline: inDays(12),
      skills: ["Algebra", "Tutoring", "Math"],
      image_url:
        "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&auto=format&fit=crop&q=80",
      status: "open",
      created_at: ago(16),
    },
    {
      id: j(10),
      requester_id: users.business.id,
      title: "Weekend Cafe Counter Help",
      description:
        "Take orders, prepare simple drinks, and keep the counter clean during the weekend rush. Training provided.",
      category: "events",
      job_type: "part_time",
      budget: 450,
      budget_unit: "day",
      barangay: "Tibanga",
      location_text: "Kape sa Tibanga",
      schedule: "Saturday and Sunday, 10 AM to 4 PM",
      deadline: inDays(5),
      skills: ["Customer Service", "Food Service"],
      image_url:
        "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800&auto=format&fit=crop&q=80",
      status: "open",
      created_at: ago(7),
    },
    {
      id: j(11),
      requester_id: users.household.id,
      title: "Phone Screen Replacement",
      description:
        "Replace the screen on an older Android phone. Part is already purchased; labor only. Please confirm the model first.",
      category: "repairs",
      job_type: "gig",
      budget: 800,
      budget_unit: "job",
      barangay: "Tibanga",
      location_text: "Tibanga",
      schedule: "Flexible",
      deadline: inDays(7),
      skills: ["Phone Repair", "Repairs"],
      image_url:
        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80",
      status: "open",
      created_at: ago(11),
    },
    {
      id: j(12),
      requester_id: users.cafe.id,
      title: "Social Media Video Edit",
      description:
        "Edit three short vertical videos from raw cafe footage. Add captions and a simple branded end card.",
      category: "creative",
      job_type: "gig",
      budget: 1200,
      budget_unit: "job",
      barangay: "Poblacion",
      location_text: "Remote",
      is_remote: true,
      schedule: "One week",
      deadline: inDays(9),
      skills: ["Video Editing", "Premiere", "Captions"],
      image_url:
        "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&auto=format&fit=crop&q=80",
      status: "open",
      created_at: ago(14),
    },
    {
      id: j(13),
      requester_id: users.household.id,
      title: "Calculus Review Session",
      description:
        "One two-hour review session for a first-year calculus student before the midterm. Completed and reviewed by the family.",
      category: "tutoring",
      job_type: "gig",
      budget: 300,
      budget_unit: "session",
      barangay: "Tibanga",
      location_text: "MSU-IIT Library",
      schedule: "Two hours",
      deadline: inDays(-2),
      skills: ["Calculus", "Tutoring"],
      image_url:
        "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80",
      status: "completed",
      created_at: ago(72),
    },
  ];

  await upsert(
    "jobs",
    jobs.map((job) => ({ is_remote: false, ...job })),
    "id",
  );

  const applications = [
    {
      id: a(1),
      job_id: j(1),
      applicant_id: users.student.id,
      proposal:
        "I tutor Calculus 1 every semester and can meet at the library after class. I will bring practice sets and a short diagnostic quiz.",
      proposed_price: 300,
      estimated_time: "2 sessions / week",
      status: "pending",
      created_at: ago(3),
    },
    {
      id: a(2),
      job_id: j(1),
      applicant_id: users.student2.id,
      proposal:
        "I can help with the basics and exam review. My schedule is free on weekends.",
      proposed_price: 280,
      estimated_time: "Weekends",
      status: "pending",
      created_at: ago(2),
    },
    {
      id: a(3),
      job_id: j(2),
      applicant_id: users.freelancer.id,
      proposal:
        "I do move-out cleaning around Hinaplanon. I can bring a helper and finish the unit in one day.",
      proposed_price: 500,
      estimated_time: "1 day",
      status: "accepted",
      created_at: ago(18),
    },
    {
      id: a(4),
      job_id: j(3),
      applicant_id: users.student2.id,
      proposal:
        "I have ushering experience from campus events and can handle registration and crowd flow.",
      proposed_price: 350,
      estimated_time: "1 day",
      status: "pending",
      created_at: ago(6),
    },
    {
      id: a(5),
      job_id: j(4),
      applicant_id: users.student.id,
      proposal:
        "I can set up Windows laptops, migrate files, and connect the printer. I have done this for two campus orgs.",
      proposed_price: 400,
      estimated_time: "Same day",
      status: "pending",
      created_at: ago(4),
    },
    {
      id: a(6),
      job_id: j(5),
      applicant_id: users.artisan.id,
      proposal:
        "I can deliver a poster and three pubmats in five days. Portfolio available on request.",
      proposed_price: 750,
      estimated_time: "5 days",
      status: "pending",
      created_at: ago(7),
    },
    {
      id: a(7),
      job_id: j(7),
      applicant_id: users.freelancer.id,
      proposal:
        "I can assist with the aircon cleaning and handle the lifting. Available Sunday morning.",
      proposed_price: 600,
      estimated_time: "Half day",
      status: "accepted",
      created_at: ago(28),
    },
    {
      id: a(8),
      job_id: j(13),
      applicant_id: users.student.id,
      proposal:
        "I can run the two-hour review session and send a short summary sheet afterwards.",
      proposed_price: 300,
      estimated_time: "2 hours",
      status: "accepted",
      created_at: ago(70),
    },
  ];

  await upsert("applications", applications, "id");

  const agreements = [
    {
      id: g(1),
      job_id: j(13),
      requester_id: users.household.id,
      worker_id: users.student.id,
      agreed_price: 300,
      currency: "PHP",
      deadline: inDays(-2),
      deliverables: ["One two-hour calculus review session", "Summary sheet"],
      revision_terms: "One follow-up question by message within 3 days.",
      payment_method: "simulated",
      payment_status: "released_simulated",
      status: "completed",
      submission_url: "https://example.com/oddjobs/demo-review-sheet",
      submission_notes: "Session completed. Summary sheet shared with the family.",
      created_at: ago(70),
    },
    {
      id: g(2),
      job_id: j(2),
      requester_id: users.household.id,
      worker_id: users.freelancer.id,
      agreed_price: 500,
      currency: "PHP",
      deadline: inDays(2),
      deliverables: [
        "Deep clean kitchen and bathroom",
        "Vacuum and mop floors",
        "Clean windows and balcony",
      ],
      revision_terms: "One re-clean of any missed area within 24 hours.",
      payment_method: "simulated",
      payment_status: "pending",
      status: "active",
      created_at: ago(18),
    },
    {
      id: g(3),
      job_id: j(7),
      requester_id: users.household.id,
      worker_id: users.freelancer.id,
      agreed_price: 600,
      currency: "PHP",
      deadline: inDays(3),
      deliverables: ["Assist with three aircon units", "Clean up after the job"],
      revision_terms: "No revisions; labor-only job.",
      payment_method: "simulated",
      payment_status: "disputed",
      status: "disputed",
      created_at: ago(28),
    },
  ];

  await upsert("agreements", agreements, "id");

  const conversations = [
    {
      id: c(1),
      job_id: j(2),
      created_at: ago(18),
      last_message_at: ago(1),
    },
    {
      id: c(2),
      job_id: j(13),
      created_at: ago(70),
      last_message_at: ago(47),
    },
  ];

  await upsert("conversations", conversations, "id");

  await upsert(
    "conversation_participants",
    [
      { conversation_id: c(1), profile_id: users.household.id },
      { conversation_id: c(1), profile_id: users.freelancer.id },
      { conversation_id: c(2), profile_id: users.household.id },
      { conversation_id: c(2), profile_id: users.student.id },
    ],
    "conversation_id,profile_id",
  );

  const messages = [
    {
      id: m(1),
      conversation_id: c(1),
      sender_id: users.household.id,
      body: "Hi! The unit is on the second floor. I will leave the cleaning supplies by the door.",
      read_at: ago(2),
      created_at: ago(2),
    },
    {
      id: m(2),
      conversation_id: c(1),
      sender_id: users.freelancer.id,
      body: "Got it. I can be there at 9 AM with one helper. We should finish before 4 PM.",
      read_at: null,
      created_at: ago(1),
    },
    {
      id: m(3),
      conversation_id: c(2),
      sender_id: users.student.id,
      body: "Session done. I sent the review sheet and the practice set for the next exam.",
      read_at: ago(48),
      created_at: ago(48),
    },
    {
      id: m(4),
      conversation_id: c(2),
      sender_id: users.household.id,
      body: "Thank you! Marking it complete and leaving a review.",
      read_at: ago(47),
      created_at: ago(47),
    },
  ];

  await upsert("messages", messages, "id");

  const reviews = [
    {
      id: r(1),
      agreement_id: g(1),
      reviewer_id: users.household.id,
      reviewee_id: users.student.id,
      rating: 5,
      comment:
        "Mika was patient, prepared, and on time. The review sheet was a big help.",
      created_at: ago(46),
    },
    {
      id: r(2),
      agreement_id: g(1),
      reviewer_id: users.student.id,
      reviewee_id: users.household.id,
      rating: 5,
      comment: "Clear instructions and a smooth handoff. Thank you!",
      created_at: ago(45),
    },
  ];

  await upsert("reviews", reviews, "id");

  const verificationRequests = [
    {
      id: v(1),
      profile_id: users.student.id,
      kind: "student_id",
      id_number: "2023-01824",
      document_url: null,
      status: "approved",
      reviewed_by: users.admin.id,
      reviewed_at: ago(60),
      created_at: ago(72),
    },
    {
      id: v(2),
      profile_id: users.student2.id,
      kind: "student_id",
      id_number: "2024-00431",
      document_url: null,
      status: "pending",
      reviewed_by: null,
      reviewed_at: null,
      created_at: ago(3),
    },
    {
      id: v(3),
      profile_id: users.business.id,
      kind: "business_permit",
      id_number: "BIR-2026-001",
      document_url: null,
      status: "pending",
      reviewed_by: null,
      reviewed_at: null,
      created_at: ago(5),
    },
  ];

  await upsert("verification_requests", verificationRequests, "id");

  await upsert(
    "disputes",
    [
      {
        id: d(1),
        agreement_id: g(3),
        opened_by: users.household.id,
        reason:
          "The technician arrived late and one unit was not cleaned. We agreed on three units.",
        evidence:
          "Messages show a 10 AM start; the technician arrived at 11:30 AM. Photos of the third unit were shared in chat.",
        status: "open",
        resolution: null,
        resolved_by: null,
        resolved_at: null,
        created_at: ago(10),
      },
    ],
    "id",
  );

  await upsert(
    "reports",
    [
      {
        id: p(1),
        reporter_id: users.student.id,
        target_type: "job",
        target_id: j(10),
        reason:
          "This listing asks for off-platform payment before the work starts. Please review.",
        status: "open",
        reviewed_by: null,
        reviewed_at: null,
        created_at: ago(6),
      },
    ],
    "id",
  );

  await upsert(
    "saved_jobs",
    [
      { profile_id: users.student.id, job_id: j(1) },
      { profile_id: users.student.id, job_id: j(4) },
      { profile_id: users.student2.id, job_id: j(3) },
    ],
    "profile_id,job_id",
  );

  console.log("Demo seed complete.");
  console.log(`Demo password: ${demoPassword}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
