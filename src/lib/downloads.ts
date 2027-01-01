const RELEASES_ROOT = 'https://github.com/ANLUOYUNXING/vsepr-diagnosis-lab/releases';

/**
 * Stable download URLs. The Windows artifacts keep these fixed filenames in
 * every release, so the website always points at the newest version.
 */
export const DOWNLOAD_LINKS = {
  windowsInstaller: `${RELEASES_ROOT}/latest/download/Goujian-VSEPR-Setup.exe`,
  windowsPortable: `${RELEASES_ROOT}/latest/download/Goujian-VSEPR-Portable.zip`,
  releases: `${RELEASES_ROOT}/latest`,
} as const;
