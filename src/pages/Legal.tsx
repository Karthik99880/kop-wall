import { Link } from 'wouter';
import Footer from '@/components/Footer';
import MonoLabel from '@/components/ui/MonoLabel';
import { SITE_NAME } from '@/lib/site';

export default function Legal() {
  return (
    <>
      <div className="wrap legal">
        <MonoLabel style={{ display: 'block', marginBottom: 20 }}>Legal</MonoLabel>
        <h2>An unofficial fan project</h2>
        <p>{SITE_NAME} is an independent, fan-made dashboard. It is not affiliated with, authorised or endorsed by any football club, league or competition.</p>
        <p>All names are used for identification only and belong to their owners. Match data comes from third-party sources and may be delayed or wrong.</p>
        <p>No account is needed and nothing is tracked. Your kit choice is saved in your own browser.</p>
        <MonoLabel><Link href="/">Back to the dashboard</Link></MonoLabel>
      </div>
      <Footer />
    </>
  );
}
