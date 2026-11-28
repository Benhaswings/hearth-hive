import { ParentMatchRequest, Specialist } from '@/types/specialist';

/**
 * Funding-source lookup for Northern California families.
 * Returns a short, plain-English hint about who/what may help pay
 * for a given specialist service. (Educational content only — not
 * a substitute for checking with the actual payer.)
 */
export function getFundingHints(service: string, disabilities: string[] = []): string[] {
  const hints: string[] = [];
  const s = service.toLowerCase();

  if (s.includes('speech') || s.includes('aac') || s.includes('apraxia')) {
    hints.push('Speech & Language services are often covered by the Local Educational Agency (LEA/county) at no cost — file a referral through your district for an evaluation. The Regional Center may also fund AAC devices for eligible members.');
    if (disabilities.includes('Non-speaking/AAC')) {
      hints.push('AAC devices: CA regional centers can fund communication devices for member adults/children — check eligibility via MyBenefits.ca.gov.');
    }
  }
  if (s.includes('occupational') || s.includes('sensory integration') || s.includes('ot')) {
    hints.push('OT (sensory integration) may be available as a free related service through a school 504/IEP plan; the Regional Center also funds OT through provider networks for eligible members.');
  }
  if (s.includes('behavioral') || s.includes('behavior')) {
    hints.push('BCBA/ABA-style behavioral support: the CA Regional Center funds individualized behavioral plans for eligible members; some private insurance covers it after a diagnosis is documented.');
  }
  if (s.includes('tutoring') || s.includes('reading intervention') || s.includes('math intervention') || s.includes('writing')) {
    hints.push('Private pay is typical for Orton-Gillingham / subject tutoring. Tip: some families receive funds from the Regional Center "individualized instruction" funding for children with documented IEP-eligible disabilities.');
  }
  if (s.includes('advocacy')) {
    hints.push('IEP/504 advocacy: the Special Education Protection Act (SEPA) and your county LEA must provide a free evaluation & related services — if you have an IEP, many of the specialist services above may be provided through the school at no cost first.');
  }
  if (s.includes('executive function') || s.includes('coaching') || s.includes('social skills')) {
    hints.push('Coaching and social-skills groups are usually private-pay, but some EOH (Extended Opportunity Home) and vocational programs fund skill-building for teens 14+ with a Regional Center funding plan.');
  }
  if (s.includes('assistive tech') || s.includes('atp') || s.includes('atp')) {
    hints.push('Assistive Tech (ATP): assistive technology devices/services may be funded through the CA Assistive Technology program (CAPABLE Act) and the Regional Center — free loaner devices are available via the East Bay Assistive Technology Team.');
  }
  if (s.includes('transition') || s.includes('college')) {
    hints.push('Transition planning (ages 14+): funded through IEP transition services — the district must provide it; the Regional Center funds post-secondary independent-living skills.');
  }

  if (hints.length === 0) {
    hints.push('Start with a CA Regional Center application (regionalcenter.org, Bay Region) — one funding plan can cover multiple services above. A 504/IEP evaluation through your LEA is also a free first step.');
  }
  return hints.slice(0, 2);
}

/**
 * Builds a warm, ready-to-send intro email a parent can copy/paste
 * or open via mailto to a specialist.
 */
export function buildIntroLetter(request: ParentMatchRequest, specialist: Specialist, matchScore: number): string {
  const firstName = request.parentName.split(' ')[0] || 'A parent';
  const childNeeds = (request.disabilities || []).join(', ');
  const services = (request.servicesNeeded || []).slice(0, 3).join(', ') || 'support';

  return [
    `Hi ${specialist.name.split(' ')[0]},`,
    ``,
    `My name is ${firstName} and I'm a parent in ${request.city}. My ${request.childAge}-year-old child has ${childNeeds || 'unique learning needs'} and I'm looking for ${services} — ${request.preferredSessionType !== 'Any' ? `ideally ${request.preferredSessionType.toLowerCase()}.` : ''}`,
    ``,
    `I found your profile through the Hearth & Hive specialist match (we scored a ${matchScore}% fit based on your experience with ${specialist.disabilitiesSupported.slice(0, 3).join(', ')}), and your approach — ${specialist.teachingPhilosophy} — really resonates with what my child needs.`,
    ``,
    `A few practical details up front:`,
    `• Location: ${request.city}${request.schedulePreference ? ` • Schedule: ${request.schedulePreference}` : ''}`,
    `• Budget: ${request.budgetRange || 'open to discussing'}`,
    request.additionalNotes ? `• Context: ${request.additionalNotes}` : '',
    ``,
    `Would you be willing to do a brief intro call or in-person meeting? Happy to share my child's current evaluation/IEP if helpful. Thank you for the work you do — it matters.`,
    ``,
    `Warmly,`,
    `${request.parentName}`,
    request.phone ? `${request.phone}` : '',
  ]
    .filter(l => l !== '')
    .join('\n');
}

export function introLetterSubject(specialist: Specialist, request: ParentMatchRequest): string {
  return `Intro: ${request.childAge}yo in ${request.city} — ${request.disabilities.slice(0, 2).join(' & ')} (via Hearth & Hive)`;
}
