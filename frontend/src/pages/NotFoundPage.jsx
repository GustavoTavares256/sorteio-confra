import { Link } from 'react-router-dom';
import Dice from '../components/Dice.jsx';

export default function NotFoundPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-5 text-center">
      <div>
        <Dice size={90} />
        <h1 className="mt-14 font-display text-5xl font-semibold text-gold-100">Página não encontrada</h1>
        <p className="mt-3 text-gold-100/55">O dado rolou para um lugar que não existe.</p>
        <Link to="/" className="mt-6 inline-block text-gold-300 underline-offset-4 hover:underline">Voltar ao início</Link>
      </div>
    </main>
  );
}
