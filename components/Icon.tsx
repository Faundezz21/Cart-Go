// iconos solidos de la tienda
const paths: Record<string, string> = {
  cart: '<path d="M1 2.5h4.2l.7 3H23l-2.6 10a2 2 0 0 1-1.9 1.5H9.2a2 2 0 0 1-1.9-1.5L4.1 4.5H1z"/><circle cx="9.5" cy="20.5" r="2"/><circle cx="18" cy="20.5" r="2"/>',
  user: '<circle cx="12" cy="7.5" r="4.6"/><path d="M3 21.5c0-4.6 4-7.7 9-7.7s9 3.1 9 7.7z"/>',
  search: '<path d="M10.5 2.5a8 8 0 0 1 6.5 12.7l5 5-2.1 2.1-5-5A8 8 0 1 1 10.5 2.5zm0 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/>',
  heart: '<path d="M12 21.2 10.5 19.9C5.3 15.3 2 12.3 2 8.6 2 5.5 4.4 3.2 7.4 3.2c1.8 0 3.5.8 4.6 2.2 1.1-1.4 2.8-2.2 4.6-2.2 3 0 5.4 2.3 5.4 5.4 0 3.7-3.3 6.7-8.5 11.3z"/>',
  truck: '<path d="M1 4.5h13.5v10.5H1z"/><path d="M15.5 7.5h4.2L23 11.4V15h-7.5z"/><circle cx="5.5" cy="18" r="2.6"/><circle cx="18.5" cy="18" r="2.6"/>',
  shield: '<path d="M12 1.5 3.5 4.8v6.4c0 5.3 3.6 10 8.5 11.3 4.9-1.3 8.5-6 8.5-11.3V4.8zm-1.2 14.7-4-4 1.7-1.7 2.3 2.3 4.9-4.9 1.7 1.7z"/>',
  refresh: '<path d="M12 4V1L6.5 5.5 12 10V7a5 5 0 1 1-5 5H4a8 8 0 1 0 8-8z"/>',
  chat: '<path d="M2 5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-6 4.5z"/>',
  trash: '<path d="M9 2h6l1 2h5v2.4H3V4h5z"/><path d="M4.8 8h14.4l-1.1 12.5a1.7 1.7 0 0 1-1.7 1.5H7.6a1.7 1.7 0 0 1-1.7-1.5z"/>',
  menu: '<rect x="3" y="4.6" width="18" height="2.6" rx="1.3"/><rect x="3" y="10.7" width="18" height="2.6" rx="1.3"/><rect x="3" y="16.8" width="18" height="2.6" rx="1.3"/>',
  x: '<path d="M5.6 3.7 12 10.1l6.4-6.4 2 2-6.4 6.3 6.4 6.4-2 2-6.4-6.4-6.4 6.4-2-2 6.4-6.4-6.4-6.3z"/>',
  check: '<path d="M9 15.8 4.9 11.7l-2.1 2.1L9 20 21.2 7.8 19.1 5.7z"/>',
  grid: '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>',
  box: '<path d="M12 1.6 2.6 6.3 12 11l9.4-4.7z"/><path d="M2 8v9.8l9 4.5v-9.8zM22 8l-9 4.5v9.8l9-4.5z"/>',
  users: '<circle cx="9" cy="7.8" r="4"/><path d="M1 21c0-4 3.6-6.8 8-6.8s8 2.8 8 6.8z"/><circle cx="17.6" cy="7.4" r="3.2"/><path d="M18.6 13.4c2.7.5 4.4 2.7 4.4 5.6V21h-4.2c0-2.9-1-5.4-2.9-6.9.8-.4 1.7-.6 2.7-.7z"/>',
  tag: '<path d="M2 3.2A1.2 1.2 0 0 1 3.2 2h8.4l10 10a1.6 1.6 0 0 1 0 2.2l-7.4 7.4a1.6 1.6 0 0 1-2.2 0L2 11.6zM7 5.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6z"/>',
  chart: '<rect x="3" y="12" width="4.5" height="9" rx="1"/><rect x="9.8" y="6.5" width="4.5" height="14.5" rx="1"/><rect x="16.5" y="2.5" width="4.5" height="18.5" rx="1"/>',
  logout: '<path d="M3 3h9v2.6H5.6v12.8H12V21H3z"/><path d="M16 6.5 21.5 12 16 17.5v-3.9H9v-3.2h7z"/>',
  folder: '<path d="M2 5.2a1.7 1.7 0 0 1 1.7-1.7h5.8l2.2 2.6h8.6A1.7 1.7 0 0 1 22 7.8v10.5a1.7 1.7 0 0 1-1.7 1.7H3.7A1.7 1.7 0 0 1 2 18.3z"/>',
  store: '<path d="M3.4 3h17.2l1.4 5.3a3 3 0 0 1-5 2.4 3 3 0 0 1-5 0 3 3 0 0 1-5 0 3 3 0 0 1-5-2.4z"/><path d="M4 12.6a4.6 4.6 0 0 0 4-.4 4.6 4.6 0 0 0 4 0 4.6 4.6 0 0 0 4 0 4.6 4.6 0 0 0 4 .4V21h-6v-5h-4v5H4z"/>',
  plus: '<path d="M10.6 3h2.8v7.6H21v2.8h-7.6V21h-2.8v-7.6H3v-2.8h7.6z"/>',
  edit: '<path d="M3 17.3V21h3.7L17.8 9.9l-3.7-3.7zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8 3.7 3.7z"/>',
  arrow: '<path d="M3.5 10.6h12.1l-4.9-4.9 2-2L21 12l-8.3 8.3-2-2 4.9-4.9H3.5z"/>',
  dollar: '<path d="M10.6 1.5h2.8v2.2c2.2.3 3.9 1.5 4.6 3.6l-2.6 1c-.5-1.3-1.6-2-3.3-2-1.6 0-2.6.7-2.6 1.7 0 1 .8 1.5 3.2 2 3.4.7 5.4 1.9 5.4 4.7 0 2.4-1.8 4-4.7 4.4v2.4h-2.8v-2.4c-2.6-.4-4.4-1.9-5-4.2l2.7-.9c.5 1.6 1.8 2.5 3.8 2.5 1.8 0 2.9-.7 2.9-1.8 0-1-.8-1.5-3.4-2.1-3.1-.7-5.1-1.8-5.1-4.5 0-2.2 1.7-3.8 4.1-4.2z"/>',
};

export type IconName = keyof typeof paths;

export default function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return (
    <svg
      className="icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      fillRule="evenodd"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: paths[name] ?? '' }}
    />
  );
}
