import React, { useState } from 'react';
import { UserProfile } from '../types';
import DarkModeIcon from './icons/DarkModeIcon';
import LightModeIcon from './icons/LightModeIcon';
import UserIcon from './icons/UserIcon';

interface HeaderProps {
  onProfileClick: () => void;
  profiles: UserProfile[];
  activeProfile: UserProfile | undefined;
  onSwitchProfile: (id: string) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  isOnline: boolean;
}

const Header: React.FC<HeaderProps> = ({ onProfileClick, profiles, activeProfile, onSwitchProfile, isDarkMode, onToggleDarkMode, isOnline }) => {
  const [isProfileSwitcherOpen, setProfileSwitcherOpen] = useState(false);

  return (
    <div className="sticky top-0 z-40 no-print">
      <header className="bg-white dark:bg-slate-800 shadow-md">
        <div className="container mx-auto px-4 md:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
              </svg>
              <h1 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-slate-100">
                  Histórico de Saúde <span className="text-blue-600">com IA</span>
              </h1>
          </div>
          <div className="flex items-center space-x-2 md:space-x-4">
              <div className="relative">
                  <button 
                      onClick={() => setProfileSwitcherOpen(prev => !prev)}
                      className="flex items-center space-x-2 pl-2 pr-3 py-1.5 bg-slate-100 dark:bg-slate-700 rounded-full hover:bg-slate-200 dark:hover:bg-slate-600 focus:outline-none"
                  >
                      <UserIcon className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-600 text-slate-500 p-1" />
                      <div className="text-left hidden md:block">
                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Perfil: {activeProfile?.name}</p>
                      </div>
                      <svg className={`w-4 h-4 text-slate-500 dark:text-slate-400 transition-transform ${isProfileSwitcherOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </button>
                  {isProfileSwitcherOpen && (
                      <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-700 rounded-md shadow-lg py-1 z-50">
                          <p className="px-4 pt-3 pb-1 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Perfis</p>
                          {profiles.map(p => (
                              <a
                                  key={p.id}
                                  href="#"
                                  onClick={(e) => { e.preventDefault(); onSwitchProfile(p.id); setProfileSwitcherOpen(false); }}
                                  className={`block px-4 py-2 text-sm ${activeProfile?.id === p.id ? 'bg-blue-500 text-white' : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-600'}`}
                              >
                                  {p.name}
                              </a>
                          ))}
                           <div className="border-t border-slate-200 dark:border-slate-600 my-1"></div>
                           <a href="#" onClick={(e) => { e.preventDefault(); onProfileClick(); setProfileSwitcherOpen(false); }} className="block px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-600">Gerenciar Perfis</a>
                      </div>
                  )}
              </div>
              <button
                  onClick={onToggleDarkMode}
                  className="p-2 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:ring-offset-slate-800"
                  aria-label="Alternar modo escuro"
              >
                  {isDarkMode ? <LightModeIcon className="w-6 h-6" /> : <DarkModeIcon className="w-6 h-6" />}
              </button>
          </div>
        </div>
      </header>
       {!isOnline && (
        <div className="bg-red-600 text-white text-center py-1 text-sm font-semibold">
          Você está offline. As alterações serão sincronizadas quando a conexão retornar.
        </div>
      )}
    </div>
  );
};

export default Header;