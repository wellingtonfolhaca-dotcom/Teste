import React from 'react';

const SamsungHealthIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" {...props} fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1.5 15.5v-4l-1.5 1.5-1.41-1.41L12 9.17l4.41 4.42-1.41 1.41-1.5-1.5v4h-3z" />
        <circle cx="12" cy="6.5" r="1.5" />
    </svg>
);

export default SamsungHealthIcon;