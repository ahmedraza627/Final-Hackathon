export type UrgencyLevel = 'low' | 'medium' | 'high';

export interface ClassificationResult {
  category: string;
  urgency: UrgencyLevel;
  tags: string[];
}

const URGENCY_HIGH = /\b(urgent|asap|critical|immediately|emergency|blocker)\b/i;
const URGENCY_MEDIUM = /\b(soon|today|this week|priority|important)\b/i;

const CATEGORY_RULES: { category: string; pattern: RegExp; tag: string }[] = [
  { category: 'coding', pattern: /\b(code|react|node|api|bug|typescript|javascript|python|git|deploy|database|mongodb|express)\b/i, tag: 'development' },
  { category: 'design', pattern: /\b(figma|ui|ux|design|logo|brand|css|tailwind|layout|wireframe)\b/i, tag: 'design' },
  { category: 'marketing', pattern: /\b(marketing|seo|ads|campaign|social|content|email|growth)\b/i, tag: 'marketing' },
  { category: 'business', pattern: /\b(business|pricing|strategy|pitch|investor|legal|contract)\b/i, tag: 'business' },
];

const EXTRA_TAGS: { tag: string; pattern: RegExp }[] = [
  { tag: 'frontend', pattern: /\b(frontend|react|vue|angular|css)\b/i },
  { tag: 'backend', pattern: /\b(backend|server|database|api)\b/i },
  { tag: 'mobile', pattern: /\b(mobile|ios|android|react native)\b/i },
];

export function classifyRequestDescription(description: string): ClassificationResult {
  const text = description.trim();

  let urgency: UrgencyLevel = 'low';
  if (URGENCY_HIGH.test(text)) urgency = 'high';
  else if (URGENCY_MEDIUM.test(text)) urgency = 'medium';

  let category = 'general';
  const tags = new Set<string>();

  for (const rule of CATEGORY_RULES) {
    if (rule.pattern.test(text)) {
      category = rule.category;
      tags.add(rule.tag);
      break;
    }
  }

  for (const extra of EXTRA_TAGS) {
    if (extra.pattern.test(text)) tags.add(extra.tag);
  }

  if (category === 'general' && tags.size === 0) {
    tags.add('community');
  }

  return {
    category,
    urgency,
    tags: [...tags],
  };
}
