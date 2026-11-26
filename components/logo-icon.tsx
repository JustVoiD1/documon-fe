
type LogoIconProps = {
    height?: number | string;
    width?: number | string;
    className?: string;
};

export default function LogoIcon({
    height = 100,
    width = 100,
    className,
}: LogoIconProps) {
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
            className={className + " scale-200"}
            aria-hidden="true"

        >
            <circle cx="12" cy="12" r="5.2" strokeWidth={0.1} />
            <circle cx="12" cy="12" r="2.5" strokeWidth={0.1} />

            <g className="origin-center">
                <path d="M12 5.67 L16.33 13.17 L7.67 13.17 Z" transform="translate(0, 1.32)" />
            </g>

            <g className="origin-center scale-50">
                <path d="M12 18.33 L7.67 10.83 L16.33 10.83 Z" transform="translate(0, -1.5)" />
            </g>
        </svg>
    );
}
