import React from 'react';

const RulerIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 3.75V16.5m-13.5 0h13.5m-13.5 0l-1.409-1.409a1.875 1.875 0 010-2.652l4.95-4.95a1.875 1.875 0 012.652 0L12 11.25m-8.25 5.25v-2.625m5.25-11.25l-4.95-4.95a1.875 1.875 0 00-2.652 0L2.25 6.75m14.25 9.75l-4.95-4.95a1.875 1.875 0 010-2.652l1.409-1.409m3.541 7.061a1.875 1.875 0 000-2.652l-2.121-2.121a1.875 1.875 0 00-2.652 0l-1.409 1.409" />
    </svg>
);

export default RulerIcon;
