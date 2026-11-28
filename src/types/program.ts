export interface Program {
  id: string;
  name: string;
  slug: string;
  type: 'co-op' | 'microschool' | 'learning-pod' | 'hybrid' | 'enrichment' | 'nature-school' | 'special-ed-pod';
  description: string;
  shortDescription: string;
  city: string;
  address: string;
  lat: number;
  lng: number;
  ageRange: string;
  schedule: string;
  cost: string;
  parentInvolvement: 'High (Co-op)' | 'Moderate' | 'Low / Drop-off' | 'Fully Independent';
  religiousAffiliation: 'Secular' | 'Christian' | 'Catholic' | 'Jewish' | 'Inclusive / Interfaith';

  // New Inclusion & Learning Style metadata
  neurodiversitySupport: string[]; // e.g. ['Autism-friendly', 'ADHD supportive', 'Dyslexia specialists', 'Sensory-sensitive', 'Gifted / 2E']
  accessibility: string[]; // e.g. ['Wheelchair accessible', 'Low-stimulus room', 'Sign language support', 'Service animals welcome']
  learningStyles: string[]; // e.g. ['Kinesthetic / Hands-on', 'Visual', 'Auditory', 'Project-based', 'Montessori / Waldorf', 'Self-paced']

  tags: string[];
  contactEmail: string;
  contactPhone?: string;
  website?: string;
  image: string;
  capacity: string;
  rating?: number;
  reviewCount?: number;
}
