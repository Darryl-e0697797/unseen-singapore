import { sitePath } from '../site-path';

export function modelUrl(path: string) {
  return sitePath(typeof DecompressionStream === 'function' ? `${path}.pack.gz` : path);
}
