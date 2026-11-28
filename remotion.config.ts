import {Config} from '@remotion/cli/config';
import fs from 'node:fs';

// Bulut VM'de önceden kurulu Chromium varsa onu kullan; yoksa `remotion browser ensure` indirir.
const CHROMIUM = '/opt/pw-browsers/chromium';
if (fs.existsSync(CHROMIUM)) Config.setBrowserExecutable(CHROMIUM);
Config.setVideoImageFormat('jpeg');
Config.setPublicDir('public');
Config.setChromiumOpenGlRenderer('swangle'); // GPU yok: yazılım WebGL (ANGLE+SwiftShader)
