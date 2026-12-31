import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { Pool } from 'pg';

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DIRECT_URL or DATABASE_URL is required to seed.');
}

const pool = new Pool({ connectionString });
const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });

async function main() {
  const userHash = await bcrypt.hash('demo1234', 10);
  const adminHash = await bcrypt.hash('admin1234', 10);

  const users = [
    {
      id: 'user-abir',
      role: 'user' as const,
      name: 'Abir Hasan',
      email: 'abir.hasan@seu.edu.bd',
      passwordHash: userHash,
      avatarColor: '#3F6212',
      location: 'Dhaka, Bangladesh',
      joinedDate: '2026-09-10',
      university: 'Southeast University',
      department: 'Computer Science & Engineering',
      yearOfStudy: '3rd Year',
      bio: 'Computer Science student building crisp digital products, React interfaces, and brand visuals.',
      skills: ['React', 'Java', 'UI/UX Design', 'Graphic Design'],
      availability: 'Available' as const,
      completedJobsCount: 7,
      baseRating: 4.9,
      baseReviewCount: 6,
      portfolio: [
        {
          id: 'pf-abir-1',
          title: 'SEU StudySync Planner',
          description: 'Semester schedule and course note manager built with React and Tailwind CSS.',
          url: 'https://github.com/abirhasan-demo/studysync',
          category: 'Web Development',
        },
        {
          id: 'pf-abir-2',
          title: 'Dhaka Roasters Brand Kit',
          description: 'Visual identity, packaging mockups, and social post templates.',
          url: 'https://behance.net/abirhasan-demo/dhaka-roasters',
          category: 'Graphic Design',
        },
        {
          id: 'pf-abir-3',
          title: 'Campus Transit UI Case Study',
          description: 'Mobile shuttle tracking prototype redesigned for quicker lookups.',
          url: 'https://dribbble.com/abirhasan-demo/campus-transit',
          category: 'UI/UX Design',
        },
      ],
      experience: [
        {
          id: 'exp-abir-1',
          title: 'Design Lead',
          organization: 'SEU Computer Club',
          period: '2025 – Present',
          summary: 'Designed event posters, stage banners, and social campaigns.',
        },
        {
          id: 'exp-abir-2',
          title: 'Frontend Collaborator',
          organization: 'Independent Projects',
          period: '2024 – 2025',
          summary: 'Built landing pages and UI prototypes for Dhaka clubs and small businesses.',
        },
      ],
      socialLinks: [
        { label: 'GitHub', url: 'https://github.com/abirhasan-demo' },
        { label: 'LinkedIn', url: 'https://linkedin.com/in/abirhasan-demo' },
      ],
    },
    {
      id: 'user-sarah',
      role: 'user' as const,
      name: 'Sarah Rahman',
      email: 'sarah@threadlab.bd',
      passwordHash: userHash,
      avatarColor: '#0F766E',
      location: 'Banani, Dhaka',
      joinedDate: '2026-08-22',
      university: 'BRAC University',
      department: 'Business Administration',
      yearOfStudy: 'Alumni',
      bio: 'Founder of ThreadLab, collaborating with university creatives and developers.',
      skills: ['Brand Strategy', 'Merchandising', 'Creative Direction'],
      availability: 'Limited' as const,
      completedJobsCount: 4,
      baseRating: 4.7,
      baseReviewCount: 3,
      portfolio: [],
      experience: [
        {
          id: 'exp-sarah-1',
          title: 'Founder',
          organization: 'ThreadLab',
          period: '2024 – Present',
          summary: 'Leads product drops, creative direction, and campus collaborations.',
        },
      ],
      socialLinks: [{ label: 'Instagram', url: 'https://instagram.com/threadlab-demo' }],
    },
    {
      id: 'user-admin',
      role: 'admin' as const,
      name: 'Oshunno Admin',
      email: 'admin@oshunno.bd',
      passwordHash: adminHash,
      avatarColor: '#1E293B',
      location: 'Dhaka, Bangladesh',
      joinedDate: '2026-07-01',
      bio: 'Platform Administrator overseeing marketplace activity and safety.',
      skills: ['Moderation', 'Operations'],
      availability: 'Available' as const,
      portfolio: [],
      experience: [],
      socialLinks: [],
    },
    {
      id: 'user-nafis',
      role: 'user' as const,
      name: 'Nafis Karim',
      email: 'nafis.karim@buet.ac.bd',
      passwordHash: userHash,
      avatarColor: '#059669',
      location: 'Dhaka, Bangladesh',
      joinedDate: '2026-09-02',
      university: 'BUET',
      department: 'Architecture',
      yearOfStudy: '4th Year',
      bio: 'Product and editorial photographer focused on clean studio lighting and retouching.',
      skills: ['Photography', 'Photo Editing', 'Lightroom', 'Art Direction'],
      availability: 'Available' as const,
      completedJobsCount: 11,
      baseRating: 4.9,
      baseReviewCount: 9,
      portfolio: [
        {
          id: 'pf-nafis-1',
          title: 'Monsoon Streetwear Lookbook',
          description: 'On-location editorial photography and color grading for a Dhaka capsule drop.',
          url: 'https://unsplash.com/@nafiskarim-demo',
          category: 'Photography',
        },
      ],
      experience: [
        {
          id: 'exp-nafis-1',
          title: 'Lead Photographer',
          organization: 'BUET Photographic Society',
          period: '2024 – Present',
          summary: 'Covered exhibitions, portraits, and studio workshops.',
        },
      ],
      socialLinks: [{ label: 'Behance', url: 'https://behance.net/nafiskarim-demo' }],
    },
    {
      id: 'user-tasnim',
      role: 'user' as const,
      name: 'Tasnim Chowdhury',
      email: 'tasnim.c@bracu.ac.bd',
      passwordHash: userHash,
      avatarColor: '#BE185D',
      location: 'Mohakhali, Dhaka',
      joinedDate: '2026-09-14',
      university: 'BRAC University',
      department: 'Media & Communication',
      yearOfStudy: '3rd Year',
      bio: 'Visual storyteller creating social campaigns, carousel systems, and motion graphics.',
      skills: ['Graphic Design', 'Social Media', 'Motion Graphics', 'Branding'],
      availability: 'Limited' as const,
      completedJobsCount: 8,
      baseRating: 4.8,
      baseReviewCount: 7,
      portfolio: [
        {
          id: 'pf-tasnim-1',
          title: 'Katha Bookshop Launch Kit',
          description: '30-day Instagram launch templates, typography guide, and print bookmarks.',
          url: 'https://behance.net/tasnim-demo/katha',
          category: 'Graphic Design',
        },
      ],
      experience: [],
      socialLinks: [{ label: 'Instagram', url: 'https://instagram.com/tasnimcreates-demo' }],
    },
    {
      id: 'user-rafid',
      role: 'user' as const,
      name: 'Rafid Ahmed',
      email: 'rafid.ahmed@northsouth.edu',
      passwordHash: userHash,
      avatarColor: '#D97706',
      location: 'Bashundhara, Dhaka',
      joinedDate: '2026-09-18',
      university: 'North South University',
      department: 'Electrical & Computer Engineering',
      yearOfStudy: 'Final Year',
      bio: 'Frontend developer building fast, responsive React apps with clean accessibility.',
      skills: ['React', 'JavaScript', 'CSS', 'TypeScript', 'UI/UX'],
      availability: 'Available' as const,
      completedJobsCount: 14,
      baseRating: 5.0,
      baseReviewCount: 12,
      portfolio: [
        {
          id: 'pf-rafid-1',
          title: 'NovaInvoice Dashboard',
          description: 'Billing dashboard prototype built in React and TypeScript.',
          url: 'https://github.com/rafid-demo/novainvoice',
          category: 'Web Development',
        },
      ],
      experience: [],
      socialLinks: [{ label: 'GitHub', url: 'https://github.com/rafid-demo' }],
    },
    {
      id: 'user-mehnaz',
      role: 'user' as const,
      name: 'Mehnaz Islam',
      email: 'mehnaz.islam@du.ac.bd',
      passwordHash: userHash,
      avatarColor: '#4D7C0F',
      location: 'Nilkhet, Dhaka',
      joinedDate: '2026-10-01',
      university: 'University of Dhaka',
      department: 'Television, Film & Photography',
      yearOfStudy: '3rd Year',
      bio: 'Video editor and motion designer focused on event trailers and kinetic typography.',
      skills: ['Video Editing', 'Motion Graphics', 'After Effects', 'Color Grading'],
      availability: 'Available' as const,
      completedJobsCount: 6,
      baseRating: 4.8,
      baseReviewCount: 5,
      portfolio: [],
      experience: [],
      socialLinks: [{ label: 'Vimeo', url: 'https://vimeo.com/mehnaz-demo' }],
    },
    {
      id: 'user-farhan',
      role: 'user' as const,
      name: 'Farhan Siddiqui',
      email: 'farhan.s@ewubd.edu',
      passwordHash: userHash,
      avatarColor: '#15803D',
      location: 'Aftabnagar, Dhaka',
      joinedDate: '2026-10-05',
      university: 'East West University',
      department: 'Computer Science & Engineering',
      yearOfStudy: '2nd Year',
      bio: 'Aspiring mobile and UI engineer who enjoys prototyping campus tools and copywriting.',
      skills: ['UI/UX Design', 'Content Writing', 'React', 'Figma'],
      availability: 'Busy' as const,
      completedJobsCount: 3,
      baseRating: 4.5,
      baseReviewCount: 2,
      portfolio: [],
      experience: [],
      socialLinks: [{ label: 'LinkedIn', url: 'https://linkedin.com/in/farhan-demo' }],
    },
    {
      id: 'user-tanvir',
      role: 'user' as const,
      name: 'Tanvir Hossain',
      email: 'events@seucc.org',
      passwordHash: userHash,
      avatarColor: '#0F766E',
      location: 'Tejgaon, Dhaka',
      joinedDate: '2026-09-01',
      university: 'Southeast University',
      department: 'Computer Science & Engineering',
      yearOfStudy: 'Final Year',
      bio: 'Student organizer coordinating hackathons, workshops, and tech symposiums.',
      skills: ['Event Management', 'Community'],
      availability: 'Limited' as const,
      completedJobsCount: 5,
      baseRating: 4.6,
      baseReviewCount: 4,
      portfolio: [],
      experience: [],
      socialLinks: [{ label: 'Website', url: 'https://seucc-demo.org' }],
    },
    {
      id: 'user-nadia',
      role: 'user' as const,
      name: 'Nadia Zaman',
      email: 'nadia@brewcraft.bd',
      passwordHash: userHash,
      avatarColor: '#9A3412',
      location: 'Dhanmondi, Dhaka',
      joinedDate: '2026-09-12',
      bio: 'Specialty café founder working with students on brand design and web refreshes.',
      skills: ['Hospitality', 'Retail'],
      availability: 'Available' as const,
      completedJobsCount: 2,
      baseRating: 4.7,
      baseReviewCount: 2,
      portfolio: [],
      experience: [],
      socialLinks: [{ label: 'Instagram', url: 'https://instagram.com/brewcraft-demo' }],
    },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { id: u.id },
      update: {},
      create: u,
    });
  }

  const orgs = [
    {
      id: 'org-threadlab',
      name: 'ThreadLab',
      type: 'Business' as const,
      logoColor: '#0F766E',
      description: 'Minimalist apparel label partnering with students on photography, design, and web.',
      website: 'https://threadlab-demo.bd',
      socialLink: 'https://instagram.com/threadlab-demo',
      universityAffiliation: 'BRAC University Alumni',
      location: 'Banani, Dhaka',
      contactEmail: 'hello@threadlab.bd',
      ownerId: 'user-sarah',
      managerIds: ['user-abir'],
    },
    {
      id: 'org-seucc',
      name: 'SEU Computer Club',
      type: 'Club' as const,
      logoColor: '#15803D',
      description: 'Computing student club organizing hackathons, workshops, and annual tech events.',
      website: 'https://seucc-demo.org',
      socialLink: 'https://facebook.com/seucc-demo',
      universityAffiliation: 'Southeast University',
      location: 'Tejgaon, Dhaka',
      contactEmail: 'events@seucc.org',
      ownerId: 'user-tanvir',
      managerIds: [],
    },
    {
      id: 'org-brewcraft',
      name: 'BrewCraft Dhaka',
      type: 'Business' as const,
      logoColor: '#9A3412',
      description: 'Neighborhood specialty café and study space in Dhanmondi.',
      website: 'https://brewcraft-demo.bd',
      socialLink: 'https://instagram.com/brewcraft-demo',
      location: 'Dhanmondi, Dhaka',
      contactEmail: 'hello@brewcraft.bd',
      ownerId: 'user-nadia',
      managerIds: [],
    },
    {
      id: 'org-abir-studio',
      name: 'Kanso Apparel',
      type: 'Startup' as const,
      logoColor: '#1E293B',
      description: 'Student-run graphic tee micro-brand testing small seasonal drops on campus.',
      socialLink: 'https://instagram.com/kanso-demo',
      universityAffiliation: 'Southeast University',
      location: 'Dhaka, Bangladesh',
      contactEmail: 'kanso.studio@seu.edu.bd',
      ownerId: 'user-abir',
      managerIds: [],
    },
  ];

  for (const o of orgs) {
    const { managerIds, ...rest } = o;
    await prisma.organization.upsert({
      where: { id: o.id },
      update: {},
      create: {
        ...rest,
        managers: {
          connect: managerIds.map((id) => ({ id })),
        },
      },
    });
  }

  const projects = [
    {
      id: 'proj-threadlab-photo',
      title: 'Product Photography for ThreadLab',
      organizationId: 'org-threadlab',
      createdByUserId: 'user-sarah',
      summary: 'Clean lookbook and flatlay shots for our upcoming minimalist cotton T-shirt drop.',
      description:
        'Launching a 4-piece heavyweight cotton T-shirt collection next month. Looking for a student photographer to shoot natural-light flatlays and on-model portraits.',
      category: 'Photography',
      requiredSkills: ['Photography', 'Photo Editing'],
      deliverables: [
        '20 retouched high-resolution product photos',
        '6 vertical lookbook shots for Instagram',
      ],
      deadline: '2027-01-18',
      workload: '1 half-day shoot + 2 days editing',
      compensationType: 'Barter' as const,
      compensationExchange: 'Two free T-shirts',
      compensationDisplay: 'Two free T-shirts',
      status: 'Open' as const,
      acceptedApplicantIds: [],
    },
    {
      id: 'proj-landing-page',
      title: 'Landing Page Development',
      organizationId: 'org-threadlab',
      createdByUserId: 'user-sarah',
      summary: 'Mobile-responsive launch page with lookbook grid, size guide, and waitlist form.',
      description:
        'Figma wireframes are ready. Implement a responsive React landing page using clean CSS and JavaScript interactivity.',
      category: 'Web Development',
      requiredSkills: ['React', 'CSS', 'JavaScript'],
      deliverables: [
        'Responsive single-page React build',
        'Interactive lookbook filter and size guide',
      ],
      deadline: '2027-01-24',
      workload: '~15–20 hours across 2 weeks',
      compensationType: 'Monetary' as const,
      compensationAmount: 4000,
      compensationDisplay: '৳4,000',
      status: 'Open' as const,
      acceptedApplicantIds: [],
    },
    {
      id: 'proj-social-campaign',
      title: 'Social Media Campaign Design',
      organizationId: 'org-threadlab',
      createdByUserId: 'user-sarah',
      summary: 'Instagram carousel posts, launch teasers, and reusable story templates for winter drop.',
      description: 'Craft cohesive winter campaign visuals and editable Figma templates.',
      category: 'Graphic Design',
      requiredSkills: ['Graphic Design', 'Social Media'],
      deliverables: ['10 feed post graphics & 2 carousels', '5 story templates'],
      deadline: '2027-01-15',
      workload: '~10–12 hours over 10 days',
      compensationType: 'Hybrid' as const,
      compensationAmount: 1500,
      compensationExchange: 'free products',
      compensationDisplay: '৳1,500 + free products',
      status: 'InProgress' as const,
      acceptedApplicantIds: ['user-tasnim'],
    },
    {
      id: 'proj-event-video',
      title: 'University Event Promotional Video',
      organizationId: 'org-seucc',
      createdByUserId: 'user-tanvir',
      summary: 'High-energy 60-second teaser promoting our annual inter-university innovation sprint.',
      description: 'Cut a dynamic promo video using provided clips and speaker portraits.',
      category: 'Video Editing',
      requiredSkills: ['Video Editing', 'Motion Graphics'],
      deliverables: ['60s horizontal teaser', '30s vertical cut'],
      deadline: '2027-01-20',
      workload: '~6–8 hours over 1 week',
      compensationType: 'Voluntary' as const,
      compensationDisplay: 'Voluntary (unpaid)',
      status: 'Open' as const,
      acceptedApplicantIds: [],
    },
    {
      id: 'proj-website-redesign',
      title: 'Business Website Redesign',
      organizationId: 'org-brewcraft',
      createdByUserId: 'user-nadia',
      summary: 'Modernize our café site with menu showcase, branch details, and reservation form.',
      description: 'Upgrade mobile layout, organize the drinks menu, and build the frontend in React.',
      category: 'Web Development',
      requiredSkills: ['React', 'UI/UX'],
      deliverables: ['Home, Menu, and Visit pages', 'Responsive React build'],
      deadline: '2027-02-04',
      workload: '~25 hours over 3 weeks',
      compensationType: 'Monetary' as const,
      compensationAmount: 6000,
      compensationDisplay: '৳6,000',
      status: 'Open' as const,
      acceptedApplicantIds: [],
    },
    {
      id: 'proj-club-poster-archive',
      title: 'Tech Summit Brand & Badge System',
      organizationId: 'org-seucc',
      createdByUserId: 'user-tanvir',
      summary: 'Completed identity refresh: participant badges, certificates, and stage backdrop.',
      description: 'Print-ready badges, speaker cards, and certificate layouts for 220 participants.',
      category: 'Graphic Design',
      requiredSkills: ['Graphic Design', 'UI/UX Design'],
      deliverables: ['ID badge templates', 'Certificate design'],
      deadline: '2026-12-10',
      workload: '12 hours over 2 weeks',
      compensationType: 'Hybrid' as const,
      compensationAmount: 2000,
      compensationExchange: 'Club hoodie & official certificate',
      compensationDisplay: '৳2,000 + Club hoodie & official certificate',
      status: 'Completed' as const,
      completedAt: '2026-12-11',
      acceptedApplicantIds: ['user-abir'],
    },
    {
      id: 'proj-menu-copy',
      title: 'Specialty Coffee Menu Copywriting',
      organizationId: 'org-brewcraft',
      createdByUserId: 'user-nadia',
      summary: 'Concise tasting notes and section headers for our seasonal drink menu.',
      description: 'Polish 18 drink descriptions and craft a short brand story for the printed menu.',
      category: 'Content & Copywriting',
      requiredSkills: ['Content Writing', 'Social Media'],
      deliverables: ['18 tasting descriptions', '120-word café story'],
      deadline: '2027-01-19',
      workload: '4–5 hours total',
      compensationType: 'Barter' as const,
      compensationExchange: '৳1,200 café voucher + 2 bags of house beans',
      compensationDisplay: '৳1,200 café voucher + 2 bags of house beans',
      status: 'InProgress' as const,
      acceptedApplicantIds: ['user-abir'],
    },
    {
      id: 'proj-threadlab-lookbook-old',
      title: 'Autumn Capsule Lookbook Edit',
      organizationId: 'org-threadlab',
      createdByUserId: 'user-sarah',
      summary: 'Retouched autumn hoodie shoot images for web banners and lookbook catalog.',
      description: 'Studio photo editing and banner cropping across desktop and mobile.',
      category: 'Photography',
      requiredSkills: ['Photography', 'Photo Editing'],
      deliverables: ['16 color-graded photos', '4 web hero crops'],
      deadline: '2026-12-02',
      workload: '1 week turnaround',
      compensationType: 'Monetary' as const,
      compensationAmount: 3000,
      compensationDisplay: '৳3,000',
      status: 'Completed' as const,
      completedAt: '2026-12-03',
      acceptedApplicantIds: ['user-nafis'],
    },
  ];

  for (const p of projects) {
    await prisma.project.upsert({
      where: { id: p.id },
      update: {},
      create: p,
    });
  }

  // Submissions
  await prisma.workSubmission.upsert({
    where: { projectId: 'proj-social-campaign' },
    update: {},
    create: {
      id: 'sub-social-1',
      projectId: 'proj-social-campaign',
      submittedByUserId: 'user-tasnim',
      note: 'Uploaded the 10 feed posts, 2 carousels, and 5 editable story templates in Figma. Ready for review.',
      attachments: [
        {
          id: 'att-1',
          name: 'ThreadLab-Winter-Campaign.fig',
          url: 'https://figma.com/file/threadlab-winter-demo',
          sizeLabel: '14.2 MB',
        },
        { id: 'att-2', name: 'Exported-PNG-Pack.zip', sizeLabel: '28.5 MB' },
      ],
      status: 'Submitted',
    },
  });

  await prisma.workSubmission.upsert({
    where: { projectId: 'proj-club-poster-archive' },
    update: {},
    create: {
      id: 'sub-club-1',
      projectId: 'proj-club-poster-archive',
      submittedByUserId: 'user-abir',
      note: 'Print-ready PDF badges, certificate templates, and backdrop vectors delivered.',
      attachments: [{ id: 'att-club-1', name: 'Summit-Brand-Kit.pdf', sizeLabel: '9.4 MB' }],
      status: 'Approved',
      rating: 5,
      reviewComment: 'Clean print-ready files delivered right on time.',
      reviewedAt: new Date('2026-12-11T16:40:00Z'),
    },
  });

  await prisma.workSubmission.upsert({
    where: { projectId: 'proj-threadlab-lookbook-old' },
    update: {},
    create: {
      id: 'sub-nafis-old',
      projectId: 'proj-threadlab-lookbook-old',
      submittedByUserId: 'user-nafis',
      note: 'All 16 graded images and 4 hero crops uploaded.',
      attachments: [{ id: 'att-nafis-1', name: 'Autumn-Lookbook-Finals.zip', sizeLabel: '64 MB' }],
      status: 'Approved',
      rating: 5,
      reviewComment: 'Super clean color accuracy and fast turnaround.',
      reviewedAt: new Date('2026-12-03T12:00:00Z'),
    },
  });

  const apps = [
    {
      id: 'app-abir-1',
      projectId: 'proj-website-redesign',
      applicantId: 'user-abir',
      message: 'I have redesigned two student club websites using React and Tailwind CSS.',
      proposedTimeline: '2.5 weeks',
      status: 'Pending' as const,
    },
    {
      id: 'app-abir-copy',
      projectId: 'proj-menu-copy',
      applicantId: 'user-abir',
      message: 'I enjoy crisp UX microcopy and can polish all 18 drink descriptions cleanly.',
      proposedTimeline: '3 days',
      status: 'Accepted' as const,
    },
    {
      id: 'app-abir-2',
      projectId: 'proj-club-poster-archive',
      applicantId: 'user-abir',
      message: 'I can deliver print-ready vectors and editable Figma files ahead of schedule.',
      proposedTimeline: '10 days',
      status: 'Accepted' as const,
    },
    {
      id: 'app-nafis-threadlab',
      projectId: 'proj-threadlab-photo',
      applicantId: 'user-nafis',
      message: 'I specialize in natural-light streetwear flatlays and portraits.',
      proposedTimeline: '3 days',
      status: 'Pending' as const,
    },
    {
      id: 'app-rafid-landing',
      projectId: 'proj-landing-page',
      applicantId: 'user-rafid',
      message: 'Experienced with React, responsive layouts, and accessible modals.',
      proposedTimeline: '10 days',
      status: 'Pending' as const,
    },
    {
      id: 'app-tasnim-social',
      projectId: 'proj-social-campaign',
      applicantId: 'user-tasnim',
      message: 'Designed launch templates for Katha Bookshop and can build an editable Figma system.',
      proposedTimeline: '9 days',
      status: 'Accepted' as const,
    },
    {
      id: 'app-mehnaz-video',
      projectId: 'proj-event-video',
      applicantId: 'user-mehnaz',
      message: 'Edited several university fest aftermovies and would love to support the sprint.',
      proposedTimeline: '5 days',
      status: 'Pending' as const,
    },
    {
      id: 'app-farhan-social',
      projectId: 'proj-social-campaign',
      applicantId: 'user-farhan',
      message: 'Interested in creating the Instagram story templates and writing short captions.',
      proposedTimeline: '2 weeks',
      status: 'Rejected' as const,
    },
  ];

  for (const a of apps) {
    await prisma.application.upsert({
      where: { projectId_applicantId: { projectId: a.projectId, applicantId: a.applicantId } },
      update: {},
      create: a,
    });
  }

  const existingNotifCount = await prisma.notification.count();
  if (existingNotifCount === 0) {
    await prisma.notification.createMany({
      data: [
        {
          recipientRole: 'user',
          recipientId: 'user-abir',
          title: 'Work awaiting review',
          description: 'Tasnim Chowdhury submitted deliverables for Social Media Campaign Design.',
          link: '/my-projects',
        },
        {
          recipientRole: 'user',
          recipientId: 'user-abir',
          title: 'New applicant for ThreadLab',
          description: 'Nafis Karim applied to Product Photography for ThreadLab.',
          link: '/applications',
        },
        {
          recipientRole: 'admin',
          recipientId: 'user-admin',
          title: 'Platform ready',
          description: 'Seeded Oshunno marketplace with demo users, organizations, and projects.',
          link: '/',
        },
      ],
    });
  }

  const existingActCount = await prisma.activity.count();
  if (existingActCount === 0) {
    await prisma.activity.createMany({
      data: [
        {
          actorName: 'Tasnim Chowdhury',
          action: 'submitted work for',
          target: 'Social Media Campaign Design',
          category: 'project',
        },
        {
          actorName: 'Mehnaz Islam',
          action: 'applied to',
          target: 'University Event Promotional Video',
          category: 'application',
        },
        {
          actorName: 'Nafis Karim',
          action: 'applied to',
          target: 'Product Photography for ThreadLab',
          category: 'application',
        },
      ],
    });
  }

  console.log('Seed completed cleanly.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });

