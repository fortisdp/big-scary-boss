// Creates a portable HTML copy that runs directly from the filesystem.
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const html = read('index.html').replace(/<script src="([^"]+)"><\/script>/g,
  (_, file) => '<script>\n' + read(file) + '\n</script>\n');
fs.writeFileSync(path.join(__dirname, 'play.html'), html);
