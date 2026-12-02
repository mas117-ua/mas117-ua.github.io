import AstarDemo from './AstarDemo.astro';
import GameBoyDemo from './GameBoyDemo.astro';
import LeoDemo from './LeoDemo.astro';
import MencionaliaDemo from './MencionaliaDemo.astro';
import VoiceInvoiceDemo from './VoiceInvoiceDemo.astro';
import EasyCabDemo from './EasyCabDemo.astro';
import MappingDemo from './MappingDemo.astro';
import XrayDemo from './XrayDemo.astro';
import PibDemo from './PibDemo.astro';
import CifarDemo from './CifarDemo.astro';

/** Demo de cada proyecto (por slug). Los proyectos que no estén aquí muestran "demo en construcción". */
export const DEMOS: Record<string, typeof AstarDemo> = {
  astar: AstarDemo,
  gameboy: GameBoyDemo,
  leo: LeoDemo,
  mencionalia: MencionaliaDemo,
  voiceinvoice: VoiceInvoiceDemo,
  easycab: EasyCabDemo,
  'mapping-3d': MappingDemo,
  xray: XrayDemo,
  pib: PibDemo,
  cifar10: CifarDemo,
};
