/** The shape of everything in site.ts. You should not need to edit this file. */

export type CampaignSlug = string;
export type CreatorSlug = string;

/** Where a number came from. */
export type Basis = 'organic' | 'paid' | 'organic and paid';

export interface CountResult {
  kind: 'count';
  label: string;
  value: number;
  /** Put before or after the number, e.g. '₹' or ' jars'. */
  before?: string;
  after?: string;
  basis?: Basis;
  /** Anything a careful reader would want to know. */
  note?: string;
  /** Shown instead of the number when the campaign is confidential. */
  range?: string;
}

export interface RateResult {
  kind: 'rate';
  label: string;
  /** The site divides these for you, so the rate always matches the figures. */
  top: number;
  bottom: number;
  show: 'percent' | 'rupees' | 'number';
  /** In words, e.g. 'likes + comments + saves + shares, divided by views'. */
  how: string;
  basis?: Basis;
  note?: string;
  range?: string;
}

export type Result = CountResult | RateResult;

export interface Film {
  /** File name in /public/campaigns/<slug>/ without the ending: '01' finds 01.mp4, 01.jpg and 01.vtt. */
  file: string;
  creator: CreatorSlug;
  title: string;
  /** Describes the picture for people who cannot see it. */
  alt: string;
  /** Captions, in order. Used to make the caption file for sample films. */
  captions: string[];
  /** Optional Instagram or YouTube address. Loads only after a click. */
  link?: string;
}

export interface Week {
  label: string;
  what: string;
  /** Creators from this campaign who post this week. */
  posts: CreatorSlug[];
  /** How much of the building is lit by the end of the week, 0 to 100. */
  lit: number;
}

export interface Campaign {
  sample: boolean;
  /** true hides the client name everywhere and shows results only as ranges. */
  confidential: boolean;
  slug: CampaignSlug;
  brand: string;
  /** Used instead of the brand when confidential is true. */
  brandWhenPrivate: string;
  /** What the rooftop sign says. */
  sign: string;
  name: string;
  field: string;
  year: number;
  period: string;
  city: string;
  role: string;
  /** One line for the street. */
  line: string;
  /** The one result everybody should remember. */
  headline: { figure: string; words: string; figureWhenPrivate?: string; wordsWhenPrivate?: string };
  building: string;
  /** Alt text for the picture of the building. */
  buildingAlt: string;
  /** What the campaign cost, without your own fee. Leave it out if you do not know it, or if only one creator was paid. Never shown when confidential. */
  spend?: { amount: number; on: string };
  creatorsTotal: number;
  weeks: Week[];
  story: {
    brief: { ask: string; problem: string };
    audience: { who: string; trust: string; proof: string };
    casting: {
      intro: string;
      /** Use `creator` for someone in the creators list, or `who` for a description. */
      chosen: { creator?: CreatorSlug; who?: string; why: string }[];
      others?: string;
      notChosen: string;
    };
    idea: { idea: string; brief: string[]; freedom: string };
    films: Film[];
    contentNote: string;
    results: Result[];
    resultsNote: string;
    rooftop: { mine: string[]; differently: string };
  };
}

export interface Creator {
  sample: boolean;
  slug: CreatorSlug;
  name: string;
  niche: string;
  languages: string[];
  city: string;
  followers: number;
  averageViews: number;
  /** What they do better than anyone. */
  best: string;
  /** Which film to show: a campaign slug and a file name. */
  film: { campaign: CampaignSlug; file: string };
  /** Campaigns they worked on without being one of the featured creators. */
  alsoWorkedOn?: CampaignSlug[];
}

export interface CastingCreator {
  /** Also the name of the headshot: 'sunita' finds /public/casting/sunita.jpg. */
  id: string;
  name: string;
  what: string;
  followers: number;
  averageViews: number;
  audience: string;
  comments: string;
  ads: string;
  /** What I would say about them if you asked. */
  note: string;
}

export interface CastingBrief {
  sample: boolean;
  id: string;
  title: string;
  client: string;
  goal: string;
  audience: string;
  budget: string;
  catch: string;
  creators: CastingCreator[];
  mine: { id: string; why: string }[];
  mistake: { id: string; why: string };
  /** How the budget is spent. Expected views are worked out: average views of your three, times videos each. */
  plan: { videosEach: number; split: string; aim: string };
  closing: string;
}

export interface Testimonial {
  sample: boolean;
  quote: string;
  name: string;
  role: string;
}

export interface Site {
  /** The address the site will live at. Needed for link previews. */
  url: string;
  person: {
    name: string;
    title: string;
    pitch: string;
    email: string;
    /** International format, digits only. Leave empty to hide WhatsApp. */
    whatsapp: string;
    city: string;
    linkedin: string;
    instagram: string;
    lookingFor: 'full-time' | 'freelance' | 'both';
    summary: string;
  };
  /** `boards` are the painted signs on the street. They are scenery, so keep them short. */
  street: { statement: string; aside: string; boards: Record<string, string> };
  /** Shown in place of the budget on a confidential campaign. */
  privateSpend: string;
  campaigns: Campaign[];
  creators: Creator[];
  casting: { intro: string; briefs: CastingBrief[] };
  rules: { sample: boolean; rule: string; because: string }[];
  services: { sample: boolean; name: string; what: string; get: string }[];
  about: {
    sample: boolean;
    portraitAlt: string;
    bio: string[];
    objects: { id: string; name: string; story: string }[];
    timeline: { when: string; what: string; learned: string }[];
    /** What a recruiter asks first. The site adds the range of budgets by itself. */
    practical: { label: string; value: string }[];
    industries: string[];
    tools: string[];
  };
  contact: {
    line: string;
    reasons: { id: string; label: string; subject: string; body: string }[];
  };
  testimonials: Testimonial[];
}
