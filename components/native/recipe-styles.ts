// The site's own visual recipe, written by the design stage and owned by the
// site's engineer from then on. PageRenderer links it in every page's <head>.
// The page's geometry is the platform's layout kit (app/frame.css); the site's
// look is this recipe and the styles its engineer writes. Rules that fetch,
// execute or cover the page are not allowed in it.
export const recipeStyles: string = ":root{--background:#70dfdb;--surface:#ffffff;--text:#102e36;--accent:#064957;--on-accent:#ffffff;--line:#487079;--radius:12px}body{background:var(--background);color:var(--text);font-family:Arial,sans-serif}h1,h2,h3{font-family:'Barlow',sans-serif}td,input,output{font-variant-numeric:tabular-nums}:focus-visible{outline:3px solid #102e36;outline-offset:3px}.ss-primary:hover{background:#053541}.ss-primary:active{transform:translateY(2px)}[aria-disabled=true],:disabled{opacity:.55}";
