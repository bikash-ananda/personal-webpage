import Link from "next/link";
import {
  Activity, BookOpen, Bot, CheckCircle2, Clock3, Cpu, FolderKanban,
  Leaf, ListTodo, MessageSquare, Settings2, ShieldCheck, Sparkles, Workflow,
} from "lucide-react";

const groups = [
  { label: "OVERVIEW", items: [
    { label: "Command centre", href: "/workspace", icon: Activity },
    { label: "AI assistant", href: "/workspace/assistant", icon: MessageSquare },
    { label: "Agents", href: "/workspace/agents", icon: Bot },
  ]},
  { label: "WORK", items: [
    { label: "Projects", href: "/workspace/projects", icon: FolderKanban },
    { label: "Tasks", href: "/workspace/tasks", icon: CheckCircle2 },
    { label: "Electronics & hardware", href: "/workspace/hardware", icon: Cpu },
    { label: "Research", href: "/workspace/research", icon: BookOpen },
    { label: "Knowledge", href: "/workspace/knowledge", icon: Sparkles },
  ]},
  { label: "OPERATIONS", items: [
    { label: "Automations", href: "/workspace/automations", icon: Workflow },
    { label: "Approvals", href: "/workspace/approvals", icon: ShieldCheck },
    { label: "Activity log", href: "/workspace/activity", icon: Clock3 },
    { label: "Integrations", href: "/workspace/integrations", icon: Cpu },
  ]},
];

const mobileItems = [
  { label: "Home", href: "/workspace", icon: Activity },
  { label: "Projects", href: "/workspace/projects", icon: FolderKanban },
  { label: "Tasks", href: "/workspace/tasks", icon: ListTodo },
  { label: "AI assistant", href: "/workspace/assistant", icon: MessageSquare },
  { label: "Research", href: "/workspace/research", icon: BookOpen },
];

export default function WorkspaceNavigation({ activeHref }: { activeHref: string }) {
  return <>
    <aside className="sidebar" aria-label="Workspace navigation">
      <Link href="/" className="brand">
        <span className="brand-mark">BB</span>
        <span><span className="brand-name">BIKASH OS</span><span className="brand-sub" style={{display:"block"}}>PERSONAL OPERATING SYSTEM</span></span>
      </Link>
      {groups.map(group => <div key={group.label}>
        <div className="nav-label">{group.label}</div>
        {group.items.map(({label,href,icon:Icon}) => <Link key={href} href={href} className={`nav-link ${activeHref===href?"active":""}`} aria-current={activeHref===href?"page":undefined}>
          <Icon size={16} aria-hidden="true"/><span>{label}</span>
        </Link>)}
      </div>)}
      <div className="sidebar-bottom">
        <div className="nav-label">SYSTEM</div>
        <Link className={`nav-link ${activeHref==="/workspace/settings"?"active":""}`} href="/workspace/settings"><Settings2 size={16}/>Settings</Link>
        <Link className="nav-link" href="/login"><ShieldCheck size={16}/>Owner sign-in</Link>
        <div className="profile-chip"><div className="avatar">BB</div><div><div className="profile-name">Bikash Bhattarai</div><div className="profile-role">Owner workspace</div></div></div>
      </div>
    </aside>
    <nav className="mobile-bottom-nav" aria-label="Primary mobile navigation">
      {mobileItems.map(({label,href,icon:Icon}) => <Link key={href} href={href} className={activeHref===href?"active":""} aria-current={activeHref===href?"page":undefined}>
        <Icon size={18} aria-hidden="true"/><span>{label}</span>
      </Link>)}
    </nav>
  </>;
}
