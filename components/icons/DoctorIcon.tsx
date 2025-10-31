import React from 'react';

const DoctorIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 12.75h.008v.008H12v-.008z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15a2.25 2.25 0 00-2.25 2.25v.75H12a.75.75 0 00.75-.75V15h-3a.75.75 0 00-.75.75v3.75a.75.75 0 00.75.75h6a.75.75 0 00.75-.75V15.75a.75.75 0 00-.75-.75h-3.75a.75.75 0 00-.75.75v.75H12a2.25 2.25 0 002.25-2.25V15A2.25 2.25 0 0012 12.75z" />
    </svg>
);

export default DoctorIcon;
