import React from 'react';

const PillIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.429 9.75L2.25 15l4.179 5.25m0-5.25h13.5M21.75 15l-4.179-5.25M6.429 9.75L2.25 15l4.179 5.25m0-5.25h13.5m0-13.5L12 3m5.25 2.25L12 9.75" />
    </svg>
);

export default PillIcon;
