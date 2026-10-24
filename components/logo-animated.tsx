
type LogoAnimatedProps = {
    height?: number | string;
    width?: number | string;
    className?: string;
};

export default function LogoAnimated({
    height = 200,
    width = 200,
    className,
}: LogoAnimatedProps) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={width}
            height={height}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#a3a3a3"
            strokeWidth={0.1}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"

        >
            <circle cx="12" cy="12" r="5.2" strokeWidth={0.1} />
            <circle cx="12" cy="12" r="2.5" strokeWidth={0.1} />

            <g className="origin-center animate-[spin_2s_linear_infinite]">
                <path d="M12 5.67 L16.33 13.17 L7.67 13.17 Z" transform="translate(0, 1.32)" />
            </g>

            <g className="origin-center animate-[spin_4s_linear_infinite_reverse] scale-50">
                <path d="M12 18.33 L7.67 10.83 L16.33 10.83 Z" transform="translate(0, -1.5)" />
            </g>
        </svg>
    );
}
