import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Activity, ArrowLeft, ArrowRight, ArrowUpRight, Bell, Boxes, ChartNoAxesCombined, Database, GitBranch, Github, Layers, Maximize2, Server, ShieldCheck, Terminal } from 'lucide-react';
import { projects, type Project } from '@/content/projects';
import { assetPath } from '@/lib/asset-path';

const kubePilotTechIcons = {
  Kubernetes: Boxes, 'Docker Desktop': Boxes, Terraform: Layers, Helm: Layers, Kustomize: Layers,
  'GitHub Actions': GitBranch, Prometheus: Activity, Grafana: ChartNoAxesCombined,
  Loki: Database, Alloy: Database, Alertmanager: Bell, Nginx: Server, Trivy: ShieldCheck, PowerShell: Terminal,
};

export function generateStaticParams() {
  return projects.map(project => ({ slug: project.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find(item => item.slug === slug);
  return { title: project?.name ?? 'Project not found', description: project?.summary };
}

function ProjectMedia({ project }: { project: Project }) {
  if (!project.gallery) return null;
  const titleId = `${project.slug}-media-title`;

  return (
    <section className={`project-media project-media-${project.slug}`} aria-labelledby={titleId}>
      <span className="eyebrow">PROJECT VISUALS</span>
      <h2 id={titleId}>{project.galleryTitle}</h2>
      <p>{project.galleryIntro} Open any image to inspect it at full resolution.</p>
      <div className="diagram-gallery">
        {project.gallery.map((image, index) => (
          <figure className={index === 0 ? 'diagram-featured' : undefined} key={image.src}>
            <a href={assetPath(image.src)} target="_blank" rel="noopener noreferrer" aria-label={`Open full-size ${image.caption}`}>
              <img src={assetPath(image.src)} alt={image.alt} width={image.width} height={image.height} loading={index ? 'lazy' : 'eager'} />
              <span className="diagram-expand" aria-hidden="true"><Maximize2 size={13} /> Full size</span>
            </a>
            <figcaption>{image.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export default async function Detail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find(item => item.slug === slug);
  if (!project) notFound();
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const hasLinks = project.website || project.github;

  return (
    <main id="main" className="inner-page section detail-page">
      <Link className="text-link" href="/projects"><ArrowLeft size={15} /> All projects</Link>
      <span className="eyebrow page-eyebrow">{project.category}</span>
      <h1>{project.name}<span className="tiny-dot">.</span></h1>
      <p className="page-intro">{project.summary}</p>

      {hasLinks && (
        <div className="detail-links">
          {project.website && <a className="pill-link filled" href={project.website} target="_blank" rel="noopener noreferrer">Visit website <ArrowUpRight size={15} /></a>}
          {project.github && <a className="pill-link" href={project.github} target="_blank" rel="noopener noreferrer"><Github size={15} /> {project.repositoryPrivate ? 'Private repository (access required)' : 'View source'} <ArrowUpRight size={15} /></a>}
        </div>
      )}

      {project.metrics && (
        <section className="project-metrics" aria-label="Verified KubePilot results">
          <span className="eyebrow">VERIFIED LOCAL RESULTS</span>
          <div className="project-metrics-grid">{project.metrics.map(metric => (
            <div key={metric.label}><strong>{metric.value}</strong><span>{metric.label}</span></div>
          ))}</div>
        </section>
      )}

      {project.gallery && !project.galleryAfterDetails ? (
        <ProjectMedia project={project} />
      ) : project.image && project.imageLabel ? (
        <figure className="detail-image">
          <img src={assetPath(project.image)} alt={project.imageLabel} width={1440} height={900} />
          <figcaption>{project.imageLabel}</figcaption>
        </figure>
      ) : null}

      <div className="detail-grid">
        <div>
          <span className="eyebrow">THE PROJECT</span>
          <h2>{project.overviewTitle ?? 'Built with purpose.'}</h2>
          <p>{project.description}</p>
          <h3>Project highlights</h3>
          <ul className="feature-list">{project.features.map(feature => <li key={feature}>{feature}</li>)}</ul>
          <p className="source-note">{project.note}</p>
        </div>
        <aside>
          {project.timeline && (
            <div className="project-facts">
              <span className="eyebrow">TIMELINE</span>
              <p>{project.timeline}</p>
            </div>
          )}
          {project.status && (
            <div className="project-facts">
              <span className="eyebrow">STATUS</span>
              <p>{project.status}</p>
            </div>
          )}
          <span className="eyebrow">TECHNOLOGY</span>
          <div className="tags">{project.stack.map(item => {
            const Icon = project.slug === 'kubepilot' ? kubePilotTechIcons[item as keyof typeof kubePilotTechIcons] : undefined;
            return <span key={item} className={Icon ? 'technology-tag' : undefined}>{Icon && <Icon size={15} strokeWidth={1.8} aria-hidden="true" />}{item}</span>;
          })}</div>
          {project.sources.length > 0 && (
            <>
              <span className="eyebrow sources-label">VERIFIED REFERENCES</span>
              {project.sources.map(source => <a className="source-link" key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">{source.label}<ArrowUpRight size={14} /></a>)}
            </>
          )}
        </aside>
      </div>

      {project.sections && (
        <section className="project-detail-sections" aria-label="Project details">
          {project.sections.map(section => (
            <div key={section.eyebrow}>
              <span className="eyebrow">{section.eyebrow}</span>
              <h2>{section.title}</h2>
              <ul>{section.items.map(item => <li key={item}>{item}</li>)}</ul>
            </div>
          ))}
        </section>
      )}

      {project.galleryAfterDetails && <ProjectMedia project={project} />}

      <Link className="next-project-link" href={`/projects/${next.slug}`}>
        <span><small className="eyebrow">NEXT PROJECT</small><strong>{next.name}</strong></span>
        <ArrowRight size={30} />
      </Link>
    </main>
  );
}
