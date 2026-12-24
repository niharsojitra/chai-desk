export default function Card({ label, title, children, className = '' }) {
  return (
    <section className={'card ' + className}>
      {label && <small>{label}</small>}
      {title && <h2>{title}</h2>}
      {children}
    </section>
  );
}
