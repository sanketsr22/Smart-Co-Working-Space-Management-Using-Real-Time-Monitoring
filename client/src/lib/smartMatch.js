import { formatCurrency } from './constants';

export function getTermPricing(space, term) {
  if (term === 'daily') {
    return { unitLabel: 'Day Pass', monthlyEquiv: space.dayPassPrice, total: space.dayPassPrice, discountLabel: 'Flexible daily rate' };
  }
  if (term === '6m') {
    const discounted = space.monthlyPrice * 0.92;
    return { unitLabel: '6-Month Term', monthlyEquiv: discounted, total: discounted * 6, discountLabel: '8% term savings' };
  }
  if (term === '12m') {
    const discounted = space.monthlyPrice * 0.85;
    return { unitLabel: '12-Month Term', monthlyEquiv: discounted, total: discounted * 12, discountLabel: '15% annual savings' };
  }
  return { unitLabel: 'Monthly Flexible', monthlyEquiv: space.monthlyPrice, total: space.monthlyPrice, discountLabel: 'Cancel with 30 days notice' };
}

export function computeSmartMatchClient(space, profile) {
  if (!profile) return null;

  let score = 0;
  const reasons = [];
  const tradeoffs = [];

  const p = Math.max(1, Number(profile.persons) || 1);
  if (p >= space.personsMin && p <= space.personsMax) {
    const utilization = p / space.personsMax;
    if (utilization >= 0.45 && utilization <= 0.9) {
      score += 25;
      reasons.push(`Comfortable fit for ${p} ${p === 1 ? 'person' : 'people'} (${space.personsMin}–${space.personsMax} seats)`);
    } else {
      score += 20;
      reasons.push(`Room for ${p} ${p === 1 ? 'person' : 'people'} (up to ${space.personsMax} seats)`);
    }
  } else if (p < space.personsMin) {
    score += Math.max(6, Math.round(18 * (p / space.personsMin)));
    tradeoffs.push(`A bit larger than needed (${space.personsMin}–${space.personsMax} seats)`);
  } else {
    const deficit = (p - space.personsMax) / p;
    score += Math.max(0, Math.round(14 * (1 - deficit * 1.6)));
    tradeoffs.push(`${p - space.personsMax} seats short of your team size`);
  }

  const budget = Math.max(2000, Number(profile.budget) || 50000);
  if (space.monthlyPrice <= budget) {
    const saved = budget - space.monthlyPrice;
    score += 22;
    reasons.push(
      saved >= budget * 0.1
        ? `${formatCurrency(space.monthlyPrice)}/mo saves ${formatCurrency(saved)} under your budget`
        : `Fits within your ${formatCurrency(budget)}/mo budget`
    );
  } else {
    const overRatio = (space.monthlyPrice - budget) / budget;
    score += overRatio <= 0.25 ? Math.round(16 * (1 - overRatio * 2.5)) : 2;
    tradeoffs.push(`${formatCurrency(space.monthlyPrice - budget)} above your monthly budget`);
  }

  const targetArea = Math.max(50, Number(profile.area) || 100);
  const areaRatio = space.areaSqFt / targetArea;
  if (areaRatio >= 0.85 && areaRatio <= 1.45) {
    score += 18;
    reasons.push(`${space.areaSqFt.toLocaleString()} sq ft gives you the room you asked for`);
  } else if (areaRatio > 1.45) {
    score += 14;
  } else if (areaRatio >= 0.6) {
    score += 10;
    tradeoffs.push(`A little smaller than planned (${space.areaSqFt.toLocaleString()} sq ft)`);
  } else {
    score += 3;
    tradeoffs.push(`Smaller than your ${targetArea.toLocaleString()} sq ft goal`);
  }

  const reqAmenities = Array.isArray(profile.amenities) ? profile.amenities : [];
  if (reqAmenities.length === 0) {
    score += Math.round(10 + Math.min(1, space.amenities.length / 9) * 5);
  } else {
    const matched = reqAmenities.filter((a) => space.amenities.includes(a));
    const missing = reqAmenities.filter((a) => !space.amenities.includes(a));
    score += Math.round(15 * (matched.length / reqAmenities.length));
    if (missing.length === 0) {
      reasons.push(`Has all ${reqAmenities.length} perks on your list`);
    } else {
      tradeoffs.push(`Missing: ${missing.slice(0, 2).join(', ')}`);
    }
  }

  let contextPts = 0;
  if (!profile.city || profile.city === 'any' || profile.city === space.city) {
    contextPts += 2;
    if (profile.city && profile.city === space.city) reasons.push(`Located in ${space.city}`);
  } else {
    tradeoffs.push(`In ${space.city}`);
  }
  if (profile.location === 'any' || profile.location === space.location) {
    contextPts += 3;
    if (profile.location === space.location) reasons.push(`Right in ${space.location}`);
  } else {
    tradeoffs.push(`Located in ${space.location}`);
  }
  if (profile.workStyle === 'any' || profile.workStyle === space.workStyle) contextPts += 3;
  if (profile.orgType === space.tier) contextPts += 2;
  score += contextPts;

  const exp = profile.expectations || {};
  let expPts = 5;
  if (exp.networkNeeds === 'vlan' && space.amenities.includes('Enterprise VLAN & IT Support')) {
    expPts += 3;
    reasons.push('Includes private network & IT support');
  } else if (exp.networkNeeds === 'vlan') {
    expPts -= 2;
    tradeoffs.push('No private IT network listed');
  }
  if (exp.accessHours === '24/7' && space.amenities.includes('24/7 Access')) {
    expPts += 2;
  } else if (exp.accessHours === '24/7') {
    expPts -= 2;
    tradeoffs.push('Regular daytime hours only');
  }
  score += Math.max(0, Math.min(10, expPts));

  return {
    score: Math.max(5, Math.min(99, Math.round(score))),
    reasons: reasons.slice(0, 3),
    tradeoffs: tradeoffs.slice(0, 2)
  };
}
