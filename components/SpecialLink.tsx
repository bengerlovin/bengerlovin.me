import Link from 'next/link';

type SpecialLinkProps = {
    children: React.ReactNode;
    variant?: 'blue' | 'yellow' | 'green' | 'purple' | 'rose';
    href?: string;
    target?: '_blank' | '_self';
};

const VARIANT_CLASSES: Record<NonNullable<SpecialLinkProps['variant']>, string> = {
    blue: 'decoration-blue-500 hover:bg-blue-100 hover:text-blue-800',
    yellow: 'decoration-yellow-500 hover:bg-yellow-100 hover:text-yellow-800',
    green: 'decoration-green-500 hover:bg-green-100 hover:text-green-800',
    purple: 'decoration-violet-500 hover:bg-violet-100 hover:text-violet-800',
    rose: 'decoration-rose-500 hover:bg-rose-100 hover:text-rose-800',
};

const SpecialLink = ({ children, variant = 'blue', href, target }: SpecialLinkProps) => {
    const destination = href ?? '#';
    const isInternal = destination.startsWith('/');
    const targetValue = target ?? (isInternal ? '_self' : '_blank');
    const classes = `transition-all ease-in-out underline duration-[205ms] rounded-sm decoration-2 ${VARIANT_CLASSES[variant]}`;

    if (isInternal) {
        return (
            <Link legacyBehavior href={destination} passHref>
                <a target={targetValue} className={classes}>
                    {children}
                </a>
            </Link>
        );
    }

    return (
        <a
            href={destination}
            target={targetValue}
            rel={targetValue === '_blank' ? 'noopener noreferrer' : undefined}
            className={classes}
        >
            {children}
        </a>
    );
};

export default SpecialLink;
