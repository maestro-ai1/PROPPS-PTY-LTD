import type { Metadata } from 'next';
import React from 'react';
import { SITE } from '../config/site.js';
import { JsonLd } from '../components/JsonLd.js';
import { HomeContent } from '../views/HomePage.js';
import { PageTopics } from '../components/PageTopics.js';

export const metadata: Metadata = {
  title: { absolute: 'Australian Prop Money: Buy Online From $115 | PROPPS' },
  description:
    'Buy Australian prop money online: specimen-marked notes and stacks for film, TV and photo shoots. From $115, orders from $150, free delivery $500+.',
  keywords: SITE.keywords,
};

export default function Page() {
  return (
    <>
      <JsonLd type="homepage" />
      <HomeContent />
      <PageTopics target="/" name="Australian prop money" />
    </>
  );
}
