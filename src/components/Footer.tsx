import { Link } from 'wouter';
import MonoLabel from '@/components/ui/MonoLabel';

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <p>Unofficial fan project. Not affiliated with or endorsed by any club or league.</p>
        <MonoLabel><Link href="/legal">Legal</Link></MonoLabel>
      </div>
    </footer>
  );
}
