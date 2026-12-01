import fs from 'fs';
import path from 'path';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import PageContainer from '@/layouts/PageContainer';
import PageSection from '@/layouts/PageSection';
import PageSubHeading from '@/components/Navigation/PageSubHeading';
import Text from '@/components/Text';

type KittyProps = {
  imagePath: string | null;
};

const KITTY_CANDIDATES = ['kitty.jpg', 'kitty.jpeg', 'kitty.png', 'kitty.webp'];

export default function Kitty({ imagePath }: KittyProps) {
  return (
    <>
      <Head>
        <title>Kitty Tax | Ben Gerlovin Portfolio</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
      </Head>
      <PageContainer>
        <PageSection fullWidth>
          <PageSubHeading>Kitty Tax</PageSubHeading>
          <Text classes="mb-6">
            As promised, here is the reason I get very little done when working from home.
          </Text>

          {imagePath ? (
            <div className="w-full p-2 border-[2.5px] border-gray-100 rounded-lg shadow-soft">
              <Image
                src={imagePath}
                alt="Ben Gerlovin's cat"
                width={1200}
                height={900}
                layout="responsive"
                priority
                className="rounded-md"
              />
            </div>
          ) : (
            <div className="w-full p-8 text-center border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
              <p className="text-base text-gray-600">
                Drop a kitty photo at{' '}
                <code className="px-1.5 py-0.5 text-sm text-pink-600 bg-gray-200/60 rounded">
                  public/images/kitty.jpg
                </code>{' '}
                and it will appear right here.
              </p>
            </div>
          )}

          <div className="mt-8">
            <Link legacyBehavior href="/" passHref>
              <a className="text-base tracking-tight text-blue-800 underline transition-colors duration-200 hover:text-blue-500">
                &larr; Back home
              </a>
            </Link>
          </div>
        </PageSection>
      </PageContainer>
    </>
  );
}

export async function getStaticProps() {
  const imagesDir = path.join(process.cwd(), 'public', 'images');
  const found = KITTY_CANDIDATES.find((file) => fs.existsSync(path.join(imagesDir, file)));

  return {
    props: {
      imagePath: found ? `/images/${found}` : null,
    },
  };
}
