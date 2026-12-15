export default function InnerHtml({ html }: { html: string }) {
  return (
      <div dangerouslySetInnerHTML={{ __html: html }} />
  );
}