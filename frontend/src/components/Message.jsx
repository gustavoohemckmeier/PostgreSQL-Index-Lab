export default function Message({ type = 'info', children }) {
  return <div className={`message ${type}`}>{children}</div>;
}
