import React from 'react';

const DropletIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.62a8.983 8.983 0 013.362-3.867 8.262 8.262 0 013-.539z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a8.25 8.25 0 006.038-13.952 8.287 8.287 0 01-3 2.572 8.983 8.983 0 00-3.362 3.867 8.262 8.262 0 00-3 .539A8.252 8.252 0 0012 21z" />
    </svg>
);

export default DropletIcon;
