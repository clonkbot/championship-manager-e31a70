import { useState, useRef, useCallback, Suspense, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, Environment, Float, Text, Stars, Sky, Plane, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

// Player data type
interface Player {
  id: number
  name: string
  position: string
  age: number
  overall: number
  potential: number
  wage: string
  nationality: string
  goals: number
  assists: number
  form: string
}

// Team data type
interface Team {
  name: string
  budget: string
  league: string
  position: number
  played: number
  won: number
  drawn: number
  lost: number
  gf: number
  ga: number
  points: number
}

// Match result type
interface MatchResult {
  home: string
  away: string
  homeGoals: number
  awayGoals: number
  attendance: number
}

// Generate random players
const generatePlayers = (): Player[] => {
  const firstNames = ['David', 'Michael', 'John', 'James', 'Ryan', 'Chris', 'Paul', 'Steven', 'Wayne', 'Frank', 'Rio', 'Gary', 'Ashley', 'Sol', 'Patrick', 'Thierry', 'Dennis', 'Robert', 'Ruud', 'Roy']
  const lastNames = ['Beckham', 'Owen', 'Terry', 'Lampard', 'Giggs', 'Scholes', 'Gerrard', 'Rooney', 'Ferdinand', 'Neville', 'Cole', 'Campbell', 'Vieira', 'Henry', 'Bergkamp', 'Pires', 'van Nistelrooy', 'Keane', 'Adams', 'Seaman']
  const positions = ['GK', 'RB', 'CB', 'LB', 'DM', 'CM', 'AM', 'RW', 'LW', 'CF', 'ST']
  const nationalities = ['ENG', 'WAL', 'SCO', 'NIR', 'IRL', 'FRA', 'NED', 'ESP', 'ITA', 'GER', 'ARG', 'BRA']
  const forms = ['Superb', 'Good', 'Average', 'Poor']

  return Array.from({ length: 25 }, (_, i) => ({
    id: i + 1,
    name: `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`,
    position: positions[Math.floor(Math.random() * positions.length)],
    age: Math.floor(Math.random() * 18) + 17,
    overall: Math.floor(Math.random() * 40) + 60,
    potential: Math.floor(Math.random() * 30) + 70,
    wage: `£${Math.floor(Math.random() * 80) + 10}k`,
    nationality: nationalities[Math.floor(Math.random() * nationalities.length)],
    goals: Math.floor(Math.random() * 15),
    assists: Math.floor(Math.random() * 12),
    form: forms[Math.floor(Math.random() * forms.length)]
  }))
}

// Generate league table
const generateLeagueTable = (): Team[] => {
  const teams = [
    'Manchester United', 'Arsenal', 'Liverpool', 'Chelsea', 'Leeds United',
    'Newcastle United', 'Tottenham', 'Aston Villa', 'West Ham', 'Everton',
    'Middlesbrough', 'Southampton', 'Fulham', 'Blackburn', 'Birmingham',
    'Bolton', 'Charlton', 'Sunderland', 'Leicester', 'Derby County'
  ]

  return teams.map((name, i) => {
    const played = Math.floor(Math.random() * 10) + 20
    const won = Math.floor(Math.random() * played * 0.6)
    const drawn = Math.floor(Math.random() * (played - won) * 0.4)
    const lost = played - won - drawn
    const gf = won * 2 + drawn + Math.floor(Math.random() * 20)
    const ga = lost * 2 + drawn + Math.floor(Math.random() * 15)
    return {
      name,
      budget: `£${Math.floor(Math.random() * 50) + 5}M`,
      league: 'Premier League',
      position: i + 1,
      played,
      won,
      drawn,
      lost,
      gf,
      ga,
      points: won * 3 + drawn
    }
  }).sort((a, b) => b.points - a.points).map((team, i) => ({ ...team, position: i + 1 }))
}

// 3D Football component
function Football({ position = [0, 0, 0] as [number, number, number] }) {
  const ref = useRef<THREE.Mesh>(null!)

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.x = state.clock.elapsedTime * 0.5
      ref.current.rotation.y = state.clock.elapsedTime * 0.3
      ref.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.1 + position[1]
    }
  })

  return (
    <mesh ref={ref} position={position} castShadow>
      <icosahedronGeometry args={[0.3, 1]} />
      <meshStandardMaterial color="#ffffff" roughness={0.3} metalness={0.1} />
    </mesh>
  )
}

// Stadium grass pitch
function Pitch() {
  return (
    <group position={[0, -0.5, 0]}>
      {/* Main pitch */}
      <Plane args={[20, 14]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <meshStandardMaterial color="#1a5f1a" roughness={0.9} />
      </Plane>
      {/* Pitch lines */}
      <Plane args={[19.5, 13.5]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <meshBasicMaterial color="#ffffff" transparent opacity={0.3} wireframe />
      </Plane>
      {/* Center circle */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[1.8, 2, 32]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.6} />
      </mesh>
      {/* Center spot */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.15, 32]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      {/* Halfway line */}
      <Plane args={[0.1, 13.5]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <meshBasicMaterial color="#ffffff" transparent opacity={0.6} />
      </Plane>
      {/* Goal boxes */}
      {[-9, 9].map((x, i) => (
        <group key={i} position={[x, 0.02, 0]}>
          <Plane args={[2, 4]} rotation={[-Math.PI / 2, 0, 0]}>
            <meshBasicMaterial color="#ffffff" transparent opacity={0.2} />
          </Plane>
        </group>
      ))}
    </group>
  )
}

// Goal posts
function Goal({ position, rotation }: { position: [number, number, number], rotation: [number, number, number] }) {
  return (
    <group position={position} rotation={rotation}>
      {/* Posts */}
      <RoundedBox args={[0.1, 2, 0.1]} position={[-1.5, 0.5, 0]} radius={0.02}>
        <meshStandardMaterial color="#ffffff" />
      </RoundedBox>
      <RoundedBox args={[0.1, 2, 0.1]} position={[1.5, 0.5, 0]} radius={0.02}>
        <meshStandardMaterial color="#ffffff" />
      </RoundedBox>
      {/* Crossbar */}
      <RoundedBox args={[3.1, 0.1, 0.1]} position={[0, 1.5, 0]} radius={0.02}>
        <meshStandardMaterial color="#ffffff" />
      </RoundedBox>
      {/* Net */}
      <mesh position={[0, 0.75, -0.5]}>
        <boxGeometry args={[3, 1.5, 1]} />
        <meshStandardMaterial color="#ffffff" transparent opacity={0.1} wireframe />
      </mesh>
    </group>
  )
}

// Stadium stands
function Stands() {
  const standColor = '#2a2a3a'

  return (
    <group>
      {/* North stand */}
      <mesh position={[0, 1, -9]} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[22, 5, 3]} />
        <meshStandardMaterial color={standColor} />
      </mesh>
      {/* South stand */}
      <mesh position={[0, 1, 9]} rotation={[-0.3, 0, 0]}>
        <boxGeometry args={[22, 5, 3]} />
        <meshStandardMaterial color={standColor} />
      </mesh>
      {/* East stand */}
      <mesh position={[12, 1, 0]} rotation={[0, 0, -0.3]}>
        <boxGeometry args={[3, 5, 16]} />
        <meshStandardMaterial color={standColor} />
      </mesh>
      {/* West stand */}
      <mesh position={[-12, 1, 0]} rotation={[0, 0, 0.3]}>
        <boxGeometry args={[3, 5, 16]} />
        <meshStandardMaterial color={standColor} />
      </mesh>
      {/* Floodlights */}
      {[
        [-11, 8, -8],
        [11, 8, -8],
        [-11, 8, 8],
        [11, 8, 8]
      ].map((pos, i) => (
        <group key={i} position={pos as [number, number, number]}>
          <mesh>
            <cylinderGeometry args={[0.1, 0.15, 8]} />
            <meshStandardMaterial color="#333344" />
          </mesh>
          <pointLight position={[0, 4, 0]} intensity={50} color="#fffaed" distance={30} />
          <mesh position={[0, 4, 0]}>
            <boxGeometry args={[1, 0.5, 0.5]} />
            <meshStandardMaterial color="#ffffff" emissive="#fffaed" emissiveIntensity={2} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// Animated trophy
function Trophy() {
  const ref = useRef<THREE.Group>(null!)

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.5
      ref.current.position.y = Math.sin(state.clock.elapsedTime) * 0.1 + 2
    }
  })

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <group ref={ref} position={[0, 2, 0]}>
        {/* Base */}
        <mesh position={[0, -0.5, 0]}>
          <cylinderGeometry args={[0.3, 0.4, 0.3, 32]} />
          <meshStandardMaterial color="#1a1a2e" metalness={0.9} roughness={0.1} />
        </mesh>
        {/* Stem */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.15, 0.8, 32]} />
          <meshStandardMaterial color="#ffd700" metalness={0.9} roughness={0.1} />
        </mesh>
        {/* Cup */}
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.4, 0.2, 0.6, 32]} />
          <meshStandardMaterial color="#ffd700" metalness={0.9} roughness={0.1} />
        </mesh>
        {/* Handles */}
        {[-1, 1].map((side, i) => (
          <mesh key={i} position={[side * 0.5, 0.5, 0]} rotation={[0, 0, side * 0.3]}>
            <torusGeometry args={[0.15, 0.03, 16, 32, Math.PI]} />
            <meshStandardMaterial color="#ffd700" metalness={0.9} roughness={0.1} />
          </mesh>
        ))}
      </group>
    </Float>
  )
}

// 3D Player figures on pitch
function PlayerFigure({ position, teamColor }: { position: [number, number, number], teamColor: string }) {
  return (
    <group position={position}>
      {/* Body */}
      <mesh position={[0, 0.3, 0]}>
        <capsuleGeometry args={[0.1, 0.3, 4, 8]} />
        <meshStandardMaterial color={teamColor} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 0.6, 0]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial color="#ffdbac" />
      </mesh>
    </group>
  )
}

// Formation display
function Formation({ formation }: { formation: string }) {
  const positions: Record<string, [number, number, number][]> = {
    '4-4-2': [
      [0, 0, -6], // GK
      [-3, 0, -4], [-1.5, 0, -4], [1.5, 0, -4], [3, 0, -4], // Defense
      [-3, 0, -1], [-1, 0, -1], [1, 0, -1], [3, 0, -1], // Midfield
      [-1, 0, 2], [1, 0, 2] // Attack
    ],
    '4-3-3': [
      [0, 0, -6],
      [-3, 0, -4], [-1.5, 0, -4], [1.5, 0, -4], [3, 0, -4],
      [-2, 0, -1], [0, 0, -1], [2, 0, -1],
      [-2.5, 0, 2], [0, 0, 3], [2.5, 0, 2]
    ],
    '3-5-2': [
      [0, 0, -6],
      [-2, 0, -4], [0, 0, -4], [2, 0, -4],
      [-3.5, 0, -1], [-1.5, 0, -1], [0, 0, 0], [1.5, 0, -1], [3.5, 0, -1],
      [-1, 0, 2], [1, 0, 2]
    ]
  }

  const currentFormation = positions[formation] || positions['4-4-2']

  return (
    <group>
      {currentFormation.map((pos, i) => (
        <PlayerFigure key={i} position={pos} teamColor={i === 0 ? '#ffff00' : '#cc0000'} />
      ))}
    </group>
  )
}

// 3D Scene
function Scene({ showTrophy, formation }: { showTrophy: boolean, formation: string }) {
  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[10, 20, 10]} intensity={1} castShadow />
      <Sky sunPosition={[100, 10, 100]} turbidity={10} rayleigh={0.5} />
      <Stars radius={100} depth={50} count={1000} factor={4} saturation={0} fade speed={1} />

      <Pitch />
      <Goal position={[-9.5, -0.5, 0]} rotation={[0, Math.PI / 2, 0]} />
      <Goal position={[9.5, -0.5, 0]} rotation={[0, -Math.PI / 2, 0]} />
      <Stands />
      <Formation formation={formation} />

      {showTrophy && <Trophy />}

      <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.3}>
        <Football position={[3, 0.5, 2]} />
      </Float>

      <Text
        position={[0, 6, -10]}
        fontSize={1.5}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        font="https://fonts.gstatic.com/s/pressstart2p/v15/e3t4euO8T-267oIAQAu6jDQyK3nVivNm4I81.woff"
      >
        CHAMPIONSHIP
      </Text>
      <Text
        position={[0, 4.5, -10]}
        fontSize={1}
        color="#ffd700"
        anchorX="center"
        anchorY="middle"
        font="https://fonts.gstatic.com/s/pressstart2p/v15/e3t4euO8T-267oIAQAu6jDQyK3nVivNm4I81.woff"
      >
        MANAGER
      </Text>

      <Environment preset="night" />
      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        minDistance={5}
        maxDistance={50}
        maxPolarAngle={Math.PI / 2.1}
      />
    </>
  )
}

// Main App
export default function App() {
  const [activeTab, setActiveTab] = useState<'squad' | 'tactics' | 'league' | 'match'>('squad')
  const [players] = useState<Player[]>(generatePlayers)
  const [leagueTable] = useState<Team[]>(generateLeagueTable)
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null)
  const [formation, setFormation] = useState('4-4-2')
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null)
  const [isSimulating, setIsSimulating] = useState(false)
  const [showTrophy, setShowTrophy] = useState(false)

  const myTeam = useMemo(() => leagueTable.find(t => t.name === 'Manchester United') || leagueTable[0], [leagueTable])

  const simulateMatch = useCallback(() => {
    setIsSimulating(true)
    setMatchResult(null)

    setTimeout(() => {
      const opponent = leagueTable[Math.floor(Math.random() * leagueTable.length)]
      const homeGoals = Math.floor(Math.random() * 5)
      const awayGoals = Math.floor(Math.random() * 4)

      setMatchResult({
        home: myTeam.name,
        away: opponent.name,
        homeGoals,
        awayGoals,
        attendance: Math.floor(Math.random() * 30000) + 40000
      })

      if (homeGoals > awayGoals && Math.random() > 0.7) {
        setShowTrophy(true)
        setTimeout(() => setShowTrophy(false), 5000)
      }

      setIsSimulating(false)
    }, 2000)
  }, [leagueTable, myTeam])

  const getFormColor = (form: string) => {
    switch (form) {
      case 'Superb': return 'text-emerald-400'
      case 'Good': return 'text-lime-400'
      case 'Average': return 'text-amber-400'
      case 'Poor': return 'text-red-400'
      default: return 'text-gray-400'
    }
  }

  const getOverallColor = (overall: number) => {
    if (overall >= 85) return 'text-emerald-400'
    if (overall >= 75) return 'text-lime-400'
    if (overall >= 65) return 'text-amber-400'
    return 'text-red-400'
  }

  return (
    <div className="w-screen h-screen bg-[#0a0a12] text-white overflow-hidden font-mono relative">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-20 bg-gradient-to-b from-[#0a0a12] via-[#0a0a12]/90 to-transparent">
        <div className="px-3 md:px-6 py-3 md:py-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-4">
            <div className="flex items-center gap-2 md:gap-4">
              <div className="w-8 h-8 md:w-12 md:h-12 rounded bg-gradient-to-br from-amber-500 to-red-600 flex items-center justify-center font-bold text-sm md:text-xl shadow-lg shadow-amber-500/30">
                CM
              </div>
              <div>
                <h1 className="text-base md:text-xl font-bold tracking-wider text-amber-400" style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 'clamp(10px, 2vw, 16px)' }}>
                  CHAMPIONSHIP MANAGER
                </h1>
                <p className="text-[10px] md:text-xs text-gray-500 tracking-widest">SEASON 01/02</p>
              </div>
            </div>
            <div className="flex items-center gap-2 md:gap-6 text-[10px] md:text-xs">
              <div className="bg-[#1a1a2e] px-2 md:px-4 py-1 md:py-2 rounded border border-amber-500/30">
                <span className="text-gray-400">BUDGET:</span>
                <span className="text-emerald-400 ml-1 md:ml-2 font-bold">{myTeam.budget}</span>
              </div>
              <div className="bg-[#1a1a2e] px-2 md:px-4 py-1 md:py-2 rounded border border-amber-500/30">
                <span className="text-gray-400">DATE:</span>
                <span className="text-white ml-1 md:ml-2">15 Mar 2002</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 3D Canvas */}
      <div className="absolute inset-0">
        <Canvas shadows camera={{ position: [0, 15, 25], fov: 50 }}>
          <Suspense fallback={null}>
            <Scene showTrophy={showTrophy} formation={formation} />
          </Suspense>
        </Canvas>
      </div>

      {/* Navigation Tabs */}
      <nav className="absolute left-2 md:left-4 top-20 md:top-24 z-20 flex flex-col gap-1 md:gap-2">
        {(['squad', 'tactics', 'league', 'match'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-2 md:px-4 py-2 md:py-3 text-[10px] md:text-xs uppercase tracking-wider transition-all duration-300 rounded-r-lg border-l-4 ${
              activeTab === tab
                ? 'bg-amber-500/20 border-amber-500 text-amber-400 shadow-lg shadow-amber-500/20'
                : 'bg-[#1a1a2e]/80 border-transparent text-gray-400 hover:bg-[#1a1a2e] hover:text-white'
            }`}
            style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 'clamp(6px, 1.5vw, 10px)' }}
          >
            {tab}
          </button>
        ))}
      </nav>

      {/* Main Panel */}
      <div className="absolute right-0 top-16 md:top-20 bottom-12 w-full md:w-[420px] lg:w-[480px] z-10 pointer-events-none">
        <div className="h-full p-2 md:p-4 overflow-hidden pointer-events-auto">
          <div className="h-full bg-[#0d0d1a]/95 backdrop-blur-md rounded-l-xl border-l border-t border-b border-amber-500/20 overflow-hidden flex flex-col">
            {/* Panel Header */}
            <div className="px-3 md:px-4 py-2 md:py-3 bg-gradient-to-r from-amber-500/20 to-transparent border-b border-amber-500/20">
              <h2 className="text-sm md:text-lg font-bold uppercase tracking-widest text-amber-400" style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 'clamp(8px, 1.5vw, 12px)' }}>
                {activeTab === 'squad' && 'Squad'}
                {activeTab === 'tactics' && 'Tactics'}
                {activeTab === 'league' && 'League Table'}
                {activeTab === 'match' && 'Match Day'}
              </h2>
            </div>

            {/* Panel Content */}
            <div className="flex-1 overflow-y-auto p-2 md:p-4 custom-scrollbar">
              {/* Squad Tab */}
              {activeTab === 'squad' && (
                <div className="space-y-1 md:space-y-2">
                  {/* Column Headers */}
                  <div className="grid grid-cols-12 gap-1 md:gap-2 px-2 py-1 text-[8px] md:text-[10px] text-gray-500 uppercase tracking-wider border-b border-gray-700/50">
                    <div className="col-span-4">Name</div>
                    <div className="col-span-2 text-center">Pos</div>
                    <div className="col-span-2 text-center">Age</div>
                    <div className="col-span-2 text-center">OVR</div>
                    <div className="col-span-2 text-center">Form</div>
                  </div>

                  {players.map((player) => (
                    <button
                      key={player.id}
                      onClick={() => setSelectedPlayer(selectedPlayer?.id === player.id ? null : player)}
                      className={`w-full grid grid-cols-12 gap-1 md:gap-2 px-2 py-1.5 md:py-2 text-[9px] md:text-xs rounded transition-all duration-200 ${
                        selectedPlayer?.id === player.id
                          ? 'bg-amber-500/20 border border-amber-500/50'
                          : 'hover:bg-white/5 border border-transparent'
                      }`}
                    >
                      <div className="col-span-4 text-left truncate text-white">{player.name}</div>
                      <div className="col-span-2 text-center text-cyan-400">{player.position}</div>
                      <div className="col-span-2 text-center text-gray-400">{player.age}</div>
                      <div className={`col-span-2 text-center font-bold ${getOverallColor(player.overall)}`}>{player.overall}</div>
                      <div className={`col-span-2 text-center ${getFormColor(player.form)}`}>{player.form.substring(0, 3)}</div>
                    </button>
                  ))}

                  {/* Selected Player Details */}
                  {selectedPlayer && (
                    <div className="mt-3 md:mt-4 p-3 md:p-4 bg-[#1a1a2e] rounded-lg border border-amber-500/30 animate-fadeIn">
                      <h3 className="text-sm md:text-base font-bold text-amber-400 mb-2 md:mb-3">{selectedPlayer.name}</h3>
                      <div className="grid grid-cols-2 gap-2 text-[10px] md:text-xs">
                        <div><span className="text-gray-500">Position:</span> <span className="text-cyan-400">{selectedPlayer.position}</span></div>
                        <div><span className="text-gray-500">Age:</span> {selectedPlayer.age}</div>
                        <div><span className="text-gray-500">Nationality:</span> {selectedPlayer.nationality}</div>
                        <div><span className="text-gray-500">Wage:</span> <span className="text-emerald-400">{selectedPlayer.wage}</span></div>
                        <div><span className="text-gray-500">Goals:</span> {selectedPlayer.goals}</div>
                        <div><span className="text-gray-500">Assists:</span> {selectedPlayer.assists}</div>
                        <div><span className="text-gray-500">Overall:</span> <span className={getOverallColor(selectedPlayer.overall)}>{selectedPlayer.overall}</span></div>
                        <div><span className="text-gray-500">Potential:</span> <span className="text-purple-400">{selectedPlayer.potential}</span></div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tactics Tab */}
              {activeTab === 'tactics' && (
                <div className="space-y-4 md:space-y-6">
                  <div>
                    <label className="block text-[10px] md:text-xs text-gray-400 mb-2 uppercase tracking-wider">Formation</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['4-4-2', '4-3-3', '3-5-2'].map((f) => (
                        <button
                          key={f}
                          onClick={() => setFormation(f)}
                          className={`px-2 md:px-3 py-2 md:py-3 text-[10px] md:text-sm rounded-lg transition-all duration-300 ${
                            formation === f
                              ? 'bg-amber-500 text-black font-bold shadow-lg shadow-amber-500/30'
                              : 'bg-[#1a1a2e] text-gray-400 hover:bg-[#252540] hover:text-white border border-gray-700/50'
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 md:p-4 bg-[#1a1a2e] rounded-lg border border-gray-700/50">
                    <h4 className="text-[10px] md:text-xs text-gray-400 uppercase tracking-wider mb-2 md:mb-3">Team Instructions</h4>
                    <div className="space-y-2 md:space-y-3">
                      {[
                        { label: 'Mentality', options: ['Defensive', 'Balanced', 'Attacking'] },
                        { label: 'Pressing', options: ['Low', 'Medium', 'High'] },
                        { label: 'Passing', options: ['Direct', 'Mixed', 'Short'] }
                      ].map((instruction) => (
                        <div key={instruction.label}>
                          <label className="block text-[9px] md:text-[10px] text-gray-500 mb-1">{instruction.label}</label>
                          <div className="flex gap-1">
                            {instruction.options.map((opt) => (
                              <button
                                key={opt}
                                className="flex-1 px-1 md:px-2 py-1 text-[8px] md:text-[10px] bg-[#0d0d1a] rounded hover:bg-amber-500/20 hover:text-amber-400 transition-colors"
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <p className="text-[9px] md:text-[10px] text-gray-500 text-center">
                    Formation visible on the 3D pitch • Rotate camera to view
                  </p>
                </div>
              )}

              {/* League Tab */}
              {activeTab === 'league' && (
                <div className="space-y-1">
                  {/* Column Headers */}
                  <div className="grid grid-cols-12 gap-1 px-2 py-1 text-[7px] md:text-[9px] text-gray-500 uppercase tracking-wider border-b border-gray-700/50">
                    <div className="col-span-1">#</div>
                    <div className="col-span-5">Team</div>
                    <div className="col-span-2 text-center">P</div>
                    <div className="col-span-2 text-center">GD</div>
                    <div className="col-span-2 text-center">Pts</div>
                  </div>

                  {leagueTable.map((team, i) => (
                    <div
                      key={team.name}
                      className={`grid grid-cols-12 gap-1 px-2 py-1.5 text-[9px] md:text-[11px] rounded transition-colors ${
                        team.name === myTeam.name
                          ? 'bg-amber-500/20 border border-amber-500/30'
                          : i < 4
                          ? 'bg-emerald-500/10 border border-transparent'
                          : i >= 17
                          ? 'bg-red-500/10 border border-transparent'
                          : 'hover:bg-white/5 border border-transparent'
                      }`}
                    >
                      <div className="col-span-1 text-gray-400">{team.position}</div>
                      <div className={`col-span-5 truncate ${team.name === myTeam.name ? 'text-amber-400 font-bold' : 'text-white'}`}>
                        {team.name}
                      </div>
                      <div className="col-span-2 text-center text-gray-400">{team.played}</div>
                      <div className={`col-span-2 text-center ${team.gf - team.ga > 0 ? 'text-emerald-400' : team.gf - team.ga < 0 ? 'text-red-400' : 'text-gray-400'}`}>
                        {team.gf - team.ga > 0 ? '+' : ''}{team.gf - team.ga}
                      </div>
                      <div className="col-span-2 text-center font-bold text-white">{team.points}</div>
                    </div>
                  ))}

                  <div className="mt-3 md:mt-4 flex gap-2 md:gap-4 text-[8px] md:text-[10px]">
                    <div className="flex items-center gap-1 md:gap-2">
                      <div className="w-2 md:w-3 h-2 md:h-3 bg-emerald-500/50 rounded"></div>
                      <span className="text-gray-400">Champions League</span>
                    </div>
                    <div className="flex items-center gap-1 md:gap-2">
                      <div className="w-2 md:w-3 h-2 md:h-3 bg-red-500/50 rounded"></div>
                      <span className="text-gray-400">Relegation</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Match Tab */}
              {activeTab === 'match' && (
                <div className="space-y-4 md:space-y-6">
                  <div className="text-center p-4 md:p-6 bg-[#1a1a2e] rounded-lg border border-gray-700/50">
                    <p className="text-[10px] md:text-xs text-gray-500 uppercase tracking-wider mb-2">Next Match</p>
                    <div className="flex items-center justify-center gap-3 md:gap-4 mb-3 md:mb-4">
                      <div className="text-right">
                        <p className="text-sm md:text-lg font-bold text-amber-400">{myTeam.name}</p>
                        <p className="text-[9px] md:text-[10px] text-gray-500">HOME</p>
                      </div>
                      <div className="text-xl md:text-2xl font-bold text-gray-600">VS</div>
                      <div className="text-left">
                        <p className="text-sm md:text-lg font-bold text-white">Arsenal</p>
                        <p className="text-[9px] md:text-[10px] text-gray-500">AWAY</p>
                      </div>
                    </div>
                    <p className="text-[9px] md:text-[10px] text-gray-500">Old Trafford • 15:00</p>
                  </div>

                  <button
                    onClick={simulateMatch}
                    disabled={isSimulating}
                    className={`w-full py-3 md:py-4 text-sm md:text-base font-bold uppercase tracking-wider rounded-lg transition-all duration-300 ${
                      isSimulating
                        ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-amber-500 to-red-500 text-black hover:from-amber-400 hover:to-red-400 shadow-lg shadow-amber-500/30 hover:shadow-amber-500/50'
                    }`}
                    style={{ fontFamily: "'Press Start 2P', monospace", fontSize: 'clamp(8px, 1.5vw, 12px)' }}
                  >
                    {isSimulating ? 'Simulating...' : 'Play Match'}
                  </button>

                  {isSimulating && (
                    <div className="flex justify-center">
                      <div className="w-6 h-6 md:w-8 md:h-8 border-4 border-amber-500/30 border-t-amber-500 rounded-full animate-spin"></div>
                    </div>
                  )}

                  {matchResult && (
                    <div className="p-4 md:p-6 bg-gradient-to-br from-[#1a1a2e] to-[#0d0d1a] rounded-lg border border-amber-500/30 animate-fadeIn">
                      <p className="text-[10px] md:text-xs text-gray-500 uppercase tracking-wider mb-3 text-center">Full Time</p>
                      <div className="flex items-center justify-center gap-3 md:gap-6">
                        <div className="text-right">
                          <p className="text-xs md:text-sm font-bold text-amber-400">{matchResult.home}</p>
                        </div>
                        <div className="flex items-center gap-2 md:gap-3">
                          <span className={`text-2xl md:text-4xl font-bold ${matchResult.homeGoals > matchResult.awayGoals ? 'text-emerald-400' : matchResult.homeGoals < matchResult.awayGoals ? 'text-red-400' : 'text-gray-400'}`}>
                            {matchResult.homeGoals}
                          </span>
                          <span className="text-lg md:text-2xl text-gray-600">-</span>
                          <span className={`text-2xl md:text-4xl font-bold ${matchResult.awayGoals > matchResult.homeGoals ? 'text-emerald-400' : matchResult.awayGoals < matchResult.homeGoals ? 'text-red-400' : 'text-gray-400'}`}>
                            {matchResult.awayGoals}
                          </span>
                        </div>
                        <div className="text-left">
                          <p className="text-xs md:text-sm font-bold text-white">{matchResult.away}</p>
                        </div>
                      </div>
                      <p className="text-[9px] md:text-[10px] text-gray-500 text-center mt-3 md:mt-4">
                        Attendance: {matchResult.attendance.toLocaleString()}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="absolute bottom-0 left-0 right-0 z-20 py-2 md:py-3 px-4 md:px-6 bg-gradient-to-t from-[#0a0a12] to-transparent">
        <p className="text-[9px] md:text-[10px] text-gray-600 text-center tracking-wider">
          Requested by @Suther1and · Built by @clonkbot
        </p>
      </footer>

      {/* Custom styles */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(251, 191, 36, 0.3);
          border-radius: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(251, 191, 36, 0.5);
        }
      `}</style>
    </div>
  )
}
