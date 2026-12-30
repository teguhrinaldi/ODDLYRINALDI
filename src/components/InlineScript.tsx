export default function InlineScript({ html }: { readonly html: string }) {
  // Render the same script on the server and in the hydrated document.
  // The early marker only reads sessionStorage and updates an HTML data attribute.
  return <script type="text/javascript" dangerouslySetInnerHTML={{ __html: html }} />;
}
