import React from 'react';

const VaccineIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.621a2.25 2.25 0 01-1.07 1.918l-1.52 1.013-1.52-1.013a2.25 2.25 0 01-1.07-1.918V3.104m6.363 6.364l1.06-1.06a2.25 2.25 0 00-3.182-3.182l-1.06 1.06m2.122 2.122L15 7.5M12 12.75l-2.121-2.121" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12.75 6.034h-1.5V4.534h1.5m4.343 4.343l-1.5-1.5m-1.5 1.5l1.5-1.5M9 21v-1.5a2.25 2.25 0 012.25-2.25h1.5a2.25 2.25 0 012.25 2.25V21" />
    </svg>
);

export default VaccineIcon;
