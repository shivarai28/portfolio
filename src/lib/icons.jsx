import {
  Code2,
  Cpu,
  Database,
  Github,
  Globe,
  Instagram,
  Layers,
  Linkedin,
  MonitorSmartphone,
  Server,
  Terminal,
  Twitter,
  Webhook,
  Youtube,
} from 'lucide-react';

const ICON_MAP = {
  Server,
  Layers,
  Webhook,
  MonitorSmartphone,
  Code2,
  Database,
  Cpu,
  Terminal,
  Github,
  Linkedin,
  Instagram,
  Twitter,
  Youtube,
  Globe,
};

export function DynamicIcon({ name, className = 'w-5 h-5' }) {
  const IconComponent = ICON_MAP[name] || Globe;
  return <IconComponent className={className} />;
}

export const SERVICE_ICON_OPTIONS = [
  'Server',
  'Layers',
  'Webhook',
  'MonitorSmartphone',
  'Code2',
  'Database',
  'Cpu',
  'Terminal',
  'Globe',
];

export const SOCIAL_ICON_OPTIONS = [
  'Github',
  'Linkedin',
  'Instagram',
  'Twitter',
  'Youtube',
  'Globe',
];
