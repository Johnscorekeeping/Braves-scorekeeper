import { useState } from "react"; import { Card, CardContent } from "@/components/ui/card"; import { Button } from "@/components/ui/button";

const emptyPlayer = () => ({ name: "", AB: 0, H: 0, R: 0, RBI: 0, BB: 0, SO: 0, HR: 0, HBP: 0, E: 0 });

export default function BaseballScorekeeper() { const [inning, setInning] = useState(1); const [top, setTop] = useState(true); const [outs, setOuts] = useState(0); const [balls, setBalls] = useState(0); const [strikes, setStrikes] = useState(0);

const [bases, setBases] = useState([null, null, null]); // 1st, 2nd, 3rd

const [homeRuns, setHomeRuns] = useState(Array(9).fill(0)); const [awayRuns, setAwayRuns] = useState(Array(9).fill(0));

const [homeLineup, setHomeLineup] = useState(Array(9).fill(0).map(emptyPlayer)); const [awayLineup, setAwayLineup] = useState(Array(9).fill(0).map(emptyPlayer));

const [currentBatter, setCurrentBatter] = useState(0); const [history, setHistory] = useState([]);

const activeTeam = top ? "away" : "home"; const lineup = activeTeam === "home" ? homeLineup : awayLineup; const setLineup = activeTeam === "home" ? setHomeLineup : setAwayLineup;

const saveState = () => { setHistory(prev => [...prev, { inning, top, outs, balls, strikes, bases: [...bases], homeRuns: [...homeRuns], awayRuns: [...awayRuns], homeLineup: JSON.parse(JSON.stringify(homeLineup)), awayLineup: JSON.parse(JSON.stringify(awayLineup)), currentBatter }]); };

const undo = () => { const last = history[history.length - 1]; if (!last) return; setInning(last.inning); setTop(last.top); setOuts(last.outs); setBalls(last.balls); setStrikes(last.strikes); setBases(last.bases); setHomeRuns(last.homeRuns); setAwayRuns(last.awayRuns); setHomeLineup(last.homeLineup); setAwayLineup(last.awayLineup); setCurrentBatter(last.currentBatter); setHistory(history.slice(0, -1)); };

const nextBatter = () => { setCurrentBatter((prev) => (prev + 1) % 9); setBalls(0); setStrikes(0); };

const nextHalfInning = () => { saveState(); setOuts(0); setBalls(0); setStrikes(0); setBases([null, null, null]); setCurrentBatter(0);

if (top) setTop(false);
else { setTop(true); setInning(inning + 1); }

};

const updateStat = (stat, value = 1) => { const updated = [...lineup]; updated[currentBatter][stat] += value; setLineup(updated); };

const scoreRun = () => { if (activeTeam === "home") { const r = [...homeRuns]; r[inning - 1]++; setHomeRuns(r); } else { const r = [...awayRuns]; r[inning - 1]++; setAwayRuns(r); } updateStat("R"); };

const advanceRunners = (basesToAdvance) => { let newBases = [...bases];

for (let i = 2; i >= 0; i--) {
  if (newBases[i]) {
    const newIndex = i + basesToAdvance;
    if (newIndex >= 3) {
      scoreRun();
      updateStat("RBI");
    } else {
      newBases[newIndex] = newBases[i];
    }
    newBases[i] = null;
  }
}

if (basesToAdvance > 0) newBases[basesToAdvance - 1] = currentBatter;

setBases(newBases);

};

const total = (arr) => arr.reduce((a, b) => a + b, 0);

const saveGame = () => { localStorage.setItem("bravesGame", JSON.stringify({ homeRuns, awayRuns, homeLineup, awayLineup })); alert("Game Saved"); };

const loadGame = () => { const data = JSON.parse(localStorage.getItem("bravesGame")); if (!data) return; setHomeRuns(data.homeRuns); setAwayRuns(data.awayRuns); setHomeLineup(data.homeLineup); setAwayLineup(data.awayLineup); };

return ( <div className="p-4 grid gap-4"> <Card><CardContent className="p-4"> <h1 className="text-xl font-bold">Braves Scorekeeper</h1> <p>{top ? "Top" : "Bottom"} {inning}</p> <p>Outs: {outs} | Balls: {balls} | Strikes: {strikes}</p> <p>Batter: {lineup[currentBatter]?.name || #${currentBatter+1}}</p> </CardContent></Card>

<Card><CardContent className="p-4 grid grid-cols-3 gap-2">
    <Button onClick={() => { saveState(); setBalls(Math.min(balls+1,4)); }}>Ball</Button>
    <Button onClick={() => { saveState(); setStrikes(Math.min(strikes+1,3)); }}>Strike</Button>
    <Button onClick={() => { saveState(); setOuts(Math.min(outs+1,3)); updateStat("SO"); nextBatter(); }}>Out</Button>

    <Button onClick={() => { saveState(); updateStat("H"); updateStat("AB"); advanceRunners(1); nextBatter(); }}>Single</Button>
    <Button onClick={() => { saveState(); updateStat("H"); updateStat("AB"); advanceRunners(2); nextBatter(); }}>Double</Button>
    <Button onClick={() => { saveState(); updateStat("H"); updateStat("AB"); advanceRunners(3); nextBatter(); }}>Triple</Button>

    <Button onClick={() => { saveState(); updateStat("HR"); updateStat("H"); updateStat("AB"); advanceRunners(4); nextBatter(); }}>HR</Button>
    <Button onClick={() => { saveState(); updateStat("BB"); advanceRunners(1); nextBatter(); }}>Walk</Button>
    <Button onClick={() => { saveState(); updateStat("HBP"); advanceRunners(1); nextBatter(); }}>HBP</Button>

    <Button onClick={() => { saveState(); updateStat("E"); }}>Error</Button>
    <Button onClick={nextHalfInning}>Next Inning</Button>
    <Button onClick={undo}>Undo</Button>
  </CardContent></Card>

  <Card><CardContent className="p-4">
    <h2 className="font-bold">Bases</h2>
    <div className="flex gap-4">
      <div>1B: {bases[0] !== null ? "●" : "○"}</div>
      <div>2B: {bases[1] !== null ? "●" : "○"}</div>
      <div>3B: {bases[2] !== null ? "●" : "○"}</div>
    </div>
  </CardContent></Card>

  <Card><CardContent className="p-4">
    <h2>Scoreboard</h2>
    <div className="grid grid-cols-11 gap-1 text-center">
      <div></div>
      {homeRuns.map((_, i)=><div key={i}>{i+1}</div>)}
      <div>T</div>

      <div>Away</div>
      {awayRuns.map((r,i)=>(<input key={i} value={r} onChange={e=>{const u=[...awayRuns];u[i]=+e.target.value;setAwayRuns(u);}}/>))}
      <div>{total(awayRuns)}</div>

      <div>Braves</div>
      {homeRuns.map((r,i)=>(<input key={i} value={r} onChange={e=>{const u=[...homeRuns];u[i]=+e.target.value;setHomeRuns(u);}}/>))}
      <div>{total(homeRuns)}</div>
    </div>
  </CardContent></Card>

  <Card><CardContent className="p-4">
    <h2>Lineups</h2>
    <div className="grid grid-cols-2 gap-4">
      {[{team:"Away",data:awayLineup,set:setAwayLineup},{team:"Braves",data:homeLineup,set:setHomeLineup}].map((side,idx)=>(
        <div key={idx}>
          <h3>{side.team}</h3>
          {side.data.map((p,i)=>(
            <div key={i} className="border p-1 mb-1">
              <input value={p.name} placeholder={`Player ${i+1}`} onChange={e=>{const u=[...side.data];u[i].name=e.target.value;side.set(u);}} />
              <div className="text-xs">AB:{p.AB} H:{p.H} R:{p.R} RBI:{p.RBI} BB:{p.BB} SO:{p.SO} HR:{p.HR}</div>
            </div>
          ))}
        </div>
      ))}
    </div>
  </CardContent></Card>

  <Card><CardContent className="p-4 flex gap-2">
    <Button onClick={saveGame}>Save Game</Button>
    <Button onClick={loadGame}>Load Game</Button>
  </CardContent></Card>
</div>

); }
