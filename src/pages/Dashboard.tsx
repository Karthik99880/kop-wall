import Ticker from '@/components/Ticker';
import Hero from '@/components/Hero';
import { Honours } from '@/components/Honours';
import KitPicker from '@/components/KitPicker';
import SectionNav, { type SectionItem } from '@/components/SectionNav';
import Footer from '@/components/Footer';
import NextMatch from '@/components/sections/NextMatch';
import Form from '@/components/sections/Form';
import Table from '@/components/sections/Table';
import Fixtures from '@/components/sections/Fixtures';
import Progression from '@/components/sections/Progression';
import Squad from '@/components/sections/Squad';
import Tactics from '@/components/sections/Tactics';
import Newsstand from '@/components/sections/Newsstand';
import Transfers from '@/components/sections/Transfers';
import '@/features.css';

const SECTIONS: SectionItem[] = [
  { id: 'next', n: '01', label: 'Next match' },
  { id: 'form', n: '02', label: 'Form' },
  { id: 'table', n: '03', label: 'Table' },
  { id: 'fixtures', n: '04', label: 'Fixtures' },
  { id: 'progress', n: '05', label: 'Progression' },
  { id: 'squad', n: '06', label: 'Squad' },
  { id: 'tactics', n: '07', label: 'Tactics' },
  { id: 'newsstand', n: '08', label: 'Newsstand' },
  { id: 'transfers', n: '09', label: 'Transfers' },
];

export default function Dashboard() {
  return (
    <>
      <Ticker />
      <Hero />
      <Honours />
      <KitPicker />
      <SectionNav sections={SECTIONS} />
      <NextMatch />
      <Form />
      <Table />
      <Fixtures />
      <Progression />
      <Squad />
      <Tactics />
      <Newsstand />
      <Transfers />
      <Footer />
    </>
  );
}
