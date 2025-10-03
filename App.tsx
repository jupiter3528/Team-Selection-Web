
import React, { useState, useMemo, useEffect, useRef } from 'react';

// Helper functions for UTF-8 to Base64 and back, ensuring URL safety
const utf8_to_b64 = (str: string): string => {
  return window.btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g,
    (match, p1) => String.fromCharCode(parseInt(p1, 16))
  ));
};

const b64_to_utf8 = (str: string): string => {
  return decodeURIComponent(window.atob(str).split('').map((c) => {
    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
  }).join(''));
};


// Define SVG icon components outside the main App component to prevent re-creation on re-renders.
const UsersIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const ShuffleIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 3h5v5" />
        <path d="M4 20L21 3" />
        <path d="M21 16v5h-5" />
        <path d="M15 15l6 6" />
        <path d="M4 4l5 5" />
    </svg>
);

const ArrowPathIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0011.664 0l3.181-3.183m-11.664 0l3.181-3.183a8.25 8.25 0 00-11.664 0l3.181 3.183" />
    </svg>
);

const KakaoIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 4.64c-6.96 0-12.64 4.48-12.64 10.08 0 3.52 2.32 6.64 5.76 8.48l-2.08 7.52 7.92-4.16c.4.08.8.08 1.12.08 6.96 0 12.64-4.48 12.64-10.08s-5.68-10.08-12.64-10.08z" fill="#f2da00"></path>
    </svg>
);

const DownloadIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
    </svg>
);

const AD_IMAGE_URL_TOP = 'https://images.weserv.nl/?url=https://drive.google.com/uc?id=1nTHJlVv7yWTJMrVEijKLjBIp8NUivMW7';
const AD_IMAGE_URL_BOTTOM = 'https://images.weserv.nl/?url=https://drive.google.com/uc?id=1Rb0Kt7xVA7hDEWAbMwd9cop7abgYmGCQ';
const AD_LINK_URL = 'https://stylebowling.com/';
const PLAY_STORE_URL = 'https://play.google.com/store/apps'; // Placeholder

const Banner: React.FC<{ imageUrl: string; linkUrl: string; altText: string }> = ({ imageUrl, linkUrl, altText }) => (
    <a href={linkUrl} target="_blank" rel="noopener noreferrer" className="block w-full max-w-4xl my-4 mx-auto rounded-lg overflow-hidden shadow-lg hover:shadow-cyan-500/20 transition-shadow" data-ad-banner="true">
        <img src={imageUrl} alt={altText} className="w-full h-auto object-cover" />
    </a>
);

const GAME_COLOR_PALETTE = [
  { bg: 'bg-rose-600', border: 'border-rose-500', teamHeader: 'text-rose-100' },
  { bg: 'bg-emerald-600', border: 'border-emerald-500', teamHeader: 'text-emerald-100' },
  { bg: 'bg-amber-600', border: 'border-amber-500', teamHeader: 'text-amber-100' },
  { bg: 'bg-violet-600', border: 'border-violet-500', teamHeader: 'text-violet-100' },
  { bg: 'bg-sky-600', border: 'border-sky-500', teamHeader: 'text-sky-100' },
  { bg: 'bg-pink-600', border: 'border-pink-500', teamHeader: 'text-pink-100' },
  { bg: 'bg-teal-600', border: 'border-teal-500', teamHeader: 'text-teal-100' },
];

interface Participant {
  name: string;
  selected: boolean;
}

const App: React.FC = () => {
  // Main application state
  const [allParticipants, setAllParticipants] = useState<Participant[]>([]);
  const [newParticipantName, setNewParticipantName] = useState('');
  const [isParticipantSectionOpen, setIsParticipantSectionOpen] = useState(true);
  const [separationGroups, setSeparationGroups] = useState<string[][]>([]);
  const [teamCount, setTeamCount] = useState<number>(2);
  const [gameCount, setGameCount] = useState<number>(1);
  const [allGamesTeams, setAllGamesTeams] = useState<string[][][]>([]);
  const [isGenerated, setIsGenerated] = useState<boolean>(false);
  const [isSharedView, setIsSharedView] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [openDropdown, setOpenDropdown] = useState<number | null>(null);
  const [gameCardStyles, setGameCardStyles] = useState<{ bg: string; border: string; teamHeader: string; }[]>([]);
  
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const KAKAO_JAVASCRIPT_KEY = '70277dc7b6a4481fe0238373277948c6';
    const kakao = (window as any).Kakao;
    if (kakao && !kakao.isInitialized()) {
      kakao.init(KAKAO_JAVASCRIPT_KEY);
    }
  }, []);

  // On initial load, check URL for shared results and restore state
  useEffect(() => {
    try {
        const hash = window.location.hash;
        if (hash.startsWith('#results=')) {
            let encodedData = hash.substring('#results='.length);
            encodedData = encodedData.replace(/-/g, '+').replace(/_/g, '/');
            while (encodedData.length % 4) {
                encodedData += '=';
            }

            const jsonString = b64_to_utf8(encodedData);
            const state = JSON.parse(jsonString);

            if (state.g && state.p && state.t && state.c && state.s && state.cs) {
                const loadedParticipants = state.p as string[];
                
                const rehydratedGames = state.g.map((game: number[][]) => 
                    game.map((team: number[]) => 
                        team.map((pIndex: number) => loadedParticipants[pIndex])
                    )
                );
                
                const rehydratedSepGroups = state.s.map((group: number[]) =>
                    group.map((pIndex: number) => loadedParticipants[pIndex])
                );

                const rehydratedColors = state.cs.map((colorIndex: number) => GAME_COLOR_PALETTE[colorIndex]);

                setAllGamesTeams(rehydratedGames);
                setAllParticipants(loadedParticipants.map((name: string) => ({ name, selected: true })));
                setTeamCount(state.t);
                setGameCount(state.c);
                setSeparationGroups(rehydratedSepGroups);
                setGameCardStyles(rehydratedColors);
                setIsGenerated(true);
                setIsSharedView(true);
                window.scrollTo(0, 0);
            } else {
               window.history.replaceState(null, '', window.location.pathname);
            }
        }
    } catch (e) {
        // FIX: Safely handle the 'unknown' type of the caught error.
        console.error(`Could not parse results from URL: ${e instanceof Error ? e.message : String(e)}`);
        window.history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('team-builder-participants');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.every(p => typeof p.name === 'string' && typeof p.selected === 'boolean')) {
          setAllParticipants(parsed);
        }
      }
    } catch (e) {
      console.error(`Could not load participants from localStorage: ${e instanceof Error ? e.message : String(e)}`);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('team-builder-participants', JSON.stringify(allParticipants));
    } catch (e) {
      console.error(`Could not save participants to localStorage: ${e instanceof Error ? e.message : String(e)}`);
    }
  }, [allParticipants]);


  const participantList = useMemo(() => 
    allParticipants.filter(p => p.selected).map(p => p.name), 
    [allParticipants]
  );
  
  useEffect(() => {
    const selectedParticipantSet = new Set(participantList);
    setSeparationGroups(prevGroups => {
        let needsUpdate = false;
        const updatedGroups = prevGroups
            .map(group => {
                const newGroup = group.filter(member => selectedParticipantSet.has(member));
                if (newGroup.length !== group.length) {
                    needsUpdate = true;
                }
                return newGroup;
            })
            .filter(group => group.length > 0);
        
        if (updatedGroups.length !== prevGroups.length) {
            needsUpdate = true;
        }
        return needsUpdate ? updatedGroups : prevGroups;
    });
}, [participantList]);

  const participantToGroupIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    separationGroups.forEach((group, groupIndex) => {
      group.forEach(participant => {
        if (participantList.includes(participant)) {
          map.set(participant, groupIndex);
        }
      });
    });
    return map;
  }, [separationGroups, participantList]);

  const maxGroupSize = useMemo(() => 
    separationGroups.reduce((max, group) => Math.max(max, group.length), 0),
    [separationGroups]
  );
  
  const isValidToGenerate = useMemo(() => {
    if (participantList.length < teamCount || teamCount <= 0) {
      return false;
    }
    if (maxGroupSize > teamCount) {
      return false;
    }
    return true;
  }, [participantList.length, teamCount, maxGroupSize]);
  
  useEffect(() => {
    if (maxGroupSize > teamCount && teamCount > 0) {
      setValidationError(`분리 그룹의 최대 인원(${maxGroupSize}명)이 팀 수(${teamCount}개)보다 많아 팀을 나눌 수 없습니다.`);
    } else {
      setValidationError(null);
    }
  }, [maxGroupSize, teamCount]);
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
            setOpenDropdown(null);
        }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
        document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownRef]);


  const handleGenerateTeams = () => {
    if (!isValidToGenerate) return;

    const generatedGames: string[][][] = [];

    const shuffleArray = <T,>(array: T[]): T[] => {
      const shuffled = [...array];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    };
    
    for (let i = 0; i < gameCount; i++) {
        const participantToGroupMap = new Map<string, string[]>();
        separationGroups.forEach(group => {
            group.forEach(participant => {
                if (participantList.includes(participant)) {
                    participantToGroupMap.set(participant, group);
                }
            });
        });
        
        const ungroupedParticipants = participantList.filter(p => !participantToGroupMap.has(p));
        
        const orderedGroupedParticipants: string[] = [];
        separationGroups.forEach(group => {
            const membersInGroup = group.filter(p => participantList.includes(p));
            orderedGroupedParticipants.push(...shuffleArray(membersInGroup));
        });

        const shuffledUngrouped = shuffleArray(ungroupedParticipants);
        
        const newTeams: string[][] = Array.from({ length: teamCount }, () => []);

        for (const participant of orderedGroupedParticipants) {
            const separationGroup = participantToGroupMap.get(participant)!;
            
            const validTeamIndices: number[] = [];
            for (let i = 0; i < teamCount; i++) {
                const team = newTeams[i];
                const hasConflict = team.some(member => separationGroup.includes(member));
                if (!hasConflict) {
                    validTeamIndices.push(i);
                }
            }

            if (validTeamIndices.length > 0) {
                const smallestValidTeamIndex = validTeamIndices.reduce((smallestIdx, currentIdx) => 
                    newTeams[currentIdx].length < newTeams[smallestIdx].length ? currentIdx : smallestIdx
                );
                newTeams[smallestValidTeamIndex].push(participant);
            } else {
                console.error(`Could not place participant ${participant}. No valid team found.`);
                setValidationError("팀 생성에 실패했습니다. 분리 그룹 또는 팀 수를 조정해주세요.");
                return;
            }
        }
        
        shuffledUngrouped.forEach(participant => {
            let smallestTeamIndex = 0;
            for (let i = 1; i < newTeams.length; i++) {
                if (newTeams[i].length < newTeams[smallestTeamIndex].length) {
                    smallestTeamIndex = i;
                }
            }
            newTeams[smallestTeamIndex].push(participant);
        });

        generatedGames.push(newTeams);
    }
    
    const shuffledPalette = shuffleArray([...GAME_COLOR_PALETTE]);
    const selectedColors = [];
    for (let i = 0; i < gameCount; i++) {
        selectedColors.push(shuffledPalette[i % shuffledPalette.length]);
    }
    
    const participantIndexMap = new Map(participantList.map((p, i) => [p, i]));
    
    const indexedGames = generatedGames.map(game =>
      game.map(team =>
        team.map(participant => participantIndexMap.get(participant)!)
      )
    );

    const indexedSeparationGroups = separationGroups.map(group =>
      group.map(participant => participantIndexMap.get(participant)!)
    );

    const colorIndices = selectedColors.map(colorStyle =>
      GAME_COLOR_PALETTE.findIndex(paletteColor => paletteColor.bg === colorStyle.bg)
    );

    const shareableState = {
        g: indexedGames,
        p: participantList,
        t: teamCount,
        c: gameCount,
        s: indexedSeparationGroups,
        cs: colorIndices,
    };

    try {
        const jsonString = JSON.stringify(shareableState);
        const base64String = utf8_to_b64(jsonString);
        const urlSafeBase64String = base64String.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
        window.history.replaceState(null, '', `${window.location.pathname}#results=${urlSafeBase64String}`);
    } catch (e) {
        // FIX: Safely handle the 'unknown' type of the caught error.
        console.error(`Failed to create shareable link: ${e instanceof Error ? e.message : String(e)}`);
    }

    setGameCardStyles(selectedColors);
    setAllGamesTeams(generatedGames);
    setIsGenerated(true);
    window.scrollTo(0, 0);
  };

  const handleAddParticipant = () => {
    const trimmedName = newParticipantName.trim();
    if (trimmedName && !allParticipants.some(p => p.name === trimmedName)) {
      setAllParticipants(prev => [...prev, { name: trimmedName, selected: true }]);
      setNewParticipantName('');
    }
  };
  
  const handleRemoveParticipant = (nameToRemove: string) => {
    setAllParticipants(prev => prev.filter(p => p.name !== nameToRemove));
  };
  
  const handleToggleParticipant = (nameToToggle: string) => {
    setAllParticipants(prev => 
      prev.map(p => p.name === nameToToggle ? { ...p, selected: !p.selected } : p)
    );
  };

  const handleResetSelection = () => {
    setAllParticipants(prev => prev.map(p => ({ ...p, selected: false })));
  };


  const handleAddGroup = () => {
    setSeparationGroups(prev => [...prev, []]);
  };

  const handleRemoveGroup = (groupIndex: number) => {
    setSeparationGroups(prev => prev.filter((_, i) => i !== groupIndex));
    if (openDropdown === groupIndex) {
      setOpenDropdown(null);
    }
  };
  
  const handleAddMemberToGroup = (groupIndex: number, member: string) => {
    setSeparationGroups(prev => {
      const newGroups = [...prev];
      if (!newGroups[groupIndex].includes(member)) {
        newGroups[groupIndex] = [...newGroups[groupIndex], member];
      }
      return newGroups;
    });
    setOpenDropdown(null);
  };

  const handleRemoveMemberFromGroup = (groupIndex: number, member: string) => {
    setSeparationGroups(prev => {
      const newGroups = [...prev];
      newGroups[groupIndex] = newGroups[groupIndex].filter(m => m !== member);
      return newGroups;
    });
  };

  const handleGoBack = () => {
    window.scrollTo(0, 0);
    setAllParticipants(prev => prev.map(p => ({ ...p, selected: true })));
    setSeparationGroups([]);
    setTeamCount(2);
    setGameCount(1);
    setAllGamesTeams([]);
    setIsGenerated(false);
    setIsSharedView(false);
    setValidationError(null);
    setGameCardStyles([]);
    window.history.replaceState(null, '', window.location.pathname);
  };

  const handleShareToKakao = () => {
    const kakao = (window as any).Kakao;
    if (!kakao || !kakao.Share) {
        console.error("Kakao SDK or Share module is not available.");
        return;
    }
    
    const summary = `${participantList.length}명을 ${teamCount}개의 팀으로 나누어 ${gameCount}개의 게임을 생성했습니다.`;

    kakao.Share.sendDefault({
        objectType: 'feed',
        content: {
            title: '팀 나누기 결과',
            description: summary,
            imageUrl: 'https://images.weserv.nl/?url=https://drive.google.com/uc?id=1tBXxPbMAY5wJ0ZS4fHHBzcK9IPbYlYhw',
            link: {
                webUrl: window.location.href,
                mobileWebUrl: window.location.href,
            },
        },
        buttons: [
            {
                title: '결과 확인하기',
                link: {
                    webUrl: window.location.href,
                    mobileWebUrl: window.location.href,
                },
            },
        ],
    });
  };

  const availableParticipants = useMemo(() => {
    const allGroupedMembers = new Set(separationGroups.flat());
    return participantList.filter(p => !allGroupedMembers.has(p));
  }, [participantList, separationGroups]);
  

  const renderSetup = () => (
    <div className="w-full max-w-md space-y-8">
      <div>
        <h1 className="text-center text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 mb-2">
          팀 짜기
        </h1>
        <p className="text-center text-slate-400">참가자 명단과 팀, 게임 수를 선택하세요.</p>
      </div>

      <div className="space-y-6">
        <div className="bg-slate-900/50 border border-slate-700 rounded-lg">
          <button
              className="w-full flex justify-between items-center p-4"
              onClick={() => setIsParticipantSectionOpen(!isParticipantSectionOpen)}
              aria-expanded={isParticipantSectionOpen}
          >
              <h3 className="font-semibold text-slate-200">
                  인원 (전체: {allParticipants.length}명, 이번 경기 참가: {participantList.length}명)
              </h3>
              <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className={`h-5 w-5 text-slate-400 transition-transform duration-200 ${isParticipantSectionOpen ? 'rotate-180' : ''}`}
                  viewBox="0 0 20 20"
                  fill="currentColor"
              >
                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
          </button>
          {isParticipantSectionOpen && (
              <div className="p-4 border-t border-slate-700">
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-4 max-h-60 overflow-y-auto pr-2">
                      {allParticipants.map(p => (
                          <div key={p.name} className="flex items-center bg-slate-800 rounded group">
                              <label className="flex items-center w-full cursor-pointer p-2">
                                  <input
                                      type="checkbox"
                                      checked={p.selected}
                                      onChange={() => handleToggleParticipant(p.name)}
                                      className="h-5 w-5 rounded border-slate-600 bg-slate-700 text-cyan-500 focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-slate-800"
                                  />
                                  <span className="ml-3 text-slate-200 truncate">{p.name}</span>
                              </label>
                              <button 
                                  onClick={() => handleRemoveParticipant(p.name)} 
                                  className="p-2 text-slate-600 group-hover:text-red-400 transition-colors"
                                  aria-label={`${p.name} 삭제`}
                              >
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                              </button>
                          </div>
                      ))}
                  </div>
                  <div className="space-y-2">
                      <input
                          type="text"
                          className="w-full bg-white border border-gray-300 rounded-lg p-2 text-slate-900 placeholder-gray-500 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
                          placeholder="추가할 사람 이름 입력"
                          value={newParticipantName}
                          onChange={(e) => setNewParticipantName(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddParticipant(); }}}
                      />
                      <div className="flex gap-2">
                          <button
                              onClick={handleResetSelection}
                              className="flex-1 bg-slate-700 text-slate-300 py-2 rounded-lg hover:bg-slate-600 transition-colors"
                          >
                              초기화
                          </button>
                          <button
                              onClick={handleAddParticipant}
                              className="flex-1 bg-cyan-600 text-white py-2 rounded-lg hover:bg-cyan-500 transition-colors"
                          >
                              추가
                          </button>
                      </div>
                  </div>
              </div>
          )}
        </div>
        
        <div>
            <div className="mb-2">
                <h3 className="text-lg font-medium text-white">분리 그룹</h3>
                <p className="text-base text-slate-400">(선택 사항: 같은 팀이 되지 않을 인원)</p>
            </div>
            <div className="space-y-3">
                {separationGroups.map((group, groupIndex) => (
                    <div key={groupIndex} className="bg-slate-900/50 border border-slate-700 rounded-lg p-3 relative">
                        <div className="flex justify-between items-center mb-3">
                            <h4 className="font-semibold text-slate-200 text-lg">그룹 {groupIndex + 1}</h4>
                            <button onClick={() => handleRemoveGroup(groupIndex)} className="text-slate-500 hover:text-red-400 transition-colors p-1 rounded-full">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 p-2 min-h-[44px] bg-slate-800 border border-slate-600 rounded">
                            {group.map((member) => (
                                <span key={member} className="flex items-center gap-1.5 bg-slate-700 text-slate-100 text-lg font-medium px-3 py-1 rounded-full">
                                    {member}
                                    <button onClick={() => handleRemoveMemberFromGroup(groupIndex, member)} className="text-slate-400 hover:text-white">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </span>
                            ))}
                             <div className="relative" ref={dropdownRef}>
                                <button
                                    onClick={() => setOpenDropdown(openDropdown === groupIndex ? null : groupIndex)}
                                    className="flex items-center justify-center w-6 h-6 bg-slate-700 text-cyan-400 rounded-full hover:bg-slate-600 transition-colors"
                                    disabled={availableParticipants.length === 0}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                    </svg>
                                </button>
                                {openDropdown === groupIndex && (
                                    <div className="absolute z-20 mt-2 w-48 bg-slate-700 border border-slate-600 rounded-md shadow-lg max-h-48 overflow-y-auto">
                                        {availableParticipants.length > 0 ? (
                                            availableParticipants.map(p => (
                                                <div
                                                    key={p}
                                                    onClick={() => handleAddMemberToGroup(groupIndex, p)}
                                                    className="px-4 py-2 text-lg text-slate-200 hover:bg-cyan-500 hover:text-white cursor-pointer"
                                                >
                                                    {p}
                                                </div>
                                            ))
                                        ) : (
                                            <div className="px-4 py-2 text-sm text-slate-400">추가할 참가자가 없습니다.</div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                         {group.length > 0 && group.length < 2 && (
                            <p className="text-xs text-yellow-400 mt-2">그룹이 적용되려면 최소 2명이 필요합니다.</p>
                        )}
                    </div>
                ))}
                <button
                    onClick={handleAddGroup}
                    className="w-full border-2 border-dashed border-slate-600 text-slate-400 py-2 rounded-lg hover:bg-slate-700 hover:border-slate-500 transition-colors text-lg"
                >
                    그룹 추가
                </button>
            </div>
        </div>


        <div>
          <label className="block text-lg font-medium text-slate-300 mb-2">
            팀 수
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[2, 3, 4, 5, 6, 7, 8, 9].map((count) => (
              <button
                key={count}
                onClick={() => setTeamCount(count)}
                className={`py-2 px-4 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 text-lg ${
                  teamCount === count
                    ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {count}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-lg font-medium text-slate-300 mb-2">
            게임 수
          </label>
          <div className="grid grid-cols-5 gap-2">
            {[1, 2, 3, 4, 5].map((count) => (
              <button
                key={count}
                onClick={() => setGameCount(count)}
                className={`py-2 px-4 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 text-lg ${
                  gameCount === count
                    ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {count}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleGenerateTeams}
          disabled={!isValidToGenerate}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-cyan-500 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl hover:shadow-purple-500/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 disabled:shadow-none text-xl"
        >
          <ShuffleIcon className="w-6 h-6" />
          팀 나누기!
        </button>
        {validationError && (
            <p className="text-center text-red-400 text-sm mt-2 -mb-2">{validationError}</p>
        )}
      </div>
    </div>
  );

  const renderResults = () => {
    const groupColors = ['bg-red-400', 'bg-sky-400', 'bg-emerald-400', 'bg-yellow-400', 'bg-indigo-400', 'bg-pink-400'];

    return (
        <div className="w-full max-w-4xl space-y-8">
            <div>
                <h2 className="text-center text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 mb-2">
                팀 나누기 결과
                </h2>
            </div>

            <div className="space-y-12">
                {allGamesTeams.map((teams, gameIndex) => {
                    const cardStyle = gameCardStyles[gameIndex] || { bg: 'bg-slate-800/50', border: 'border-slate-700', teamHeader: 'text-cyan-400' };

                    return (
                    <div key={gameIndex} className="animate-fade-in">
                        <h3 className="text-4xl font-bold text-slate-200 mb-4 text-center pb-2 border-b border-slate-700">
                            게임 {gameIndex + 1}
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {teams.map((team, index) => {
                                const sortedTeam = team.slice().sort((a, b) => {
                                    const aIsGrouped = participantToGroupIndexMap.has(a);
                                    const bIsGrouped = participantToGroupIndexMap.has(b);

                                    if (aIsGrouped && !bIsGrouped) return -1;
                                    if (!aIsGrouped && bIsGrouped) return 1;

                                    if (aIsGrouped && bIsGrouped) {
                                        const aGroupIndex = participantToGroupIndexMap.get(a)!;
                                        const bGroupIndex = participantToGroupIndexMap.get(b)!;
                                        if (aGroupIndex !== bGroupIndex) {
                                            return aGroupIndex - bGroupIndex;
                                        }
                                    }
                                    
                                    return a.localeCompare(b);
                                });

                                return (
                                <div
                                    key={index}
                                    className={`rounded-xl p-5 backdrop-blur-sm transition-all duration-300 ${cardStyle.bg} ${cardStyle.border} border-2`}
                                >
                                    <h3 className={`text-2xl font-bold pb-2 mb-3 flex items-center justify-center gap-2 ${cardStyle.teamHeader} border-b border-white/20`}>
                                        <UsersIcon className="w-7 h-7" />
                                        {index + 1}팀
                                    </h3>
                                    <ul className="space-y-2">
                                        {sortedTeam.map((member) => (
                                            <li key={member} className="text-xl text-slate-100 bg-slate-900/60 px-3 py-1.5 rounded-md flex justify-center items-center gap-4">
                                                <span>{member}</span>
                                                {participantToGroupIndexMap.has(member) && (
                                                    (() => {
                                                        const groupIndex = participantToGroupIndexMap.get(member)!;
                                                        const peers = separationGroups[groupIndex].filter(p => p !== member);
                                                        const colorClass = groupColors[groupIndex % groupColors.length];
                                                        return (
                                                            <span
                                                                className={`w-2.5 h-2.5 ${colorClass} rounded-full`}
                                                                title={`분리 그룹 멤버: ${peers.join(', ')}`}
                                                            ></span>
                                                        );
                                                    })()
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                                );
                            })}
                        </div>
                    </div>
                )})}
            </div>
            
            <div className="flex flex-wrap justify-center items-center gap-4">
              {isSharedView ? (
                  <>
                      <button
                          onClick={handleShareToKakao}
                          className="flex items-center justify-center gap-2 bg-[#FEE500] hover:bg-[#E6CF00] text-black font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 text-lg"
                      >
                          <KakaoIcon className="w-6 h-6" />
                          결과 카카오 보내기
                      </button>
                      <a
                          href={PLAY_STORE_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 text-lg"
                      >
                          <DownloadIcon className="w-6 h-6" />
                          어플 다운받기
                      </a>
                  </>
              ) : (
                  <>
                    <div className="flex items-center justify-center gap-4">
                        <button
                            onClick={handleGoBack}
                            className="flex items-center justify-center gap-2 bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-5 rounded-lg transition-all duration-300 transform hover:scale-105 text-base"
                        >
                            <ArrowPathIcon className="w-5 h-5" />
                            처음으로
                        </button>
                        <button
                            onClick={handleGenerateTeams}
                            className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-5 rounded-lg transition-all duration-300 transform hover:scale-105 text-base"
                        >
                            <ShuffleIcon className="w-5 h-5" />
                            다시 섞기
                        </button>
                    </div>
                    <button
                        onClick={handleShareToKakao}
                        className="flex items-center justify-center gap-2 bg-[#FEE500] hover:bg-[#E6CF00] text-black font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 text-lg"
                    >
                        <KakaoIcon className="w-6 h-6" />
                        결과 카카오 보내기
                    </button>
                  </>
              )}
            </div>
            <style>{`
                @keyframes fade-in {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                animation: fade-in 0.5s ease-out forwards;
                opacity: 0;
                }
            `}</style>
        </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center p-4 selection:bg-cyan-300 selection:text-cyan-900">
      <div className="absolute inset-0 -z-10 h-full w-full bg-slate-900 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]"></div>
      <Banner imageUrl={AD_IMAGE_URL_TOP} linkUrl={AD_LINK_URL} altText="Style Bowling Advertisement" />
      <main className="w-full flex-grow flex items-center justify-center">
        <div className="w-full bg-slate-800/40 border border-slate-700 rounded-2xl shadow-2xl shadow-black/30 p-8 backdrop-blur-lg transition-all duration-500 ease-in-out">
          {isGenerated ? renderResults() : renderSetup()}
        </div>
      </main>
      <a 
        href="https://open.kakao.com/o/sEKdy7Pd"
        target="_blank"
        rel="noopener noreferrer"
        className="w-full max-w-4xl my-4 mx-auto flex items-center justify-center text-center gap-3 bg-[#FEE500] hover:bg-[#E6CF00] text-black font-bold py-4 sm:py-3 px-4 sm:px-6 rounded-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-yellow-500/30 text-lg sm:text-xl md:text-2xl lg:text-3xl"
      >
        <KakaoIcon className="w-7 h-7" />
        <span>아대리폼샵 스타일볼링 상담 연결</span>
      </a>
      <Banner imageUrl={AD_IMAGE_URL_BOTTOM} linkUrl={AD_LINK_URL} altText="Style Bowling Advertisement" />
    </div>
  );
};

export default App;