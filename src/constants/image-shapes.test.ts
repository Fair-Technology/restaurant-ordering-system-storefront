import { describe, expect, it } from 'vitest';
import { COVER_IMAGE, DISH_IMAGE } from './image-shapes';

describe('image shapes', () => {
  it('cover banner is 5:1 stored at 1920x384, 3:1 on phones', () => {
    expect(COVER_IMAGE).toEqual({ width: 1920, height: 384, ratio: 5, phoneRatio: 3 });
    expect(COVER_IMAGE.width / COVER_IMAGE.height).toBe(COVER_IMAGE.ratio);
  });

  it('dish photo is unchanged (4:3 at 1200x900)', () => {
    expect(DISH_IMAGE).toEqual({ width: 1200, height: 900, ratio: 4 / 3 });
  });
});
