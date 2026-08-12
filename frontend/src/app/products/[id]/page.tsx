// app/products/[id]/page.tsx
import { Metadata } from 'next';

type Props = {
  params: Promise<{ id: string }>;
};

// Next.js automatically dedupes fetch requests across generateMetadata and your Page component
async function fetchProduct(id: string) {
  const res = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`);
  return res.json();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params; // Await params asynchronously in modern Next.js versions
  const product = await fetchProduct(id);

  return {
    title: `${product.title} | MyStore`,
    description: product.description,
    alternates: {
      canonical: `https://jsonplaceholder.typicode.com/posts/${id}`,
    },
    openGraph: {
      title: product.title,
      description: product.description,
      images: [{ url: product.imageUrl }],
      
    },
  };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  const product = await fetchProduct(id);
  
  return <main><h1>{product.title}</h1></main>;
}
