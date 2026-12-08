import { Link } from 'react-router-dom';
import { Construction } from 'lucide-react';
import PageHeading from '../components/ui/PageHeading';

export default function PlannedPage({ title, description, steps }: { title: string; description: string; steps: string[] }) {
  return <>
    <PageHeading eyebrow="CLINIC OPERATIONS" title={title} description={description} />
    <section className="panel planned-panel"><span className="feature-icon"><Construction size={26} aria-hidden="true" /></span><span className="planned-label">In development</span><h2>{title} workflow</h2><p>This workspace is prepared for the next implementation phase. No patient records or actions are available here yet.</p><div className="planned-steps">{steps.map((step, i) => <div key={step}><span>{i + 1}</span>{step}</div>)}</div><Link to="/" className="secondary-button">Back to overview</Link></section>
  </>;
}
