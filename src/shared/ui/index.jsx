export function Title({ title, subtitle, action }) {
  return <div className="page-title"><div><h2>{title}</h2><p>{subtitle}</p></div>{action}</div>;
}

export function Metric({ label, value }) {
  return <div className="card metric"><small>{label}</small><strong>{value}</strong></div>;
}

export function Splash({ text }) {
  return <div className="auth-page"><div className="auth-card"><h1>{text}</h1></div></div>;
}

export function Banner({ type, text, onClose }) {
  return <div className={`banner ${type}`}><span>{text}</span><button onClick={onClose}>Dismiss</button></div>;
}
