import "./Header.css";

export default function Header() {
  return (
    <header className="header">
      <a href="/" className="logo">
        <span className="logo-icon">Q</span>
        <span className="logo-text">QCreate</span>
      </a>
      <p className="tagline">Instagram ad creator</p>
    </header>
  );
}
