import { compile } from 'sass';
import { writeFileSync } from 'node:fs';
const { css } = compile('src/theme.scss', { style: 'expanded', charset: true, sourceMap: false });
writeFileSync('theme.css', css);
console.log('Built theme.css from src/theme.scss');
