import type { StaticImageData } from 'next/image';
import anoNovoLogo from '@/public/images/seasonal/logo/ano-novo.svg';
import anoNovoLoading from '@/public/images/seasonal/loading/ano-novo.svg';
import reisLogo from '@/public/images/seasonal/logo/reis.svg';
import reisLoading from '@/public/images/seasonal/loading/reis.svg';
import diaDosNamoradosLogo from '@/public/images/seasonal/logo/dia-dos-namorados.svg';
import diaDosNamoradosLoading from '@/public/images/seasonal/loading/dia-dos-namorados.svg';
import carnavalLogo from '@/public/images/seasonal/logo/carnaval.svg';
import carnavalLoading from '@/public/images/seasonal/loading/carnaval.svg';
import diaDaMulherLogo from '@/public/images/seasonal/logo/dia-da-mulher.svg';
import diaDaMulherLoading from '@/public/images/seasonal/loading/dia-da-mulher.svg';
import primaveraLogo from '@/public/images/seasonal/logo/primavera.svg';
import primaveraLoading from '@/public/images/seasonal/loading/primavera.svg';
import pascoaLogo from '@/public/images/seasonal/logo/pascoa.svg';
import pascoaLoading from '@/public/images/seasonal/loading/pascoa.svg';
import diaDaTerraLogo from '@/public/images/seasonal/logo/dia-da-terra.svg';
import diaDaTerraLoading from '@/public/images/seasonal/loading/dia-da-terra.svg';
import abril25Logo from '@/public/images/seasonal/logo/25-de-abril.svg';
import abril25Loading from '@/public/images/seasonal/loading/25-de-abril.svg';
import diaDaEuropaLogo from '@/public/images/seasonal/logo/dia-da-europa.svg';
import diaDaEuropaLoading from '@/public/images/seasonal/loading/dia-da-europa.svg';
import diaDaCriancaLogo from '@/public/images/seasonal/logo/dia-da-crianca.svg';
import diaDaCriancaLoading from '@/public/images/seasonal/loading/dia-da-crianca.svg';
import mesDoOrgulhoLogo from '@/public/images/seasonal/logo/mes-do-orgulho.svg';
import mesDoOrgulhoLoading from '@/public/images/seasonal/loading/mes-do-orgulho.svg';
import diaDoAmbienteLogo from '@/public/images/seasonal/logo/dia-do-ambiente.svg';
import diaDoAmbienteLoading from '@/public/images/seasonal/loading/dia-do-ambiente.svg';
import diaDePortugalLogo from '@/public/images/seasonal/logo/dia-de-portugal.svg';
import diaDePortugalLoading from '@/public/images/seasonal/loading/dia-de-portugal.svg';
import santosPopularesLogo from '@/public/images/seasonal/logo/santos-populares.svg';
import santosPopularesLoading from '@/public/images/seasonal/loading/santos-populares.svg';
import veraoLogo from '@/public/images/seasonal/logo/verao.svg';
import veraoLoading from '@/public/images/seasonal/loading/verao.svg';
import aniversarioLogo from '@/public/images/seasonal/logo/aniversario.svg';
import aniversarioLoading from '@/public/images/seasonal/loading/aniversario.svg';
import diaDaJuventudeLogo from '@/public/images/seasonal/logo/dia-da-juventude.svg';
import diaDaJuventudeLoading from '@/public/images/seasonal/loading/dia-da-juventude.svg';
import feriadoDePinhelLogo from '@/public/images/seasonal/logo/feriado-de-pinhel.svg';
import feriadoDePinhelLoading from '@/public/images/seasonal/loading/feriado-de-pinhel.svg';
import diaDaPazLogo from '@/public/images/seasonal/logo/dia-da-paz.svg';
import diaDaPazLoading from '@/public/images/seasonal/loading/dia-da-paz.svg';
import outonoLogo from '@/public/images/seasonal/logo/outono.svg';
import outonoLoading from '@/public/images/seasonal/loading/outono.svg';
import implantacaoDaRepublicaLogo from '@/public/images/seasonal/logo/implantacao-da-republica.svg';
import implantacaoDaRepublicaLoading from '@/public/images/seasonal/loading/implantacao-da-republica.svg';
import erasmusdaysLogo from '@/public/images/seasonal/logo/erasmusdays.svg';
import erasmusdaysLoading from '@/public/images/seasonal/loading/erasmusdays.svg';
import halloweenLogo from '@/public/images/seasonal/logo/halloween.svg';
import halloweenLoading from '@/public/images/seasonal/loading/halloween.svg';
import saoMartinhoLogo from '@/public/images/seasonal/logo/sao-martinho.svg';
import saoMartinhoLoading from '@/public/images/seasonal/loading/sao-martinho.svg';
import diaDoVoluntariadoLogo from '@/public/images/seasonal/logo/dia-do-voluntariado.svg';
import diaDoVoluntariadoLoading from '@/public/images/seasonal/loading/dia-do-voluntariado.svg';
import natalLogo from '@/public/images/seasonal/logo/natal.svg';
import natalLoading from '@/public/images/seasonal/loading/natal.svg';
import diaDosDireitosHumanosLogo from '@/public/images/seasonal/logo/dia-dos-direitos-humanos.svg';
import diaDosDireitosHumanosLoading from '@/public/images/seasonal/loading/dia-dos-direitos-humanos.svg';
import invernoLogo from '@/public/images/seasonal/logo/inverno.svg';
import invernoLoading from '@/public/images/seasonal/loading/inverno.svg';
import type { SeasonKey } from './calendar';

/** What the layout hands to the client for the season of the day. */
export type SeasonBrand = {
  key: SeasonKey;
  /** The falcon mark dressed for the date — navbar and mobile menu. */
  logo: StaticImageData;
  /** Full animated scene — loading states. */
  loading: StaticImageData;
};

type SeasonImages = Omit<SeasonBrand, 'key'>;

/**
 * Artwork per season, exported from the "Hawk Stars festivo" gallery:
 * `logo` is variant 3 ("Só o logo"), `loading` is the season's loading scene.
 *
 * Import this from server code and pass on only the season in use: it references every
 * image, so importing it in a client component ships the whole list to the browser.
 */
export const SEASON_IMAGES: Record<SeasonKey, SeasonImages> = {
  'ano-novo': { logo: anoNovoLogo, loading: anoNovoLoading },
  reis: { logo: reisLogo, loading: reisLoading },
  'dia-dos-namorados': {
    logo: diaDosNamoradosLogo,
    loading: diaDosNamoradosLoading,
  },
  carnaval: { logo: carnavalLogo, loading: carnavalLoading },
  'dia-da-mulher': { logo: diaDaMulherLogo, loading: diaDaMulherLoading },
  primavera: { logo: primaveraLogo, loading: primaveraLoading },
  pascoa: { logo: pascoaLogo, loading: pascoaLoading },
  'dia-da-terra': { logo: diaDaTerraLogo, loading: diaDaTerraLoading },
  '25-de-abril': { logo: abril25Logo, loading: abril25Loading },
  'dia-da-europa': { logo: diaDaEuropaLogo, loading: diaDaEuropaLoading },
  'dia-da-crianca': { logo: diaDaCriancaLogo, loading: diaDaCriancaLoading },
  'mes-do-orgulho': { logo: mesDoOrgulhoLogo, loading: mesDoOrgulhoLoading },
  'dia-do-ambiente': { logo: diaDoAmbienteLogo, loading: diaDoAmbienteLoading },
  'dia-de-portugal': { logo: diaDePortugalLogo, loading: diaDePortugalLoading },
  'santos-populares': {
    logo: santosPopularesLogo,
    loading: santosPopularesLoading,
  },
  verao: { logo: veraoLogo, loading: veraoLoading },
  aniversario: { logo: aniversarioLogo, loading: aniversarioLoading },
  'dia-da-juventude': {
    logo: diaDaJuventudeLogo,
    loading: diaDaJuventudeLoading,
  },
  'feriado-de-pinhel': {
    logo: feriadoDePinhelLogo,
    loading: feriadoDePinhelLoading,
  },
  'dia-da-paz': { logo: diaDaPazLogo, loading: diaDaPazLoading },
  outono: { logo: outonoLogo, loading: outonoLoading },
  'implantacao-da-republica': {
    logo: implantacaoDaRepublicaLogo,
    loading: implantacaoDaRepublicaLoading,
  },
  erasmusdays: { logo: erasmusdaysLogo, loading: erasmusdaysLoading },
  halloween: { logo: halloweenLogo, loading: halloweenLoading },
  'sao-martinho': { logo: saoMartinhoLogo, loading: saoMartinhoLoading },
  'dia-do-voluntariado': {
    logo: diaDoVoluntariadoLogo,
    loading: diaDoVoluntariadoLoading,
  },
  natal: { logo: natalLogo, loading: natalLoading },
  'dia-dos-direitos-humanos': {
    logo: diaDosDireitosHumanosLogo,
    loading: diaDosDireitosHumanosLoading,
  },
  inverno: { logo: invernoLogo, loading: invernoLoading },
};
