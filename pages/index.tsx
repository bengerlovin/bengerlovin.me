import PageContainer from '@/layouts/PageContainer';
import PageSection from '@/layouts/PageSection';
import SpecialLink from '@/components/SpecialLink';
import getSpotifyPlayHistory from '@/lib/spotify';
import getGoodreadsStats from '@/lib/goodreads';
import getClaudeStats from '@/lib/claude';
import Head from 'next/head';
import PageHeading from '@/components/PageHeading';
import ContactForm from '@/components/ContactForm';
import JobSearchStatus from '@/components/JobSearchStatus';
import Image from 'next/image';
import ProjectHeading from '@/components/ProjectHeading';
import profilePic from '../public/images/profile-pic-full-rounded.png';

type HomeProps = {
  claudePrompts: number;
  booksLastYear: number;
  goodreadsUrl: string;
  playbackTime: number;
  catPetCount: number;
};

export default function Home({
  claudePrompts,
  booksLastYear,
  goodreadsUrl,
  playbackTime,
  catPetCount,
}: HomeProps) {
  return (
    <div>
      <Head>
        <title>Ben Gerlovin Portfolio</title>
        <meta name="viewport" content="initial-scale=1.0, width=device-width" />
        <meta
          name="description"
          content="Personal portfolio site for Ben Gerlovin, backend developer, cat-lover."
        />
      </Head>
      <PageContainer>
        {/* Intro With Name, Bio, Picture */}
        <PageSection margin="-mt-6 md:-mt-0 mb-6">
          <div className="flex flex-col items-center gap-y-9 md:flex-row-reverse md:items-center md:gap-x-3">
            <div className="block p-1 rounded-full profile-pic-background">
              <div className="flex-shrink-0 block w-[156px] h-[156px] p-1 bg-white rounded-full md:h-32 md:w-32">
                <Image
                  alt="Ben Gerlovin profile picture portrait photo"
                  priority
                  src={profilePic}
                  height={2015}
                  width={2015}
                  className="rounded-full"
                  placeholder="empty"
                  layout="responsive"
                />
              </div>
            </div>
            <PageHeading>
              Hey, I'm Ben. I'm a backend developer currently working on Google Flights at{' '}
              <SpecialLink href="https://careers.google.com/locations/montreal/" variant="blue">
                Google.
              </SpecialLink>
            </PageHeading>
          </div>
        </PageSection>

        {/* Current Updates = API Calls */}
        <PageSection>
          <div className="mt-4 text-xl text-gray-700 md:mt-3">
            <p>
              Lately, I've{' '}
              <SpecialLink variant="purple" href="https://claude.ai">
                asked {claudePrompts} totally reasonable questions to Claude this month
              </SpecialLink>
              ,{' '}
              <SpecialLink variant="yellow" href={goodreadsUrl}>
                read {booksLastYear} {booksLastYear === 1 ? 'book' : 'books'} on Goodreads
              </SpecialLink>{' '}
              this past year, listened to{' '}
              <SpecialLink variant="rose" href="https://open.spotify.com/">
                {playbackTime} minutes of music on Spotify
              </SpecialLink>
              , and{' '}
              <SpecialLink variant="green" href="/kitty">
                given my cat {42}+ treats
              </SpecialLink>
              .
            </p>
          </div>
        </PageSection>

        {/* Get In Touch Section */}
        <PageSection margin="mt-14">
          <ProjectHeading classes="mb-4">Have A Question?</ProjectHeading>

          <p className="mb-6 text-lg tracking-tight text-gray-600">
            To recruiters: I am <JobSearchStatus status={'not-searching'} />. To everyone else:
            feel free to get in touch about anything! Always happy to chat :)
          </p>

          <ContactForm />
        </PageSection>
      </PageContainer>
    </div>
  );
}

export async function getStaticProps() {
  const [recentPlaybackTime, goodreadsStats, claudeStats] = await Promise.all([
    getSpotifyPlayHistory(),
    getGoodreadsStats(),
    getClaudeStats(),
  ]);

  const catPetCount = 324;

  return {
    props: {
      claudePrompts: claudeStats.promptCount,
      booksLastYear: goodreadsStats.booksLastYear,
      goodreadsUrl: goodreadsStats.profileUrl,
      playbackTime: recentPlaybackTime,
      catPetCount,
    },
    revalidate: 3600,
  };
}
