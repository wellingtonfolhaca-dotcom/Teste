import React from 'react';

const ChartIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3v11.25A2.25 2.25 0 006 16.5h12M3.75 3h16.5M3.75 12h16.5m-16.5 4.5h16.5M12 3v13.5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 7.5h.01M12 7.5h.01M16.5 7.5h.01" />
    </svg>
);

export default ChartIcon;