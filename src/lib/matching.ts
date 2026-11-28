import { Specialist } from '@/types/specialist';
import { ParentMatchRequest, MatchResult } from '@/types/specialist';

/**
 * Calculates a match score between a parent request and a specialist
 * Returns score (0-100), matched criteria, and missing criteria
 */
export function calculateMatchScore(
  request: ParentMatchRequest,
  specialist: Specialist
): MatchResult {
  let score = 0;
  const matchedCriteria: string[] = [];
  const missingCriteria: string[] = [];
  const maxScore = 100;

  // 1. Disability match (30 points max)
  const disabilityOverlap = request.disabilities.filter(d =>
    specialist.disabilitiesSupported.some(s => s.toLowerCase().includes(d.toLowerCase()) || d.toLowerCase().includes(s.toLowerCase()))
  );
  const disabilityScore = Math.min(30, (disabilityOverlap.length / Math.max(1, request.disabilities.length)) * 30);
  score += disabilityScore;
  if (disabilityOverlap.length > 0) {
    matchedCriteria.push(`Disabilities: ${disabilityOverlap.join(', ')}`);
  } else {
    missingCriteria.push('No matching disability specialization');
  }

  // 2. Learning style match (15 points max)
  const styleOverlap = request.learningStyles.filter(ls =>
    specialist.learningStylesSupported.some(s => s.toLowerCase().includes(ls.toLowerCase()) || ls.toLowerCase().includes(s.toLowerCase()))
  );
  const styleScore = Math.min(15, (styleOverlap.length / Math.max(1, request.learningStyles.length)) * 15);
  score += styleScore;
  if (styleOverlap.length > 0) {
    matchedCriteria.push(`Learning styles: ${styleOverlap.join(', ')}`);
  }

  // 3. Services match (20 points max)
  const serviceOverlap = request.servicesNeeded.filter(sn =>
    specialist.services.some(s => s.toLowerCase().includes(sn.toLowerCase()) || sn.toLowerCase().includes(s.toLowerCase()))
  );
  const serviceScore = Math.min(20, (serviceOverlap.length / Math.max(1, request.servicesNeeded.length)) * 20);
  score += serviceScore;
  if (serviceOverlap.length > 0) {
    matchedCriteria.push(`Services: ${serviceOverlap.join(', ')}`);
  } else {
    missingCriteria.push('Services may not fully align');
  }

  // 4. Session type match (10 points max)
  const sessionMatch = request.preferredSessionType === 'Any' ||
    specialist.sessionTypes.includes(request.preferredSessionType) ||
    (request.preferredSessionType === 'Hybrid' && specialist.sessionTypes.includes('In-Person') && specialist.sessionTypes.includes('Virtual'));
  if (sessionMatch) {
    score += 10;
    matchedCriteria.push(`Session type: ${request.preferredSessionType}`);
  } else {
    missingCriteria.push(`Prefers ${request.preferredSessionType}; specialist offers ${specialist.sessionTypes.join('/')}`);
  }

  // 5. Geographic proximity (10 points max) - same city = 10, nearby = 5
  const specialistCities = ['Oakland', 'Berkeley', 'Walnut Creek', 'Lafayette', 'Richmond', 'Pleasant Hill', 'San Francisco'];
  const requestCity = request.city;
  const cityMatch = specialistCities.some(c =>
    specialist.city.toLowerCase().includes(c.toLowerCase()) &&
    requestCity.toLowerCase().includes(c.toLowerCase())
  );
  // Simple heuristic: check if specialist address mentions request city
  const locationMatch = specialist.address.toLowerCase().includes(requestCity.toLowerCase()) ||
    specialist.city.toLowerCase() === requestCity.toLowerCase();
  if (locationMatch) {
    score += 10;
    matchedCriteria.push(`Location: ${specialist.city}`);
  } else {
    // Check if they serve the area
    const servesArea = specialist.address.toLowerCase().includes(requestCity.toLowerCase()) ||
      specialist.city.toLowerCase() === requestCity.toLowerCase();
    if (servesArea) {
      score += 5;
      matchedCriteria.push(`Serves ${requestCity} area`);
    } else {
      missingCriteria.push(`Based in ${specialist.city}; may not serve ${requestCity} directly`);
    }
  }

  // 6. Age range match (10 points max)
  // Parse age ranges (simplified)
  const specAgeMatch = checkAgeMatch(request.childAge, specialist.ageRange);
  if (specAgeMatch) {
    score += 10;
    matchedCriteria.push(`Age range: ${specialist.ageRange}`);
  } else {
    missingCriteria.push(`Age range mismatch: child ${request.childAge}, specialist ${specialist.ageRange}`);
  }

  // 7. Verification & quality bonus (5 points)
  if (specialist.verified && specialist.backgroundCheck) {
    score += 5;
    matchedCriteria.push('Verified & background checked');
  }

  // Cap at 100
  score = Math.min(maxScore, Math.round(score));

  return {
    specialist,
    matchScore: score,
    matchedCriteria,
    missingCriteria
  };
}

function checkAgeMatch(childAge: string, specialistRange: string): boolean {
  // Simple parsing: "Ages 5-18", "Ages 3-Adult", "Ages 8-22"
  const childMatch = childAge.match(/(\d+)/);
  if (!childMatch) return true; // If can't parse, assume match
  const childAgeNum = parseInt(childMatch[1]);

  const rangeMatch = specialistRange.match(/Ages?\s*(\d+)\s*[-–]\s*(\d+|Adult)/i);
  if (!rangeMatch) return true;

  const min = parseInt(rangeMatch[1]);
  const max = rangeMatch[2].toLowerCase() === 'adult' ? 22 : parseInt(rangeMatch[2]);

  return childAgeNum >= min && childAgeNum <= max;
}

/**
 * Get top matches for a parent request
 */
export function getTopMatches(
  request: ParentMatchRequest,
  specialists: Specialist[],
  limit: number = 5
): MatchResult[] {
  return specialists
    .map(s => calculateMatchScore(request, s))
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit);
}