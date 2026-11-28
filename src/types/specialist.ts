export interface Specialist {
  id: string;
  name: string;
  slug: string;
  title: string; // e.g. "Certified Special Education Teacher", "Orton-Gillingham Practitioner", "Autism Behavioral Specialist"
  bio: string;
  shortBio: string;
  city: string;
  address: string;
  lat: number;
  lng: number;

  // Credentials
  credentials: string[];
  certifications: string[];
  yearsExperience: number;

  // Specialization areas
  disabilitiesSupported: string[]; // ['Autism', 'ADHD', 'Dyslexia', 'Dyscalculia', 'Down Syndrome', 'Cerebral Palsy', 'Sensory Processing', 'Anxiety', 'Deaf/HH', 'Blind/VI', '2E/Gifted', 'Speech/Language']
  learningStylesSupported: string[];
  ageRange: string; // "Ages 3-18" or "Ages 6-12"

  // Services offered
  services: string[]; // ['1:1 Tutoring', 'Small Group Instruction', 'IEP/504 Advocacy', 'Parent Coaching', 'Executive Function Coaching', 'Social Skills Groups', 'Sensory Integration', 'Assistive Tech Training']
  sessionTypes: ('In-Person' | 'Virtual' | 'Hybrid')[];

  // Logistics
  availability: string; // "Mon-Fri 3-7pm, Sat 9-12pm"
  rate: string; // "$85/hr" or "$350/mo for 2x/week"
  insuranceAccepted: string[]; // ['Private Pay', 'Regional Center', 'School District Contract', 'Insurance (specify)']

  // Personal approach
  teachingPhilosophy: string;
  languages: string[];

  // Contact
  contactEmail: string;
  contactPhone?: string;
  website?: string;
  image: string;

  // Verification
  verified: boolean;
  backgroundCheck: boolean;
  rating?: number;
  reviewCount?: number;
  testimonials?: Testimonial[];
}

export interface Testimonial {
  id: string;
  parentName: string;
  childAge: string;
  childNeeds: string;
  text: string;
  rating: number;
  date: string;
}

export interface ParentMatchRequest {
  id: string;
  parentName: string;
  email: string;
  phone?: string;
  city: string;
  childAge: string;
  childGrade?: string;
  disabilities: string[];
  learningStyles: string[];
  servicesNeeded: string[];
  preferredSessionType: 'In-Person' | 'Virtual' | 'Hybrid' | 'Any';
  budgetRange: string;
  schedulePreference: string;
  additionalNotes: string;
  status: 'pending' | 'matched' | 'contacted' | 'closed';
  createdAt: string;
}

export interface MatchResult {
  specialist: Specialist;
  matchScore: number;
  matchedCriteria: string[];
  missingCriteria: string[];
}