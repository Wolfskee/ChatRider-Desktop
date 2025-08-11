import type { Config } from 'tailwindcss';
import heroPlugin from './hero.ts';  // import your plugin here

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {},
  },
  plugins: [
    heroPlugin,  // <-- your plugin goes here
  ],
};

export default config;
