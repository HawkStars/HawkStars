import type { StaticImageData } from 'next/image';

import photo1 from '@/public/images/projects/1.jpeg';
import photo3 from '@/public/images/projects/3.jpeg';
import photo4 from '@/public/images/projects/4.jpeg';
import photo5 from '@/public/images/projects/5.jpeg';
import photo6 from '@/public/images/projects/6.jpeg';
import photo7 from '@/public/images/projects/7.jpeg';
import photo8 from '@/public/images/projects/8.jpeg';
import photo9 from '@/public/images/projects/9.jpeg';
import photo10 from '@/public/images/projects/10.jpeg';
import photo11 from '@/public/images/projects/11.jpeg';
import photo12 from '@/public/images/projects/12.jpeg';
import photo15 from '@/public/images/projects/15.jpeg';
import photo16 from '@/public/images/projects/16.jpeg';
import photo17 from '@/public/images/projects/17.jpeg';
import photo18 from '@/public/images/projects/18.jpeg';
import photo19 from '@/public/images/projects/19.jpeg';
import photo20 from '@/public/images/projects/20.jpeg';
import photo21 from '@/public/images/projects/21.jpeg';
import photo22 from '@/public/images/projects/22.jpeg';
import photo23 from '@/public/images/projects/23.jpeg';
import photo24 from '@/public/images/projects/24.jpeg';
import photo25 from '@/public/images/projects/25.jpeg';

import type { TileSize } from './mural';

/**
 * Set a Media document's "Section" field to this value in /admin and the photo joins the
 * mural, ahead of the ones below. Its alt text becomes the caption.
 */
export const MURAL_MEDIA_SECTION = 'erasmus-archive';

type ArchivePhoto = { image: StaticImageData; captionKey: string; size: TileSize };

/**
 * Photos that ship with the site. The order matters: the grid packs tiles densely, and this
 * sequence leaves no holes at 2, 4 or 6 columns (checked in mural.test.ts).
 */
export const archivePhotos: ArchivePhoto[] = [
  { image: photo6, captionKey: 'photo_stone_room', size: 'feature' },
  { image: photo5, captionKey: 'photo_tasting_table', size: 'portrait' },
  { image: photo9, captionKey: 'photo_garden_selfie', size: 'portrait' },
  { image: photo4, captionKey: 'photo_flags', size: 'landscape' },
  { image: photo22, captionKey: 'photo_pirate_ship', size: 'tall' },
  { image: photo11, captionKey: 'photo_sunset_deck', size: 'landscape' },
  { image: photo12, captionKey: 'photo_dinner', size: 'portrait' },
  { image: photo3, captionKey: 'photo_group_game', size: 'portrait' },
  { image: photo20, captionKey: 'photo_boat', size: 'portrait' },
  { image: photo16, captionKey: 'photo_portuguese_table', size: 'portrait' },
  { image: photo7, captionKey: 'photo_desserts', size: 'landscape' },
  { image: photo8, captionKey: 'photo_harbour', size: 'feature' },
  { image: photo24, captionKey: 'photo_three_friends', size: 'portrait' },
  { image: photo21, captionKey: 'photo_night_street', size: 'portrait' },
  { image: photo1, captionKey: 'photo_presentation', size: 'landscape' },
  { image: photo18, captionKey: 'photo_rooftop_circle', size: 'landscape' },
  { image: photo17, captionKey: 'photo_applause', size: 'landscape' },
  { image: photo10, captionKey: 'photo_bay_sunset', size: 'tall' },
  { image: photo23, captionKey: 'photo_terrace', size: 'landscape' },
  { image: photo15, captionKey: 'photo_beach_selfie', size: 'landscape' },
  { image: photo25, captionKey: 'photo_snow', size: 'portrait' },
  { image: photo19, captionKey: 'photo_beach_group', size: 'feature' },
];
