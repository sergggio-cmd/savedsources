// Source avatar: the logo when there is one, otherwise the initials on a neutral circle.
export default function Avatar({ source, size = 24 }) {
  if (source.logo) return <img className="ss-av" src={source.logo} width={size} height={size} alt="" style={{ '--av': `${size}px` }} />;
  const initials = source.name.replace(/^The /, '').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  return <span className="ss-av ss-av--initials" aria-hidden="true" style={{ '--av': `${size}px`, fontSize: size * 0.4 }}>{initials}</span>;
}
