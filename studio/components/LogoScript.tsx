/** Runs before the page is painted: is this the visitor's first page this visit? The portfolio shares the same note. */
export const LOGO_SCRIPT = `try{if(!sessionStorage.getItem("sm-logo")){sessionStorage.setItem("sm-logo","1");if(!matchMedia("(prefers-reduced-motion:reduce)").matches)document.documentElement.dataset.logo="full"}}catch(e){}`;

export function LogoScript() {
  return <script dangerouslySetInnerHTML={{ __html: LOGO_SCRIPT }} />;
}
