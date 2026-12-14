import Logo from './Logo.jsx';

export default function Header({ children }) {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
      <Logo />
      {children}
    </header>
  );
}
