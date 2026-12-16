import InnerHtml from '../../components/custom/InnerHTML';

export default function JobDetailSection({
  number,
  title,
  content,
}: {
  number: string;
  title: string;
  content?: string;
}) {
  return (
    <section className="job-detail-section">
      <div className="detail-section-heading">
        <span>{number}</span>
        <h2>{title}</h2>
      </div>
      <ul>
        <InnerHtml html={content || ''} />
      </ul>
    </section>
  );
}