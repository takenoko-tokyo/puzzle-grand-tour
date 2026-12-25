// Versioned competition data. These provisional targets require family play feedback.
export const SCORING={version:'trial-2',scoreTargets:{sudoku:500,same:1500,number:6000,three:1500},times:{bridge:{default:[90,600],'7-標準':[120,900]},loop:{default:[120,900],'7-入門':[90,600],'7-標準':[180,1200]},rectangle:{6:[90,600],8:[180,1200],10:[300,1800]},tents:{8:[180,1200],10:[240,1800],'8-基本推理':[180,1200],'8-応用推理':[240,1800],'10-基本推理':[240,1800],'10-応用推理':[360,2400]},mines:{default:[120,900]}}};
export const STANDARD_TOUR=['bridge','number','tents','same','mines','three','rectangle','loop'];

export const GENERATION_VERSION='bank-2-rules-2';

export const TOUR_NAME='GRAND TOUR ORIGINAL';
export const AVAILABLE_GAMES=['sudoku',...STANDARD_TOUR];
