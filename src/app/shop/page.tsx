import type { Metadata } from 'next';
import React from 'react';
import { SITE } from '../../config/site.js';
import { ShopContent } from '../../views/ShopPage.js';
import { PageTopics } from '../../components/PageTopics.js';

export const metadata: Metadata = {
  title: { absolute: 'Australian Prop Money for Sale From $115 | PROPPS' },
  description:
    'Australian prop money for sale: $5 to $100 specimen notes, stacks and film packs. Buy online from $115, $150 minimum order, free delivery over $500.',
  keywords: SITE.keywords,
  alternates: { canonical: `https://${SITE.domain}/shop/` },
};

export default function Page() {
  return (
    <>
      <ShopContent />
      <PageTopics target="/shop" name="the full prop money catalog" />
    </>
  );
}
