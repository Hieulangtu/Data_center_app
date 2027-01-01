import type { SimId } from '../../content/index.ts';
import { PowerChain, UpsModes, GenSequence, DualFeed } from './PowerSims.tsx';
import { RefrigCycle, ChilledLoop, Aisle } from './CoolingSims.tsx';
import { ChillerRun, ChillerStaging } from './ChillerSims.tsx';
import { ElvFlow, SensorQuality, CctvPlanner } from './ElvSims.tsx';
import { CxLadder, WarrantyWho } from './CxSims.tsx';
import { SpineLeaf } from './NetworkSims.tsx';
import { GasRoom } from './GasSims.tsx';
import { PreactionSim } from './WaterFireSims.tsx';
import { HomeSwitch, HomeMeter, HomeMotor, HomeFault } from './HomeElecSims.tsx';
import { DnsDetective, PromptLab } from './Ccna2Sims.tsx';

export function Sim({ id }: { id: SimId }) {
  switch (id) {
    case 'power-chain': return <PowerChain />;
    case 'ups-modes': return <UpsModes />;
    case 'gen-sequence': return <GenSequence />;
    case 'dual-feed': return <DualFeed />;
    case 'refrig-cycle': return <RefrigCycle />;
    case 'chilled-loop': return <ChilledLoop />;
    case 'aisle': return <Aisle />;
    case 'spine-leaf': return <SpineLeaf />;
    case 'chiller-run': return <ChillerRun />;
    case 'chiller-staging': return <ChillerStaging />;
    case 'elv-flow': return <ElvFlow />;
    case 'sensor-quality': return <SensorQuality />;
    case 'cctv-planner': return <CctvPlanner />;
    case 'cx-ladder': return <CxLadder />;
    case 'warranty-who': return <WarrantyWho />;
    case 'gas-room': return <GasRoom />;
    case 'preaction-valve': return <PreactionSim />;
    case 'home-switch': return <HomeSwitch />;
    case 'home-meter': return <HomeMeter />;
    case 'home-motor': return <HomeMotor />;
    case 'home-fault': return <HomeFault />;
    case 'dns-detective': return <DnsDetective />;
    case 'prompt-lab': return <PromptLab />;
  }
}
