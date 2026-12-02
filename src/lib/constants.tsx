import type { ReactNode } from "react";
import {
  FaCode,
  FaEnvelope,
  FaFacebook,
  FaGithub,
  FaGlobe,
  FaInstagram,
  FaLinkedin,
  FaSnapchatGhost,
  FaTelegram,
  FaTwitter,
  FaWhatsapp,
  FaYoutube,
} from "react-icons/fa";
import {
  SiAngular,
  SiBehance,
  SiCloudinary,
  SiCss,
  SiDjango,
  SiDocker,
  SiElasticsearch,
  SiExpress,
  SiFigma,
  SiFirebase,
  SiFlask,
  SiGit,
  SiGithub,
  SiGithubactions,
  SiGo,
  SiGraphql,
  SiHtml5,
  SiJavascript,
  SiJest,
  SiJenkins,
  SiJira,
  SiJupyter,
  SiKotlin,
  SiKubernetes,
  SiLinux,
  SiMongodb,
  SiMysql,
  SiNestjs,
  SiNetlify,
  SiNextdotjs,
  SiNodedotjs,
  SiNpm,
  SiNotion,
  SiNumpy,
  SiPandas,
  SiPhp,
  SiPnpm,
  SiPostgresql,
  SiPrisma,
  SiPython,
  SiReact,
  SiRedis,
  SiScala,
  SiStorybook,
  SiSvelte,
  SiSwift,
  SiTailwindcss,
  SiTensorflow,
  SiTerraform,
  SiTrello,
  SiTypescript,
  SiVercel,
  SiVite,
  SiVuedotjs,
  SiWebpack,
  SiYarn,
  SiFastapi,
} from "react-icons/si";

/**
 * Display name -> renderable brand icon.
 * Used by the admin skill picker and the public About badges.
 */
export const SKILLS_MAP: Record<string, ReactNode> = {
  "Next.js": <SiNextdotjs />,
  React: <SiReact />,
  TypeScript: <SiTypescript />,
  JavaScript: <SiJavascript />,
  "Tailwind CSS": <SiTailwindcss />,
  Firebase: <SiFirebase />,
  Vercel: <SiVercel />,
  Python: <SiPython />,
  Git: <SiGit />,
  GitHub: <SiGithub />,
  Docker: <SiDocker />,
  "Node.js": <SiNodedotjs />,
  HTML5: <SiHtml5 />,
  CSS3: <SiCss />,
  MongoDB: <SiMongodb />,
  PostgreSQL: <SiPostgresql />,
  MySQL: <SiMysql />,
  Redis: <SiRedis />,
  GraphQL: <SiGraphql />,
  Figma: <SiFigma />,
  Linux: <SiLinux />,
  PHP: <SiPhp />,
  Go: <SiGo />,
  Kotlin: <SiKotlin />,
  Swift: <SiSwift />,
  Angular: <SiAngular />,
  "Vue.js": <SiVuedotjs />,
  Svelte: <SiSvelte />,
  Express: <SiExpress />,
  NestJS: <SiNestjs />,
  Prisma: <SiPrisma />,
  Jest: <SiJest />,
  "GitHub Actions": <SiGithubactions />,
  Cloudinary: <SiCloudinary />,
  Django: <SiDjango />,
  Flask: <SiFlask />,
  FastAPI: <SiFastapi />,
  NumPy: <SiNumpy />,
  Pandas: <SiPandas />,
  TensorFlow: <SiTensorflow />,
  Jupyter: <SiJupyter />,
  Scala: <SiScala />,
  Elasticsearch: <SiElasticsearch />,
  Kubernetes: <SiKubernetes />,
  Terraform: <SiTerraform />,
  Jenkins: <SiJenkins />,
  npm: <SiNpm />,
  Yarn: <SiYarn />,
  pnpm: <SiPnpm />,
  Webpack: <SiWebpack />,
  Vite: <SiVite />,
  Storybook: <SiStorybook />,
  Jira: <SiJira />,
  Trello: <SiTrello />,
  Notion: <SiNotion />,
};

/**
 * Platform name -> exact brand icon.
 * Used by the admin social picker and the public Contact/Footer links.
 */
export const SOCIALS_MAP: Record<string, ReactNode> = {
  GitHub: <FaGithub />,
  LinkedIn: <FaLinkedin />,
  Vercel: <SiVercel />,
  Netlify: <SiNetlify />,
  Twitter: <FaTwitter />,
  Facebook: <FaFacebook />,
  Instagram: <FaInstagram />,
  WhatsApp: <FaWhatsapp />,
  Telegram: <FaTelegram />,
  Snapchat: <FaSnapchatGhost />,
  Behance: <SiBehance />,
  Email: <FaEnvelope />,
  YouTube: <FaYoutube />,
  Globe: <FaGlobe />,
};

const normalize = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[\s._-]/g, "");

function buildLookup(map: Record<string, ReactNode>): Map<string, ReactNode> {
  return new Map(
    Object.entries(map).map(([label, icon]) => [normalize(label), icon]),
  );
}

const SKILLS_LOOKUP = buildLookup(SKILLS_MAP);
const SOCIALS_LOOKUP = buildLookup(SOCIALS_MAP);

// Aliases cover values that may already exist in Firestore.
const SOCIAL_ALIASES: Record<string, string> = {
  gh: "GitHub",
  githubcom: "GitHub",
  linkedincom: "LinkedIn",
  mail: "Email",
  email: "Email",
  emailaddress: "Email",
  envelope: "Email",
  x: "Twitter",
  xtwitter: "Twitter",
  twittercom: "Twitter",
  instagramcom: "Instagram",
  youtubecom: "YouTube",
  fb: "Facebook",
  facebookcom: "Facebook",
  wa: "WhatsApp",
  whatsappcom: "WhatsApp",
  tg: "Telegram",
  telegramme: "Telegram",
  snap: "Snapchat",
  snapchatcom: "Snapchat",
  behancenet: "Behance",
  netlifycom: "Netlify",
  website: "Globe",
  globe: "Globe",
  homepage: "Globe",
};

for (const [alias, target] of Object.entries(SOCIAL_ALIASES)) {
  SOCIALS_LOOKUP.set(normalize(alias), SOCIALS_MAP[target]);
}

/** Returns the matching skill icon, or null for an unmapped skill name. */
export function getSkillIcon(skill: string): ReactNode | null {
  return SKILLS_LOOKUP.get(normalize(skill)) ?? null;
}

/** Returns the matching brand icon, with a generic fallback. */
export function getSocialIcon(platform: string): ReactNode {
  return SOCIALS_LOOKUP.get(normalize(platform)) ?? <FaGlobe />;
}

export function getFallbackSkillIcon(): ReactNode {
  return <FaCode />;
}
