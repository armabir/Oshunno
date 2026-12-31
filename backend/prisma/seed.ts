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
  console.log('Cleaning all previous data...');
  await prisma.workSubmission.deleteMany();
  await prisma.application.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.activity.deleteMany();
  await prisma.project.deleteMany();
  await prisma.organization.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash('pass1234', 10);

  // Clean, lean test dataset covering every marketplace scenario
  const users = [
    {
      id: 'user-abir',
      role: 'user' as const,
      name: 'Abir Hasan',
      email: 'armabir@gmail.com',
      passwordHash,
      avatarColor: '#3F6212',
      avatarUrl: 'https://randomuser.me/api/portraits/men/32.jpg',
      location: 'Dhaka, Bangladesh',
      joinedDate: '2026-09-10',
      university: 'Southeast University',
      department: 'Computer Science & Engineering',
      yearOfStudy: '3rd Year',
      bio: 'Computer Science student building crisp digital products, React interfaces, and brand visuals.',
      skills: ['React', 'TypeScript', 'UI/UX Design', 'Graphic Design'],
      availability: 'Available' as const,
      completedJobsCount: 7,
      baseRating: 4.9,
      baseReviewCount: 6,
      portfolio: [
        {
          id: 'pf-abir-1',
          title: 'SEU StudySync Planner',
          description: 'Semester schedule and course note manager built with React and Tailwind CSS.',
          url: 'https://github.com/armabir',
          category: 'Web Development',
        },
        {
          id: 'pf-abir-2',
          title: 'Dhaka Roasters Brand Kit',
          description: 'Visual identity, packaging mockups, and social post templates.',
          url: 'https://behance.net',
          category: 'Graphic Design',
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
      ],
      socialLinks: [
        { label: 'GitHub', url: 'https://github.com/armabir' },
        { label: 'LinkedIn', url: 'https://linkedin.com' },
      ],
    },
    {
      id: 'user-admin',
      role: 'admin' as const,
      name: 'Oshunno Admin',
      email: 'admin@oshunno',
      passwordHash,
      avatarColor: '#1E293B',
      avatarUrl: 'https://randomuser.me/api/portraits/men/11.jpg',
      location: 'Dhaka, Bangladesh',
      joinedDate: '2026-07-01',
      bio: 'Platform Administrator overseeing marketplace activity, quality, and safety.',
      skills: ['Moderation', 'Operations'],
      availability: 'Available' as const,
      portfolio: [],
      experience: [],
      socialLinks: [],
    },
    {
      id: 'user-sarah',
      role: 'user' as const,
      name: 'Sarah Rahman',
      email: 'sarah@threadlab.bd',
      passwordHash,
      avatarColor: '#0F766E',
      avatarUrl: 'https://randomuser.me/api/portraits/women/44.jpg',
      location: 'Banani, Dhaka',
      joinedDate: '2026-08-22',
      university: 'BRAC University',
      department: 'Business Administration',
      yearOfStudy: 'Alumni',
      bio: 'Founder of ThreadLab & BrewCraft collaborating with student talent.',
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
      socialLinks: [{ label: 'Instagram', url: 'https://instagram.com' }],
    },
    {
      id: 'user-rafid',
      role: 'user' as const,
      name: 'Rafid Ahmed',
      email: 'rafid@nsu.edu',
      passwordHash,
      avatarColor: '#D97706',
      avatarUrl: 'https://randomuser.me/api/portraits/men/75.jpg',
      location: 'Bashundhara, Dhaka',
      joinedDate: '2026-09-18',
      university: 'North South University',
      department: 'Electrical & Computer Engineering',
      yearOfStudy: 'Final Year',
      bio: 'Frontend developer building fast, responsive React apps with clean accessibility.',
      skills: ['React', 'JavaScript', 'CSS', 'TypeScript'],
      availability: 'Available' as const,
      completedJobsCount: 14,
      baseRating: 5.0,
      baseReviewCount: 12,
      portfolio: [
        {
          id: 'pf-rafid-1',
          title: 'NovaInvoice Dashboard',
          description: 'Billing dashboard prototype built in React and TypeScript.',
          url: 'https://github.com',
          category: 'Web Development',
        },
      ],
      experience: [],
      socialLinks: [{ label: 'GitHub', url: 'https://github.com' }],
    },
    {
      id: 'user-nafis',
      role: 'user' as const,
      name: 'Nafis Karim',
      email: 'nafis@buet.ac.bd',
      passwordHash,
      avatarColor: '#059669',
      avatarUrl: 'https://randomuser.me/api/portraits/men/52.jpg',
      location: 'Dhaka, Bangladesh',
      joinedDate: '2026-09-02',
      university: 'BUET',
      department: 'Architecture',
      yearOfStudy: '4th Year',
      bio: 'Product and editorial photographer focused on clean studio lighting and retouching.',
      skills: ['Photography', 'Photo Editing', 'Lightroom'],
      availability: 'Available' as const,
      completedJobsCount: 11,
      baseRating: 4.9,
      baseReviewCount: 9,
      portfolio: [
        {
          id: 'pf-nafis-1',
          title: 'Monsoon Streetwear Lookbook',
          description: 'On-location editorial photography and color grading for a Dhaka capsule drop.',
          url: 'https://unsplash.com',
          category: 'Photography',
        },
      ],
      experience: [],
      socialLinks: [{ label: 'Behance', url: 'https://behance.net' }],
    },
    {
      id: 'user-tasnim',
      role: 'user' as const,
      name: 'Tasnim Chowdhury',
      email: 'tasnim@bracu.ac.bd',
      passwordHash,
      avatarColor: '#BE185D',
      avatarUrl: 'https://randomuser.me/api/portraits/women/68.jpg',
      location: 'Mohakhali, Dhaka',
      joinedDate: '2026-09-14',
      university: 'BRAC University',
      department: 'Media & Communication',
      yearOfStudy: '3rd Year',
      bio: 'Visual storyteller creating social campaigns, carousels, and motion graphics.',
      skills: ['Graphic Design', 'Social Media', 'Motion Graphics'],
      availability: 'Limited' as const,
      completedJobsCount: 8,
      baseRating: 4.8,
      baseReviewCount: 7,
      portfolio: [
        {
          id: 'pf-tasnim-1',
          title: 'Katha Bookshop Launch Kit',
          description: '30-day Instagram launch templates and typography guide.',
          url: 'https://behance.net',
          category: 'Graphic Design',
        },
      ],
      experience: [],
      socialLinks: [{ label: 'Instagram', url: 'https://instagram.com' }],
    },
    {
      id: 'user-tanvir',
      role: 'user' as const,
      name: 'Tanvir Hossain',
      email: 'tanvir@seucc.org',
      passwordHash,
      avatarColor: '#15803D',
      avatarUrl: 'https://randomuser.me/api/portraits/men/22.jpg',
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
      socialLinks: [{ label: 'Website', url: 'https://example.com' }],
    },
  ];

  for (const u of users) {
    await prisma.user.create({ data: u });
  }

  // 4 clean organizations across Business, Club, Startup
  const orgs = [
    {
      id: 'org-threadlab',
      name: 'ThreadLab',
      type: 'Business' as const,
      logoUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200&h=200&fit=crop&auto=format',
      logoColor: '#0F766E',
      description: 'Minimalist apparel brand partnering with students on photography, design, and web.',
      website: 'https://threadlab.example.com',
      socialLink: 'https://instagram.com',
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
      logoUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=200&h=200&fit=crop&auto=format',
      logoColor: '#15803D',
      description: 'Computing student club organizing hackathons, workshops, and annual tech events.',
      website: 'https://seucc.example.com',
      universityAffiliation: 'Southeast University',
      location: 'Tejgaon, Dhaka',
      contactEmail: 'events@seucc.org',
      ownerId: 'user-tanvir',
      managerIds: [],
    },
    {
      id: 'org-brewcraft',
      name: 'BrewCraft',
      type: 'Business' as const,
      logoUrl: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=200&h=200&fit=crop&auto=format',
      logoColor: '#9A3412',
      description: 'Neighborhood specialty café and study space in Dhanmondi.',
      website: 'https://brewcraft.example.com',
      location: 'Dhanmondi, Dhaka',
      contactEmail: 'hello@brewcraft.bd',
      ownerId: 'user-sarah',
      managerIds: [],
    },
    {
      id: 'org-kanso',
      name: 'Kanso Studio',
      type: 'Startup' as const,
      logoUrl: 'https://images.unsplash.com/photo-1558655146-d09347e92766?w=200&h=200&fit=crop&auto=format',
      logoColor: '#1E293B',
      description: 'Student-run digital product and design micro-studio.',
      socialLink: 'https://github.com/armabir',
      universityAffiliation: 'Southeast University',
      location: 'Dhaka, Bangladesh',
      contactEmail: 'armabir@gmail.com',
      ownerId: 'user-abir',
      managerIds: [],
    },
  ];

  for (const o of orgs) {
    const { managerIds, ...rest } = o;
    await prisma.organization.create({
      data: {
        ...rest,
        managers: {
          connect: managerIds.map((id) => ({ id })),
        },
      },
    });
  }

  // 6 focused projects covering every compensation type & lifecycle state
  const projects = [
    {
      id: 'proj-landing-page',
      title: 'Landing Page Development',
      organizationId: 'org-threadlab',
      createdByUserId: 'user-sarah',
      summary: 'Mobile-responsive launch page with lookbook grid and waitlist form.',
      description: 'Implement a fast, responsive React landing page matching our Figma spacing and interactive lookbook filter.',
      category: 'Web Development',
      requiredSkills: ['React', 'CSS', 'JavaScript'],
      deliverables: ['Responsive React build', 'Interactive lookbook filter'],
      deadline: '2027-01-24',
      workload: '~15 hours over 2 weeks',
      compensationType: 'Monetary' as const,
      compensationAmount: 4000,
      compensationDisplay: '৳4,000',
      status: 'Open' as const,
      acceptedApplicantIds: [],
    },
    {
      id: 'proj-summer-photo',
      title: 'Product Photography for Summer Drop',
      organizationId: 'org-threadlab',
      createdByUserId: 'user-sarah',
      summary: 'Clean lookbook and flatlay shots for our cotton T-shirt drop.',
      description: 'Shoot natural-light flatlays and on-model portraits with consistent neutral grading.',
      category: 'Photography',
      requiredSkills: ['Photography', 'Photo Editing'],
      deliverables: ['20 retouched product photos', '6 vertical lookbook shots'],
      deadline: '2027-01-18',
      workload: '1 half-day shoot + editing',
      compensationType: 'Barter' as const,
      compensationExchange: 'Two free T-shirts',
      compensationDisplay: 'Two free T-shirts',
      status: 'Open' as const,
      acceptedApplicantIds: [],
    },
    {
      id: 'proj-social-campaign',
      title: 'Social Media Campaign Design',
      organizationId: 'org-threadlab',
      createdByUserId: 'user-sarah',
      summary: 'Instagram carousels, launch teasers, and reusable story templates.',
      description: 'Two-week winter campaign visuals with editable Figma source templates.',
      category: 'Graphic Design',
      requiredSkills: ['Graphic Design', 'Social Media'],
      deliverables: ['10 feed posts & 2 carousels', '5 story templates'],
      deadline: '2027-01-15',
      workload: '~10 hours over 10 days',
      compensationType: 'Hybrid' as const,
      compensationAmount: 1500,
      compensationExchange: 'free products',
      compensationDisplay: '৳1,500 + free products',
      status: 'InProgress' as const,
      acceptedApplicantIds: ['user-tasnim'],
    },
    {
      id: 'proj-hackathon-video',
      title: 'University Hackathon Promo Video',
      organizationId: 'org-seucc',
      createdByUserId: 'user-tanvir',
      summary: 'High-energy 60-second teaser promoting our annual innovation sprint.',
      description: 'Edit raw event clips and title cards into a promo reel. Club credit & certificate provided.',
      category: 'Video Editing',
      requiredSkills: ['Video Editing', 'Motion Graphics'],
      deliverables: ['60s horizontal teaser', '30s vertical cut'],
      deadline: '2027-01-22',
      workload: '~6–8 hours over 1 week',
      compensationType: 'Voluntary' as const,
      compensationDisplay: 'Voluntary (unpaid)',
      status: 'Open' as const,
      acceptedApplicantIds: [],
    },
    {
      id: 'proj-menu-copy',
      title: 'Menu Copywriting & Brand Story',
      organizationId: 'org-brewcraft',
      createdByUserId: 'user-sarah',
      summary: 'Concise tasting notes and short story for our seasonal menu.',
      description: 'Polish 18 drink descriptions and craft a 120-word café brand story.',
      category: 'Content & Copywriting',
      requiredSkills: ['Content Writing', 'Social Media'],
      deliverables: ['18 tasting notes', 'Back-cover story'],
      deadline: '2027-01-19',
      workload: '4–5 hours total',
      compensationType: 'Barter' as const,
      compensationExchange: '৳1,200 café voucher',
      compensationDisplay: '৳1,200 café voucher',
      status: 'InProgress' as const,
      acceptedApplicantIds: ['user-abir'],
    },
    {
      id: 'proj-summit-kit',
      title: 'Tech Summit Badge & Identity Kit',
      organizationId: 'org-seucc',
      createdByUserId: 'user-tanvir',
      summary: 'Participant ID badges, certificates, and stage backdrop design.',
      description: 'Completed print-ready event identity system for 220 participants.',
      category: 'Graphic Design',
      requiredSkills: ['Graphic Design', 'UI/UX Design'],
      deliverables: ['ID badge templates', 'Certificate design'],
      deadline: '2026-12-10',
      workload: '12 hours over 2 weeks',
      compensationType: 'Hybrid' as const,
      compensationAmount: 2000,
      compensationExchange: 'Club hoodie & certificate',
      compensationDisplay: '৳2,000 + Club hoodie & certificate',
      status: 'Completed' as const,
      completedAt: '2026-12-11',
      acceptedApplicantIds: ['user-abir'],
    },
  ];

  for (const p of projects) {
    await prisma.project.create({ data: p });
  }

  // Submissions: 1 awaiting review (Tasnim -> ThreadLab), 1 completed & rated 5/5 (Abir -> SEUCC)
  await prisma.workSubmission.create({
    data: {
      id: 'sub-social-review',
      projectId: 'proj-social-campaign',
      submittedByUserId: 'user-tasnim',
      note: 'All 10 posts, 2 carousels, and 5 editable story templates are ready for review.',
      attachments: [
        {
          id: 'att-1',
          name: 'ThreadLab-Campaign.fig',
          url: 'https://figma.com',
          sizeLabel: '14.2 MB',
        },
        { id: 'att-2', name: 'Campaign-Exports.zip', sizeLabel: '24.8 MB' },
      ],
      status: 'Submitted',
    },
  });

  await prisma.workSubmission.create({
    data: {
      id: 'sub-summit-done',
      projectId: 'proj-summit-kit',
      submittedByUserId: 'user-abir',
      note: 'Print-ready PDF badges and certificate templates uploaded.',
      attachments: [{ id: 'att-3', name: 'Summit-Brand-Kit.pdf', sizeLabel: '9.4 MB' }],
      status: 'Approved',
      rating: 5,
      reviewComment: 'Clean files delivered ahead of deadline.',
      reviewedAt: new Date('2026-12-11T16:40:00Z'),
    },
  });

  // Applications covering Pending (Received & Applied), Accepted, Rejected
  await prisma.application.createMany({
    data: [
      {
        id: 'app-rafid-landing',
        projectId: 'proj-landing-page',
        applicantId: 'user-rafid',
        message: 'I build responsive React landing pages and can match your Figma layout closely.',
        proposedTimeline: '10 days',
        status: 'Pending',
      },
      {
        id: 'app-nafis-photo',
        projectId: 'proj-summer-photo',
        applicantId: 'user-nafis',
        message: 'Experienced in streetwear flatlays and natural-light portraits.',
        proposedTimeline: '3 days',
        status: 'Pending',
      },
      {
        id: 'app-tasnim-social',
        projectId: 'proj-social-campaign',
        applicantId: 'user-tasnim',
        message: 'Happy to build a clean editorial carousel system in Figma.',
        proposedTimeline: '8 days',
        status: 'Accepted',
      },
      {
        id: 'app-abir-copy',
        projectId: 'proj-menu-copy',
        applicantId: 'user-abir',
        message: 'I write crisp copy and can polish all 18 drink descriptions quickly.',
        proposedTimeline: '3 days',
        status: 'Accepted',
      },
      {
        id: 'app-abir-summit',
        projectId: 'proj-summit-kit',
        applicantId: 'user-abir',
        message: 'Can deliver print-ready badge vectors and certificate files.',
        proposedTimeline: '10 days',
        status: 'Accepted',
      },
      {
        id: 'app-rafid-social-rej',
        projectId: 'proj-social-campaign',
        applicantId: 'user-rafid',
        message: 'Interested in helping with the social campaign launch graphics.',
        proposedTimeline: '2 weeks',
        status: 'Rejected',
      },
    ],
  });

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
        description: 'Rafid Ahmed applied to Landing Page Development.',
        link: '/applications',
      },
      {
        recipientRole: 'admin',
        recipientId: 'user-admin',
        title: 'Marketplace reset',
        description: 'Fresh test dataset loaded with 7 users, 4 organizations, and 6 projects.',
        link: '/dashboard',
      },
    ],
  });

  await prisma.activity.createMany({
    data: [
      {
        actorName: 'Tasnim Chowdhury',
        action: 'submitted work for',
        target: 'Social Media Campaign Design',
        category: 'project',
      },
      {
        actorName: 'Rafid Ahmed',
        action: 'applied to',
        target: 'Landing Page Development',
        category: 'application',
      },
      {
        actorName: 'Nafis Karim',
        action: 'applied to',
        target: 'Product Photography for Summer Drop',
        category: 'application',
      },
    ],
  });

  console.log('Fresh seed complete! All passwords: pass1234');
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
