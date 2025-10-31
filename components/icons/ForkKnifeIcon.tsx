import React from 'react';

const ForkKnifeIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 8.25h13.5m-13.5 7.5h13.5m-1.875-13.5a1.875 1.875 0 011.875-1.875h.375a1.875 1.875 0 011.875 1.875v13.5a1.875 1.875 0 01-1.875 1.875h-.375a1.875 1.875 0 01-1.875-1.875V2.25z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 2.25a.375.375 0 11.75 0v19.5a.375.375 0 11-.75 0V2.25z" />
    </svg>
);

export default ForkKnifeIcon;